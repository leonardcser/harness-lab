"""Read a Git repository through the git command."""

import subprocess

REGULAR = (b'100644', b'100755')


def decode(data):
    return data.decode('utf-8', errors='backslashreplace')


class Git:
    def __init__(self, repo):
        self.base = ['git', '-C', str(repo)]

    def __call__(self, *args):
        return subprocess.check_output([*self.base, *args])

    def tree(self, rev):
        """(path, oid) of each regular file in the tree of `rev`."""
        for line in self('ls-tree', '-rz', rev).split(b'\0'):
            if not line:
                continue
            meta, path = line.split(b'\t', 1)
            mode, _, oid = meta.split()
            if mode in REGULAR:
                yield decode(path), decode(oid)

    def attributes(self, rev, paths):
        """{path: label} of the paths that the `.gitattributes` files of `rev`
        mark as generated, vendored or documentation, as GitHub's Linguist reads
        them."""
        paths = list(paths)
        if not any(path.rsplit('/', 1)[-1] == '.gitattributes' for path in paths):
            return {}
        names = ('generated', 'vendored', 'documentation')
        query = '\0'.join(paths).encode() + b'\0'
        args = ['check-attr', '-z', '--stdin', f'--source={rev}', *(f'linguist-{name}' for name in names)]
        out = subprocess.run([*self.base, *args], input=query, capture_output=True, check=True).stdout.split(b'\0')
        labels = {}
        for path, attr, value in zip(out[0::3], out[1::3], out[2::3], strict=False):
            if value in {b'set', b'true'}:
                path, label = decode(path), decode(attr).removeprefix('linguist-')
                # Generated and vendored win over documentation, as in Linguist.
                if labels.get(path) in (None, 'documentation'):
                    labels[path] = label
        return labels


class Blobs:
    """Blob contents from one long-running `git cat-file --batch`."""

    def __init__(self, git):
        self.proc = subprocess.Popen([*git.base, 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE)

    def __enter__(self):
        return self

    def __exit__(self, *error):
        self.proc.stdin.close()
        self.proc.stdout.close()
        if self.proc.wait() and not error[0]:
            raise RuntimeError('git cat-file failed')

    def get(self, oid):
        self.proc.stdin.write(oid.encode() + b'\n')
        self.proc.stdin.flush()
        _, kind, size = self.proc.stdout.readline().split()
        if kind != b'blob':
            raise RuntimeError(f'{oid} is a {kind.decode()}, not a blob')
        data = self.proc.stdout.read(int(size))
        if self.proc.stdout.read(1) != b'\n':
            raise RuntimeError(f'short read of {oid}')
        return data
