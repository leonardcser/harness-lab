"""Collect the history of harnesses into data/codebase/<id>.json.

    uv run collect.py                 # every harness in harnesses/
    uv run collect.py smelt pi        # some of them

Each harness's repository is cloned once into .cache/, then fetched, and the
line counts of its blobs and the ages of its lines are kept there for the next
run. A new file replaces the old one only if it passes the checks in data.py.
"""

import argparse
import json
import os
from pathlib import Path
import subprocess
import time
import tomllib

from blame import blame
from data import Rejected, build, check
from walk import walk

ROOT = Path(__file__).resolve().parent.parent
HARNESSES = Path(__file__).resolve().parent / 'harnesses'
REGISTRY = ROOT / 'harnesses'


def harnesses():
    known = {}
    for config in sorted(HARNESSES.glob('*.toml')):
        id = config.stem
        settings = tomllib.loads(config.read_text())
        if settings.keys() != {'branch'} or not isinstance(settings['branch'], str) or not settings['branch']:
            raise ValueError(f'{config}: expected only a branch')
        identity = REGISTRY / id / 'harness.toml'
        if not identity.is_file():
            raise ValueError(f'{config}: register {id} in {identity} before collecting it')
        metadata = tomllib.loads(identity.read_text())
        known[id] = {'id': id, 'name': metadata['name'], 'repo': metadata['repo'], 'branch': settings['branch']}
    return known


def fetch(harness, cache):
    """A bare, full clone of the harness's branch, up to date, with a commit-graph."""
    repo = cache / f'{harness["id"]}.git'
    branch = harness['branch']
    if repo.exists():
        subprocess.run(['git', '-C', repo, 'remote', 'set-url', 'origin', harness['repo']], check=True)
        subprocess.run(
            ['git', '-C', repo, 'fetch', '--quiet', '--prune', 'origin', f'+refs/heads/{branch}:refs/heads/{branch}'], check=True
        )
    else:
        subprocess.run(['git', 'clone', '--quiet', '--bare', '--single-branch', '--branch', branch, harness['repo'], repo], check=True)
    # Changed-path Bloom filters let blame skip the commits that do not touch a
    # file, which is most of them.
    subprocess.run(['git', '-C', repo, 'commit-graph', 'write', '--reachable', '--changed-paths'], check=True)
    return repo


def collect(harness, cache, out):
    started = time.monotonic()
    log = lambda step: print(f'{harness["id"]}: {step} ({time.monotonic() - started:.0f}s)', flush=True)  # noqa: E731
    repo = fetch(harness, cache)
    log('fetched')
    history = walk(repo, harness['branch'], cache / f'{harness["id"]}.counts.json.gz')
    for line in history.checks:
        log(line)
    log(f'walked {history.commits:,} commits')
    new = build(harness, history, blame(repo, history.times, cache / f'{harness["id"]}.ages.json'))
    log('blamed')
    path = out / f'{harness["id"]}.json'
    old = json.loads(path.read_text()) if path.exists() else None

    def is_ancestor(a, b):
        return subprocess.run(['git', '-C', repo, 'merge-base', '--is-ancestor', a, b]).returncode == 0

    check(new, old, is_ancestor)
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(new, ensure_ascii=False, separators=(',', ':')) + '\n')
    os.replace(tmp, path)
    log(f'wrote {path} at {new["tip"][:12]}')


def main():
    known = harnesses()
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('ids', nargs='*', metavar='harness', help=f'one of: {", ".join(known)}')
    parser.add_argument('--out', type=Path, default=ROOT / 'data' / 'codebase')
    parser.add_argument('--cache', type=Path, default=ROOT / '.cache')
    args = parser.parse_args()
    if unknown := set(args.ids) - known.keys():
        parser.error(f'unknown harness: {", ".join(sorted(unknown))}')
    args.out.mkdir(parents=True, exist_ok=True)
    args.cache.mkdir(parents=True, exist_ok=True)
    failed = []
    for id in args.ids or known:
        try:
            collect(known[id], args.cache, args.out)
        except (Rejected, subprocess.CalledProcessError, RuntimeError) as error:
            print(f'{id}: kept the last data: {error}', flush=True)
            failed.append(id)
    if failed:
        raise SystemExit(f'failed: {", ".join(failed)}')


if __name__ == '__main__':
    main()
