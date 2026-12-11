"""Walk a branch's first-parent history once and build the site's aggregates.

Each first-parent commit applies its diff against the first parent, so merges
count once. The walk keeps the line counts of every tracked file and checks
them against a full recount of the tree at the first, middle and last commit.
"""

from collections import Counter, defaultdict
from dataclasses import dataclass, field
from datetime import UTC, datetime
import re
import subprocess

from counts import Counts
from lines import classify
from repo import REGULAR, Git, decode

TYPE = re.compile(r'^(\w+)(?:\([^)]*\))?!?:')
TOP_ITEMS = 12


def tokens(stream):
    rest = b''
    while chunk := stream.read(1 << 20):
        *items, rest = (rest + chunk).split(b'\0')
        yield from items
    if rest:
        raise RuntimeError('git log ended mid-record')


@dataclass
class Change:
    """A file a commit changes: its modes and blobs before and after."""

    path: str
    old_mode: bytes
    new_mode: bytes
    old_oid: str
    new_oid: str


def diffs(git, tip):
    """Per first-parent commit, oldest first: (sha, numstat rows, changes)."""
    log = [
        *git.base,
        'log',
        '--first-parent',
        '--reverse',
        '--root',
        '--diff-merges=first-parent',
        '--raw',
        '--numstat',
        '--no-abbrev',
        '--no-renames',
        '--no-ext-diff',
        '--no-textconv',
        '-z',
        '--format=%x00@%H',
        tip,
    ]
    out = []
    with subprocess.Popen(log, stdout=subprocess.PIPE) as proc:
        fields = tokens(proc.stdout)
        for token in fields:
            token = token.lstrip(b'\n')
            if token.startswith(b'@'):
                out.append((decode(token[1:]), [], []))
            elif token.startswith(b':'):
                old_mode, new_mode, old_oid, new_oid, _ = token[1:].split()
                out[-1][2].append(Change(decode(next(fields)), old_mode, new_mode, decode(old_oid), decode(new_oid)))
            elif token:
                a, d, p = token.split(b'\t', 2)
                out[-1][1].append((decode(p), None if a == b'-' else int(a), None if d == b'-' else int(d)))
    if proc.returncode:
        raise RuntimeError('git log failed')
    return out


@dataclass
class File:
    oid: str
    counts: Counter
    size: int | None  # Lines of code, for a file in a language that is not generated


@dataclass
class History:
    tip: str
    commits: int = 0
    # The state after the last commit of each committer day (UTC).
    daily: dict = field(default_factory=dict)
    # Author week (Monday, UTC) -> [commits, lines of code added, deleted]
    weekly: dict = field(default_factory=dict)
    types: Counter = field(default_factory=Counter)
    sizes: Counter = field(default_factory=Counter)  # Lines of code changed per commit
    hours: list = field(default_factory=lambda: [[0] * 24 for _ in range(7)])  # [weekday][hour], author local time
    churn: Counter = field(default_factory=Counter)  # Code path -> lines added and deleted
    files: dict = field(default_factory=dict)  # path -> File, at the tip
    checks: list = field(default_factory=list)  # What the walk counted and checked
    times: list = field(default_factory=list)  # (hash, committer time) per commit, in order


def moved(changes):
    """Paths of the files that this commit moved without changing a byte."""
    removed = defaultdict(list)
    for c in changes:
        if c.old_mode in REGULAR and c.new_mode not in REGULAR:
            removed[c.old_oid].append(c.path)
    paths = set()
    for c in changes:
        if c.old_mode not in REGULAR and c.new_mode in REGULAR and c.new_oid in removed:
            paths.add(c.path)
            paths.update(removed[c.new_oid])
    return paths


def snapshot(totals, sized):
    by_category, by_language = Counter(), Counter()
    for (category, lang), n in (+totals).items():
        by_category[category] += n
        if lang:
            by_language[lang] += n
    return {
        'total': sum(by_category.values()),
        'source': by_category['Source code'],
        'tests': by_category['Test code'],
        'comments': by_category['Comments'],
        'files': sized[False] + sized[True],
        'large': sized[True],
        'languages': dict(by_language),
        'categories': dict(by_category),
    }


def walk(repo, rev, store=None):
    """The history of `rev`, from its root commit, along first parents.

    `store` is the file that keeps the line counts of blobs between runs.
    """
    git = Git(repo)
    if git('rev-parse', '--is-shallow-repository').strip() == b'true':
        raise SystemExit('A full clone is required: shallow history miscounts every snapshot.')
    tip = git('rev-parse', '--verify', f'{rev}^{{commit}}').strip().decode()
    meta = git('log', '--first-parent', '--reverse', '--format=%H%x00%ct%x00%aI%x00%s', tip)
    # Git separates records with LF; subjects can contain other line-break bytes.
    commits = [decode(line).split('\0', 3) for line in meta.removesuffix(b'\n').split(b'\n')]
    log = diffs(git, tip)
    if [sha for sha, _, _ in log] != [c[0] for c in commits]:
        raise RuntimeError('git log and the commit list disagree')
    checked = {0, len(commits) // 2, len(commits) - 1}
    history = History(tip)
    files, totals, made = {}, Counter(), {}
    sized = Counter()  # Code files, by whether they have more than 1,000 lines
    clock = 0  # Committer time runs backwards on some commits; a snapshot's day never does.

    labels = {}  # The `.gitattributes` labels in effect, by path

    def key(path, oid):
        return (oid, *classify(path, labels.get(path)))

    def recount(rev, counts):
        """Count the tree of `rev` anew, with no stored counts, and compare."""
        tree = dict(git.tree(rev))
        if tree.keys() != files.keys() or any(files[path].oid != oid for path, oid in tree.items()):
            raise RuntimeError(f'the files differ from the tree of {rev}')
        direct = Counter()
        for k, (fresh, size) in counts.fresh({key(path, oid) for path, oid in tree.items()}).items():
            if (fresh, size) != counts.known[k]:
                raise RuntimeError(f'the stored counts of {k[0]} differ from a recount')
        for path, oid in tree.items():
            direct.update(counts.known[key(path, oid)][0])
        if +direct != +totals:
            raise RuntimeError(f'line counts drift from a full recount of {rev}')
        history.checks.append(f'{rev[:12]}: {sum(direct.values()):,} lines match a full recount')

    def commit(index, numstat, counts, code_paths, moved):
        nonlocal clock
        sha, ctime, adate, subject = commits[index]
        # Code only: data files, lockfiles, fixtures and generated code change
        # by the thousands of lines, which no one wrote.
        code = [(path, a or 0, d or 0) for path, a, d in numstat if path in code_paths and path not in moved]
        added = sum(a for _, a, _ in code)
        deleted = sum(d for _, _, d in code)
        history.times.append((sha, int(ctime)))
        clock = max(clock, int(ctime))
        history.daily[datetime.fromtimestamp(clock, UTC).date().isoformat()] = snapshot(totals, sized)
        authored = datetime.fromisoformat(adate)
        utc = authored.astimezone(UTC).date()
        week = history.weekly.setdefault(utc.fromordinal(utc.toordinal() - utc.weekday()).isoformat(), [0, 0, 0])
        week[0] += 1
        week[1] += added
        week[2] += deleted
        match = TYPE.match(subject)
        history.types[match[1] if match else 'Unclassified'] += 1
        history.sizes[added + deleted] += 1
        history.hours[authored.isoweekday() % 7][authored.hour] += 1
        for path, a, d in code:
            history.churn[path] += a + d
        if index in checked:
            recount(sha, counts)

    # The labels and the tree of each commit that changes a `.gitattributes` file.
    relabeled = {}
    for index, (sha, _, changes) in enumerate(log):
        if any(c.path.rsplit('/', 1)[-1] == '.gitattributes' for c in changes):
            tree = list(git.tree(sha))
            relabeled[index] = git.attributes(sha, (path for path, _ in tree)), tree

    keys = []
    for index, (_, _, changes) in enumerate(log):
        if index in relabeled:
            labels, tree = relabeled[index]
            keys += [key(path, oid) for path, oid in tree]
        keys += [key(c.path, c.new_oid) for c in changes if c.new_mode in REGULAR]
    labels = {}

    with Counts(repo, store) as counts:
        counted = counts.add(keys)
        history.checks.append(f'{len(set(keys)):,} blobs, {counted:,} counted, the rest stored')

        def put(path, k):
            if k not in made:
                made[k] = File(k[0], *counts.known[k])
            new = files[path] = made[k]
            totals.update(new.counts)
            if new.size is not None:
                sized[new.size > 1000] += 1
            return new

        def take(path):
            old = files.pop(path)
            totals.subtract(old.counts)
            if old.size is not None:
                sized[old.size > 1000] -= 1
            return old

        for index, (_, numstat, changes) in enumerate(log):
            if index in relabeled:
                labels = relabeled[index][0]
            code_paths = set()  # Paths of code, as written or as deleted
            for change in changes:
                path = change.path
                if change.old_mode in REGULAR:
                    old = take(path)
                    if old.oid != change.old_oid:
                        raise RuntimeError(f'{path} changed without a diff')
                    if old.size is not None:
                        code_paths.add(path)
                if change.new_mode in REGULAR:
                    if put(path, key(path, change.new_oid)).size is not None:
                        code_paths.add(path)
                    else:
                        code_paths.discard(path)
            if index in relabeled:
                # New labels reclass the files they name, which no one changed.
                for path, f in list(files.items()):
                    k = key(path, f.oid)
                    if made.get(k) is not f:
                        take(path)
                        put(path, k)
            commit(index, numstat, counts, code_paths, moved(changes))
        counts.save(keys)

    if len(history.times) != len(commits) or history.times[-1][0] != tip:
        raise RuntimeError('the walk did not reach the tip')
    if any(n < 0 for n in totals.values()):
        raise RuntimeError('negative line counts')
    history.commits = len(commits)
    history.files = files
    return history
