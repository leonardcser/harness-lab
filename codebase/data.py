"""The JSON the site reads, one file per harness, and the checks that guard it."""

from collections import Counter
from dataclasses import dataclass, field
from datetime import date
import heapq

import lines
from walk import TOP_ITEMS

# Bump when the shape of the output changes. With the classifier's version, it
# says which earlier outputs a new one must agree with.
FORMAT = 1
VERSION = f'{FORMAT}/{lines.VERSION}'
DAILY = ('total', 'source', 'tests', 'comments', 'files', 'large')
# The most commit types kept apart; the rest are "Other".
TOP_TYPES = 16
# The most leaves of the tree at the tip.
TREE_LEAVES = 160


def ranked(counter, n):
    """The `n` largest entries, ties by name, as [label, value] pairs."""
    return [[k, v] for k, v in sorted(counter.items(), key=lambda kv: (-kv[1], kv[0]))[:n]]


def buckets(values):
    """Counts per power-of-two bucket of `values` (a Counter of value -> count).

    Index 0 holds zero, and index k the values from 2**(k-1) to 2**k - 1.
    """
    out = Counter()
    for value, n in values.items():
        out[value.bit_length()] += n
    return [out[i] for i in range(max(out, default=0) + 1)]


def folded(counter, n):
    """The `n` largest entries, ties by name, and the sum of the rest as "Other"."""
    top = dict(ranked(counter, n))
    if rest := counter.total() - sum(top.values()):
        top['Other'] = top.get('Other', 0) + rest
    return top


def weekly_days(days):
    """The last day of each Monday-to-Sunday week."""
    keep = {}
    for d in days:
        day = date.fromisoformat(d)
        keep[day.toordinal() - day.weekday()] = d
    return sorted(keep.values())


@dataclass
class Folder:
    """A folder of the tree at the tip, with the lines of code below it."""

    children: dict = field(default_factory=dict)  # name -> Folder, or (lines, language) for a file
    lines: Counter = field(default_factory=Counter)  # language -> lines
    files: int = 0


def tree(files):
    """The code at the tip, as [name, children] folders and [name, lines,
    language, files] leaves, largest first.

    Folders open largest first while the leaves stay within TREE_LEAVES. A folder
    that stays closed is one leaf, in its largest language. A folder with one
    child joins it, as in "src/app".
    """
    root = Folder()
    for path, f in files.items():
        if not f.size:
            continue
        lang = next(lang for (_, lang), n in f.counts.items() if lang and n)
        *folders, name = path.split('/')
        node = root
        for part in [None, *folders]:
            if part is not None:
                node = node.children.setdefault(part, Folder())
            node.lines[lang] += f.size
            node.files += 1
        node.children[name] = (f.size, lang)

    def size(child):
        return child.lines.total() if isinstance(child, Folder) else child[0]

    opened, leaves, queue = {id(root)}, len(root.children), []

    def offer(node):
        for child in node.children.values():
            if isinstance(child, Folder):
                heapq.heappush(queue, (-size(child), id(child), child))

    offer(root)
    while queue:
        _, _, node = heapq.heappop(queue)
        if leaves - 1 + len(node.children) <= TREE_LEAVES:
            opened.add(id(node))
            leaves += len(node.children) - 1
            offer(node)

    def emit(name, child):
        while isinstance(child, Folder) and id(child) in opened and len(child.children) == 1:
            (part, child), *_ = child.children.items()
            name = f'{name}/{part}'
        if not isinstance(child, Folder):
            return [name, *child, 1]
        if id(child) not in opened:
            return [name, child.lines.total(), child.lines.most_common(1)[0][0], child.files]
        return [name, nodes(child)]

    def nodes(folder):
        return [emit(name, child) for name, child in sorted(folder.children.items(), key=lambda kv: (-size(kv[1]), kv[0]))]

    return nodes(root)


def build(harness, history, ages):
    days = sorted(history.daily)
    tip = history.daily[days[-1]]
    sampled = weekly_days(days)
    langs = sorted({lang for d in sampled for lang in history.daily[d]['languages']})
    weeks = sorted(history.weekly)

    code = {path: f.size for path, f in history.files.items() if f.size is not None}

    return {
        'id': harness['id'],
        'name': harness['name'],
        'repo': harness['repo'],
        'branch': harness['branch'],
        'tip': history.tip,
        'date': days[-1],
        'commits': history.commits,
        'version': VERSION,
        'daily': {'day': days, **{k: [history.daily[d][k] for d in days] for k in DAILY}},
        'weekly': {'day': weeks, **{k: [history.weekly[w][i] for w in weeks] for i, k in enumerate(('commits', 'added', 'deleted'))}},
        'languages': {'day': sampled, 'lines': {lang: [history.daily[d]['languages'].get(lang, 0) for d in sampled] for lang in langs}},
        'categories': dict(ranked(Counter(tip['categories']), 99)),
        'types': folded(history.types, TOP_TYPES),
        'sizes': {'commits': buckets(history.sizes), 'files': buckets(Counter(code.values()))},
        'hours': history.hours,
        'tree': tree(history.files),
        'churn': ranked(history.churn, TOP_ITEMS),
        'ages': ages,
    }


class Rejected(Exception):
    """New data that must not replace the old."""


def check(new, old=None, is_ancestor=None):
    """Raise Rejected if `new` is inconsistent, or disagrees with `old` where the history did not change."""
    n = new['commits']
    daily, weekly = new['daily'], new['weekly']
    if any(len(v) != len(daily['day']) for v in daily.values()) or any(len(v) != len(weekly['day']) for v in weekly.values()):
        raise Rejected('columns of unequal length')
    totals = {
        'weekly commits': sum(weekly['commits']),
        'commit types': sum(new['types'].values()),
        'commit sizes': sum(new['sizes']['commits']),
        'commit hours': sum(map(sum, new['hours'])),
    }
    for name, total in totals.items():
        if total != n:
            raise Rejected(f'{name} add up to {total:,}, not {n:,} commits')
    if daily['total'][-1] != sum(new['categories'].values()):
        raise Rejected('the last day and the tip disagree')
    if any(x < 0 for k in daily if k != 'day' for x in daily[k]):
        raise Rejected('negative counts')
    if old is None:
        return
    if old['tip'] != new['tip'] and not is_ancestor(old['tip'], new['tip']):
        raise Rejected(f'{old["tip"][:12]} is no longer in the history of {new["branch"]}: the branch was rewritten upstream')
    if n < old['commits']:
        raise Rejected(f'{n:,} commits, fewer than the {old["commits"]:,} of the last run')
    if old['version'] != new['version']:
        return
    # A day before the last one of the old data cannot change: new commits only
    # land on it or later.
    last = old['daily']['day'][-1]
    before = lambda d: [[col[i] for col in d.values()] for i, day in enumerate(d['day']) if day < last]  # noqa: E731
    if before(old['daily']) != before(daily):
        raise Rejected('past days changed, with the same history and classifier')
