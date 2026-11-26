"""How long ago the surviving lines were last edited, month by month.

The samples are the last commit before each month start, and the tip. A month's
sample stays put as the history grows, so a new run reuses the stored samples
and blames only the new month and the tip.
"""

from bisect import bisect_right
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
import json
import os
import re

from lines import GRAMMARS, VERSION, classify, generated, tracked_text
from repo import Git

AGES = ('Under 7d', '7–29d', '30–89d', '90–364d', '365d+')
HEADER = re.compile(rb'([0-9a-f]+) \d+ (\d+) (\d+)')


def points(times):
    """(sha, time) of each sample, oldest first. `times` is (sha, committer time) per first-parent commit."""
    clock, timeline = 0, []
    for sha, t in times:
        clock = max(clock, t)
        timeline.append((sha, clock))
    clocks = [t for _, t in timeline]
    first = datetime.fromtimestamp(clocks[0], UTC)
    y, m = first.year, first.month
    picked = []
    while (start := datetime(y, m, 1, tzinfo=UTC).timestamp()) <= clocks[-1]:
        if (i := bisect_right(clocks, start - 1)) and timeline[i - 1] not in picked:
            picked.append(timeline[i - 1])
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return [*[p for p in picked if p != timeline[-1]], timeline[-1]]


def ages(git, rev, path, oid, lang, at):
    """Nonblank lines of one file by age at time `at`."""
    data = git('cat-file', 'blob', oid)
    if not tracked_text(data) or generated(data, lang):
        return Counter()
    rows = data.split(b'\n')
    if rows[-1] == b'':
        rows.pop()
    nonblank = [0]
    for row in rows:
        nonblank.append(nonblank[-1] + bool(row.strip()))
    if not nonblank[-1]:
        return Counter()
    counts, age, sha, begin, end = Counter(), {}, None, 0, 0
    for row in git('blame', '--incremental', '-w', rev, '--', path).split(b'\n'):
        if m := HEADER.fullmatch(row):
            sha, begin = m[1], int(m[2]) - 1
            end = begin + int(m[3])
        elif row.startswith(b'author-time '):
            days = (at - int(row.split()[1])) // 86400
            age[sha] = AGES[bisect_right((7, 30, 90, 365), days)]
        elif row.startswith(b'filename '):
            counts[age[sha]] += nonblank[end] - nonblank[begin]
    if sum(counts.values()) != nonblank[-1]:
        raise RuntimeError(f'blame of {path} at {rev[:12]} misses lines')
    return counts


def blame(repo, times, store=None):
    """[{sha, day, ages}] for the samples of a history.

    A sample depends only on its commit, which fixes its first-parent history,
    so its tree and its clock. `store` keeps the samples between runs, with the
    classifier's version, and gets each new one as soon as it is done.
    """
    git = Git(repo)
    known = {}
    if store and store.exists():
        saved = json.loads(store.read_text())
        if saved['version'] == VERSION:
            known = saved['samples']

    def save(keep):
        if store:
            tmp = store.with_suffix('.tmp')
            tmp.write_text(json.dumps({'version': VERSION, 'samples': {sha: known[sha] for sha in keep}}))
            os.replace(tmp, store)

    picked = points(times)
    with ThreadPoolExecutor(max_workers=os.cpu_count()) as pool:
        for rev, at in picked:
            if rev not in known:
                tree = list(git.tree(rev))
                labels = git.attributes(rev, (path for path, _ in tree))
                jobs = [(path, oid, lang) for path, oid in tree if (lang := classify(path, labels.get(path))[1]) in GRAMMARS]
                total = Counter()
                for counts in pool.map(lambda job, rev=rev, at=at: ages(git, rev, *job, at), jobs):
                    total.update(counts)
                known[rev] = {a: total[a] for a in AGES if total[a]}
                save(known)
    save([rev for rev, _ in picked])
    return [{'sha': rev, 'day': datetime.fromtimestamp(at, UTC).date().isoformat(), 'ages': known[rev]} for rev, at in picked]
