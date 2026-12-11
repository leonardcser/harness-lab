"""Refresh the site's GitHub star snapshot without changing study data."""

from datetime import UTC, datetime
import json
import os
from pathlib import Path
import re
import tomllib
from urllib.error import URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent
GITHUB_REPO = re.compile(r'https://github\.com/([\w.-]+/[\w.-]+)/?', re.ASCII)


def stars(slug, token):
    headers = {'Accept': 'application/vnd.github+json', 'User-Agent': 'harness-lab'}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    request = Request(f'https://api.github.com/repos/{slug}', headers=headers)
    try:
        with urlopen(request, timeout=15) as response:
            count = json.load(response)['stargazers_count']
    except (URLError, ValueError, KeyError, TypeError) as error:
        raise ValueError(f'{slug}: could not read GitHub stars ({error})') from error
    if type(count) is not int or count < 0:
        raise ValueError(f'{slug}: invalid GitHub star count')
    return count


def refresh(registry, out, token):
    repos = sorted({tomllib.loads(entry.read_text())['repo'] for entry in registry.glob('*/harness.toml')})
    if not repos:
        raise ValueError(f'No harnesses in {registry}')
    counts = {}
    for repo in repos:
        if match := GITHUB_REPO.fullmatch(repo):
            counts[repo] = stars(match[1], token)
    snapshot = {'date': datetime.now(UTC).date().isoformat(), 'counts': counts}
    temp = out.with_suffix('.tmp')
    temp.write_text(json.dumps(snapshot, indent=2) + '\n')
    temp.replace(out)


if __name__ == '__main__':
    try:
        refresh(ROOT / 'harnesses', ROOT / 'data' / 'github-stars.json', os.environ.get('GH_TOKEN'))
    except ValueError as error:
        raise SystemExit(f'GitHub stars: {error}. Kept the last snapshot.') from error
