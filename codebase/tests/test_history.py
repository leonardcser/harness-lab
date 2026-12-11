from collections import Counter
import copy
import gzip
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

from blame import blame, points
import data
from data import Rejected, build, check, folded, tree
import lines
from walk import File, walk

HARNESS = {'id': 'demo', 'name': 'Demo', 'repo': 'https://example.com/demo', 'branch': 'main'}


class Repo:
    """A throwaway git repository with commits at chosen times."""

    def __init__(self, path):
        self.path = path
        self.git('init', '--quiet', '--initial-branch=main')

    def git(self, *args, when=None):
        env = {**os.environ, 'GIT_AUTHOR_NAME': 'a', 'GIT_AUTHOR_EMAIL': 'a@a', 'GIT_COMMITTER_NAME': 'a', 'GIT_COMMITTER_EMAIL': 'a@a'}
        if when:
            env['GIT_AUTHOR_DATE'] = env['GIT_COMMITTER_DATE'] = when
        return subprocess.run(['git', '-C', self.path, *args], env=env, check=True, capture_output=True).stdout.decode().strip()

    def commit(self, message, when, files):
        for name, text in files.items():
            path = Path(self.path, name)
            if text is None:
                path.unlink()
            else:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(text)
        self.git('add', '-A')
        self.git('commit', '--quiet', '-m', message, when=when)
        return self.git('rev-parse', 'HEAD')


class HistoryTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Repo(self.tmp.name)
        r = self.repo
        r.commit('feat: start', '2026-01-05T10:00:00+00:00', {'src/a.ts': 'const a = 1;\n// note\n', 'README.md': '# demo\n'})
        r.commit('fix(core): grow', '2026-01-06T23:30:00-02:00', {'src/a.ts': 'const a = 1;\n// note\nconst b = 2;\n'})
        r.git('checkout', '--quiet', '-b', 'side')
        r.commit('test: side work', '2026-01-07T09:00:00+00:00', {'tests/a.test.ts': 'expect(1);\n\nexpect(2);\n'})
        r.git('checkout', '--quiet', 'main')
        r.commit('docs: readme', '2026-01-08T09:00:00+00:00', {'README.md': '# demo\nmore\n'})
        r.git('merge', '--quiet', '--no-ff', '-m', 'merge side', 'side', when='2026-01-13T09:00:00+00:00')
        r.commit('refactor!: drop readme', '2026-01-14T09:00:00+00:00', {'README.md': None})

    def tearDown(self):
        self.tmp.cleanup()

    def test_walk_follows_first_parents_and_counts_code_changes(self):
        history = walk(self.repo.path, 'main')
        self.assertEqual(history.commits, 5)
        self.assertEqual(sum('match a full recount' in c for c in history.checks), 3)
        tip = history.daily[max(history.daily)]
        self.assertEqual(tip['categories'], {'Source code': 2, 'Comments': 1, 'Test code': 2})
        self.assertEqual(tip['files'], 2)
        self.assertEqual(sorted(history.daily), ['2026-01-05', '2026-01-07', '2026-01-08', '2026-01-13', '2026-01-14'])
        self.assertEqual(history.types, {'feat': 1, 'fix': 1, 'docs': 1, 'Unclassified': 1, 'refactor': 1})
        # Only code counts as changed lines: the README does not.
        self.assertEqual(history.churn, {'src/a.ts': 3, 'tests/a.test.ts': 3})
        self.assertEqual({w: v[1:] for w, v in history.weekly.items()}, {'2026-01-05': [3, 0], '2026-01-12': [3, 0]})
        self.assertEqual(history.hours[2][23], 1)  # Tuesday 23:30 in the author's zone
        self.assertEqual({w: v[0] for w, v in history.weekly.items()}, {'2026-01-05': 3, '2026-01-12': 2})

    def test_commit_subject_can_contain_other_line_break_bytes(self):
        self.repo.commit('fix: subject\vwith vertical tab', '2026-01-15T09:00:00+00:00', {'src/b.ts': 'const b = 2;\n'})
        history = walk(self.repo.path, 'main')
        self.assertEqual(history.commits, 6)
        self.assertEqual(history.types['fix'], 2)

    def test_stored_counts_are_reused_and_checked(self):
        store = Path(self.tmp.name, '.git', 'counts.json.gz')
        first = walk(self.repo.path, 'main', store)
        second = walk(self.repo.path, 'main', store)
        self.assertIn('5 blobs, 5 counted, the rest stored', first.checks)
        self.assertIn('5 blobs, 0 counted, the rest stored', second.checks)
        self.assertEqual(first.daily, second.daily)
        saved = json.loads(gzip.decompress(store.read_bytes()))
        for entry in saved['blobs'].values():
            entry[1] = [[c, lang, n + 1] for c, lang, n in entry[1]]
        store.write_bytes(gzip.compress(json.dumps(saved).encode()))
        with self.assertRaisesRegex(RuntimeError, 'stored counts'):
            walk(self.repo.path, 'main', store)

    def test_built_data_passes_its_checks(self):
        history = walk(self.repo.path, 'main')
        data = build(HARNESS, history, blame(self.repo.path, history.times))
        check(data)
        self.assertEqual(data['daily']['total'][-1], 5)
        tip = data['ages'][-1]
        self.assertEqual((tip['sha'], tip['day'], tip['ages']), (data['tip'], '2026-01-14', {'7–29d': 5}))
        self.assertEqual(len(data['ages']), 1)  # The history starts after January 1st
        self.assertEqual(data['tree'], [['src/a.ts', 3, 'TypeScript', 1], ['tests/a.test.ts', 2, 'TypeScript', 1]])
        store = Path(self.tmp.name, '.git', 'ages.json')
        store.write_text(json.dumps({'version': lines.VERSION, 'samples': {data['tip']: {'Under 7d': 1}}}))
        self.assertEqual(blame(self.repo.path, history.times, store)[-1]['ages'], {'Under 7d': 1})
        check(data, copy.deepcopy(data), lambda a, b: True)

    def test_check_rejects_changed_pasts_and_rewritten_branches(self):
        history = walk(self.repo.path, 'main')
        data = build(HARNESS, history, [])
        old = copy.deepcopy(data)
        old['tip'] = '0' * 40
        with self.assertRaisesRegex(Rejected, 'rewritten'):
            check(data, old, lambda a, b: False)
        old = copy.deepcopy(data)
        old['daily']['total'][0] += 1
        with self.assertRaisesRegex(Rejected, 'past days'):
            check(data, old, lambda a, b: True)
        broken = copy.deepcopy(data)
        broken['types']['feat'] += 1
        with self.assertRaisesRegex(Rejected, 'commit types'):
            check(broken)

    def test_classifier_change_allows_reclassified_days_but_not_rewritten_history(self):
        new = build(HARNESS, walk(self.repo.path, 'main'), [])
        old = copy.deepcopy(new)
        old['version'] = f'{data.FORMAT}/previous'
        old['daily']['source'][0] += 1
        check(new, old)

        old['tip'] = '0' * 40
        with self.assertRaisesRegex(Rejected, 'rewritten'):
            check(new, old, lambda a, b: False)
        old['commits'] += 1
        with self.assertRaisesRegex(Rejected, 'fewer than'):
            check(new, old, lambda a, b: True)


class MoveTests(unittest.TestCase):
    def test_a_file_moved_unchanged_adds_no_churn_but_an_edited_one_does(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = Repo(tmp)
            body = ''.join(f'const v{i} = {i};\n' for i in range(20))
            repo.commit('feat: start', '2026-01-05T10:00:00+00:00', {'src/a.ts': body, 'src/b.ts': body + 'x;\n'})
            Path(tmp, 'lib').mkdir()
            Path(tmp, 'src/a.ts').rename(Path(tmp, 'lib/a.ts'))
            Path(tmp, 'src/b.ts').rename(Path(tmp, 'lib/b.ts'))
            Path(tmp, 'lib/b.ts').write_text(body + 'y;\n')
            repo.git('add', '-A')
            repo.git('commit', '--quiet', '-m', 'refactor: move', when='2026-01-06T10:00:00+00:00')
            history = walk(repo.path, 'main')
            self.assertEqual(history.weekly['2026-01-05'][1:], [62, 21])
            self.assertEqual(history.sizes, Counter({41: 1, 42: 1}))


class AttributeTests(unittest.TestCase):
    def test_gitattributes_labels_reclass_files_from_the_commit_that_sets_them(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = Repo(tmp)
            repo.commit('feat: start', '2026-01-05T10:00:00+00:00', {'src/schema.ts': 'const a = 1;\n', 'src/a.ts': 'const b = 2;\n'})
            repo.commit('chore: label', '2026-01-06T10:00:00+00:00', {'.gitattributes': 'src/schema.ts linguist-generated\n'})
            repo.commit('feat: grow', '2026-01-07T10:00:00+00:00', {'src/schema.ts': 'const a = 1;\nconst c = 3;\n'})
            history = walk(repo.path, 'main')
            first, second, third = (history.daily[d] for d in sorted(history.daily))
            self.assertEqual((first['source'], second['source'], third['source']), (2, 1, 1))
            self.assertEqual(third['categories'], {'Source code': 1, 'Generated': 2, 'Other': 1})
            self.assertEqual(history.sizes, Counter({2: 1, 0: 2}))


class FoldTests(unittest.TestCase):
    def test_folded_keeps_the_largest_and_sums_the_rest(self):
        self.assertEqual(folded(Counter(a=5, b=3, c=1, Other=1), 2), {'a': 5, 'b': 3, 'Other': 2})


class TreeTests(unittest.TestCase):
    def test_large_folders_open_first_within_the_leaf_budget(self):
        def code(lang, n):
            return File('0', Counter({('Source code', lang): n}), n)

        files = {f'big/f{i}.rs': code('Rust', 100) for i in range(4)}
        files |= {f'small/f{i}.ts': code('TypeScript', 1) for i in range(3)}
        files['small/x.py'] = code('Python', 2)
        files['README.md'] = File('0', Counter({('Docs', ''): 9}), None)
        with patch.object(data, 'TREE_LEAVES', 5):
            self.assertEqual(
                tree(files),
                [
                    ['big', [['f0.rs', 100, 'Rust', 1], ['f1.rs', 100, 'Rust', 1], ['f2.rs', 100, 'Rust', 1], ['f3.rs', 100, 'Rust', 1]]],
                    ['small', 5, 'TypeScript', 4],
                ],
            )


class PointTests(unittest.TestCase):
    def test_points_are_the_last_commits_before_month_starts_and_the_tip(self):
        day = 86400
        start = 1767225600  # 2026-01-01
        times = [(f'c{i}', start + i * 30 * day) for i in range(12)]
        times.insert(3, ('late', start))  # A commit whose clock runs backwards
        picked = points(times)
        self.assertEqual([sha for sha, _ in picked], ['c1', 'late', 'c3', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11'])


if __name__ == '__main__':
    unittest.main()
