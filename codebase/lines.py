"""Classify physical nonblank lines, not statements or test coverage."""

from collections import Counter, defaultdict
from functools import cache
from pathlib import PurePosixPath
import re

from tree_sitter import Language, Parser, Query, QueryCursor
import tree_sitter_bash
import tree_sitter_c
import tree_sitter_go
import tree_sitter_javascript
import tree_sitter_lua
import tree_sitter_python
import tree_sitter_rust
import tree_sitter_typescript
import tree_sitter_zig

# Bump when existing cache keys can produce different counts or age samples.
VERSION = '1'
LANG = {
    '.ts': 'TypeScript',
    '.mts': 'TypeScript',
    '.cts': 'TypeScript',
    '.tsx': 'TSX',
    '.js': 'JavaScript',
    '.mjs': 'JavaScript',
    '.cjs': 'JavaScript',
    '.jsx': 'JSX',
    '.rs': 'Rust',
    '.py': 'Python',
    '.pyi': 'Python',
    '.go': 'Go',
    '.lua': 'Lua',
    '.lisp': 'Common Lisp',
    '.asd': 'Common Lisp',
    '.sh': 'Shell',
    '.bash': 'Shell',
    '.css': 'CSS',
    '.scss': 'SCSS',
    '.html': 'HTML',
    '.svelte': 'Svelte',
    '.zig': 'Zig',
    '.swift': 'Swift',
    '.java': 'Java',
    '.kt': 'Kotlin',
    '.kts': 'Kotlin',
    '.c': 'C',
    '.h': 'C',
    '.cc': 'C++',
    '.cpp': 'C++',
    '.cxx': 'C++',
    '.hpp': 'C++',
    '.hh': 'C++',
}
GRAMMARS = {
    'Rust': tree_sitter_rust.language,
    'TypeScript': tree_sitter_typescript.language_typescript,
    'TSX': tree_sitter_typescript.language_tsx,
    'JavaScript': tree_sitter_javascript.language,
    'JSX': tree_sitter_javascript.language,
    'Python': tree_sitter_python.language,
    'Go': tree_sitter_go.language,
    'Lua': tree_sitter_lua.language,
    'Shell': tree_sitter_bash.language,
    'C': tree_sitter_c.language,
    'Zig': tree_sitter_zig.language,
}
# Nodes that hold tests inside a source file, beyond Rust's test attributes.
TEST_NODES = {'Zig': ['test_declaration']}
# Words that mark a folder or a file name as tests: `test-utils`,
# `app-server-test-client`, `test_support.rs`, `window_tests.rs`, `e2e`.
TEST_WORDS = {'test', 'tests', 'e2e'}
# Folders of tests without a test word, and files named `*.spec.ts`.
TEST_DIRS = {'__mocks__', 'spec', 'specs'}
FIXTURES = {'fixtures', '__fixtures__', '__snapshots__', 'snapshots', 'testdata', 'test-data'}
VENDOR = {'vendor', 'vendored', 'third_party', 'third-party', 'thirdparty', 'node_modules', 'generated', '_meta', 'dist'}
DOCS = {'docs', 'doc', 'documentation'}
LOCKS = {'pnpm-lock.yaml', 'package-lock.json', 'npm-shrinkwrap.json', 'bun.lockb'}
# The comment block that opens a file, and what it says when the file is generated.
HEADER_LINES = 40
COMMENT = re.compile(rb'^\s*(?://[/!]?|/\*+|\*|#+(?![!\[])|--+|<!--|;+)\s?(.*)$')
GENERATED = re.compile(
    rb'@generated\b|(?m:^@bun\s*$)|do not (?:edit|modify)|code generated|this file (?:is|was) (?:auto[- ]?)?generated\b'
    rb'|(?:\A|[.!?]\s+)(?:auto[- ]?)?generated (?:by|from|with)\b|\n(?-i:Generated|Auto-generated) (?:by|from|with)\b',
    re.I,
)
# A file of code that is mostly literals is a table of data, not logic.
TABLE_MIN_LINES = 200
TABLE_SHARE = 0.8
LITERAL = re.compile(rb'"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'|\b\d[\w.]*')
IDENTIFIER = re.compile(rb'[A-Za-z_]')
RUST_TEST_ATTRIBUTES = {
    b'test',
    b'tokio::test',
    b'async_std::test',
    b'actix_rt::test',
    b'rstest',
    b'rstest::rstest',
    b'test_case',
    b'test_case::test_case',
    b'wasm_bindgen_test',
    b'wasm_bindgen_test::wasm_bindgen_test',
}


def words(name):
    return re.split(r'[._-]+', name)


def classify(path, attribute=None):
    """(category, language) of a path. `attribute` is the repository's own
    label for it in `.gitattributes`: generated, vendored or documentation."""
    p = PurePosixPath(path.lower())
    name, suffix = p.name, p.suffix
    dirs = set(p.parts[:-1])
    if (
        attribute in {'generated', 'vendored'}
        or dirs & VENDOR
        or name.endswith(('.lock', '.min.js', '.min.css', '.generated.ts', '.gen.ts', '.pb.go'))
        or name in LOCKS
    ):
        return 'Generated', ''
    if dirs & FIXTURES or suffix in {'.snap', '.snapshots'}:
        return 'Fixtures', ''
    if attribute == 'documentation' or dirs & DOCS or suffix in {'.md', '.mdx', '.rst', '.adoc'}:
        return 'Docs', ''
    test_dir = any(TEST_WORDS.intersection(words(d)) or d in TEST_DIRS for d in p.parts[:-1])
    if suffix not in LANG:
        return ('Fixtures' if test_dir else 'Other'), ''
    stem = words(p.stem)
    if test_dir or TEST_WORDS.intersection(stem) or stem[-1] == 'spec' or name == 'conftest.py':
        return 'Test code', LANG[suffix]
    return 'Source code', LANG[suffix]


def tracked_text(data):
    return b'\0' not in data


def header(data):
    """The text of the comment block that opens a file, after any front matter."""
    rows = [line for line in data[:4096].splitlines()[:HEADER_LINES] if line.strip() and not line.startswith(b'#!')]
    if rows and rows[0].strip() == b'---':
        end = next((i for i, line in enumerate(rows[1:], 1) if line.strip() == b'---'), 0)
        rows = rows[end + 1 :]
    text = []
    for line in rows:
        match = COMMENT.match(line)
        if not match:
            break
        text.append(match[1])
    return b'\n'.join(text)


def table(data):
    """Whether most lines of a large file are bare numbers and strings."""
    lines = [line for line in data.split(b'\n') if line.strip()]
    if len(lines) < TABLE_MIN_LINES:
        return False
    literals = sum(1 for line in lines if LITERAL.search(line) and not IDENTIFIER.search(LITERAL.sub(b'', line)))
    return literals >= TABLE_SHARE * len(lines)


def generated(data, lang=''):
    """A pointer to a large file, a file that says it is generated, or a table of data."""
    return (
        data.startswith(b'version https://git-lfs.github.com/spec/v1\n')
        or bool(GENERATED.search(header(data)))
        or (bool(lang) and table(data))
    )


@cache
def grammar(lang):
    language = Language(GRAMMARS[lang]())
    kinds = ['line_comment', 'block_comment', 'attribute_item'] if lang == 'Rust' else ['comment', *TEST_NODES.get(lang, ())]
    return Parser(language), Query(language, ' '.join(f'({kind}) @{kind}' for kind in kinds))


def implies_test(expr):
    # Evaluate only the boolean structure that can prove a positive test gate.
    expr = expr.strip()
    if expr == b'test':
        return True
    match = re.fullmatch(rb'(all|any)\s*\((.*)\)', expr, re.S)
    if not match:
        return False
    args, start, depth = [], 0, 0
    for i, ch in enumerate(match[2]):
        if ch == 40:
            depth += 1
        elif ch == 41:
            depth -= 1
        elif ch == 44 and depth == 0:
            args.append(match[2][start:i])
            start = i + 1
    if term := match[2][start:].strip():
        args.append(term)
    return bool(args) and (any if match[1] == b'all' else all)(implies_test(arg) for arg in args)


def rust_test(node, data):
    attr = node.named_children[0] if node.named_children else None
    if attr is None or attr.type != 'attribute' or not attr.named_children:
        return False
    path = re.sub(rb'\s+', b'', attr.named_children[0].text)
    if path in RUST_TEST_ATTRIBUTES:
        return True
    args = attr.child_by_field_name('arguments')
    return path == b'cfg' and args is not None and implies_test(data[args.start_byte + 1 : args.end_byte - 1])


def spans(rows, start, end):
    a, lo = start
    b, hi = end
    if a == b:
        rows[a].append((lo, hi))
    else:
        rows[a].append((lo, None))
        for row in range(a + 1, b):
            rows[row].append((0, None))
        if hi:
            rows[b].append((0, hi))


def outside(line, intervals):
    end = 0
    for lo, hi in sorted(intervals, key=lambda pair: pair[0]):
        if lo > end and line[end:lo].strip():
            return True
        if hi is None:
            return False
        end = max(end, hi)
    return bool(line[end:].strip())


def source_counts(data, category, lang, lines):
    comments, tests = defaultdict(list), defaultdict(list)
    if lang in GRAMMARS:
        parser, query = grammar(lang)
        tree = parser.parse(data)
        matches = QueryCursor(query).captures(tree.root_node)
        for kind, nodes in matches.items():
            if kind in TEST_NODES.get(lang, ()):
                if category != 'Test code':
                    for node in nodes:
                        spans(tests, node.start_point, node.end_point)
            elif kind != 'attribute_item':
                for node in nodes:
                    spans(comments, node.start_point, node.end_point)
        for attr in matches.get('attribute_item', ()):
            if category == 'Test code' or not rust_test(attr, data):
                continue
            item = attr.next_named_sibling
            while item and item.type in {'attribute_item', 'line_comment', 'block_comment'}:
                item = item.next_named_sibling
            if item and not item.is_error:
                first = attr
                while first.prev_named_sibling and first.prev_named_sibling.type == 'attribute_item':
                    first = first.prev_named_sibling
                spans(tests, first.start_point, item.end_point)
    counts = Counter()
    for i, line in enumerate(lines):
        if not line.strip():
            continue
        comment = comments.get(i, ())
        test = tests.get(i, ())
        if comment and not outside(line, comment):
            key = 'Comments'
        elif test and not outside(line, (*comment, *test)):
            key = 'Test code'
        else:
            key = category
        counts[key, lang] += 1
    return counts


def stats(data, category, lang):
    """Nonblank lines of a blob by (category, language). Binary blobs count nothing."""
    if not tracked_text(data):
        return Counter()
    lines = data.split(b'\n')
    if generated(data, lang) and category != 'Fixtures':
        category, lang = 'Generated', ''
    if not lang:
        return +Counter({(category, lang): sum(bool(line.strip()) for line in lines)})
    return +source_counts(data, category, lang, lines)
