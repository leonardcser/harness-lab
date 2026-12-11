import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from stars import refresh


class StarSnapshotTests(unittest.TestCase):
    def test_snapshot_changes_only_after_all_repositories_are_read(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            for name in ('a', 'b'):
                entry = root / name
                entry.mkdir()
                (entry / 'harness.toml').write_text(f'repo = "https://github.com/example/{name}"\n')
            out = root / 'github-stars.json'
            out.write_text('previous snapshot')

            with patch('stars.stars', side_effect=[20, ValueError('API unavailable')]):
                with self.assertRaisesRegex(ValueError, 'API unavailable'):
                    refresh(root, out, 'test-token')
            self.assertEqual(out.read_text(), 'previous snapshot')

            with patch('stars.stars', side_effect=[20, 0]):
                refresh(root, out, 'test-token')
            self.assertEqual(
                json.loads(out.read_text())['counts'],
                {
                    'https://github.com/example/a': 20,
                    'https://github.com/example/b': 0,
                },
            )
