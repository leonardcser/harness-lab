"""The line counts of blobs, counted on every core and kept between runs.

A blob's counts depend only on its content, its category and its language, so
a run counts only the blobs that the last one did not, with the same
classifier.
"""

from collections import Counter
from concurrent.futures import ProcessPoolExecutor
import gzip
import json
from multiprocessing import get_context
import os

from lines import VERSION, generated, stats, tracked_text
from repo import Blobs, Git

blobs = None  # A worker's reader


def start(repo):
    global blobs
    blobs = Blobs(Git(repo))


def count(key):
    """(counts, size) of a blob. The size is its lines of code, for a file in a
    language that is not generated, and None for any other."""
    oid, category, lang = key
    data = blobs.get(oid)
    counts = stats(data, category, lang)
    if not lang or not tracked_text(data) or generated(data, lang):
        return counts, None
    return counts, sum(n for (_, language), n in counts.items() if language)


class Counts:
    """(counts, size) by (oid, category, language), stored at `path`."""

    def __init__(self, repo, path=None):
        self.path = path
        self.known = {}
        if path and path.exists():
            saved = json.loads(gzip.decompress(path.read_bytes()))
            if saved['version'] == VERSION:
                for key, (size, rows) in saved['blobs'].items():
                    self.known[tuple(key.split('\t'))] = Counter({(c, lang): n for c, lang, n in rows}), size
        self.pool = ProcessPoolExecutor(os.cpu_count(), mp_context=get_context('forkserver'), initializer=start, initargs=(str(repo),))

    def __enter__(self):
        return self

    def __exit__(self, *error):
        self.pool.shutdown(cancel_futures=True)

    def fresh(self, keys):
        """Count `keys` anew, whether stored or not."""
        keys = list(keys)
        return dict(zip(keys, self.pool.map(count, keys, chunksize=16), strict=True))

    def add(self, keys):
        """Count the keys not known yet, and return how many."""
        missing = {k for k in keys if k not in self.known}
        self.known.update(self.fresh(missing))
        return len(missing)

    def save(self, keys):
        """Store the counts of `keys`, the blobs of this history."""
        if not self.path:
            return
        blobs = {}
        for key in sorted(set(keys)):
            counts, size = self.known[key]
            blobs['\t'.join(key)] = [size, [[c, lang, n] for (c, lang), n in sorted(counts.items())]]
        tmp = self.path.with_suffix('.tmp')
        tmp.write_bytes(gzip.compress(json.dumps({'version': VERSION, 'blobs': blobs}, separators=(',', ':')).encode()))
        os.replace(tmp, self.path)
