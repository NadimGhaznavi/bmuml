#!/usr/bin/env python3
"""Install, upgrade or remove the BMUml offline browser library."""

import argparse
import importlib.util
import json
import os
from pathlib import Path, PurePosixPath
import tempfile


BMFORGE_COMPONENT = {"id": "bmforge.installation", "spec_version": "0.3.0"}

PROJECT_NAME = "BMUml"
VENDOR = "bmuml/vendor"
COPY_FILES = (
    "bmuml/constants/DBMUml.py", "bmuml/bmuml.js", "bmuml/bmuml.css",
    f"{VENDOR}/cytoscape-3.34.3.min.js", f"{VENDOR}/cytoscape-LICENSE", "LICENSE",
)
MANIFEST = ".installation-manifest.json"
VERSION_MARKER = ".deployment-version"


def relative_path(name: str) -> str:
    if not isinstance(name, str):
        raise ValueError("Managed paths must be strings")
    path = PurePosixPath(name)
    if not name or path.is_absolute() or '..' in path.parts or path.as_posix() != name or name == '.':
        raise ValueError(f"Invalid managed path: {name}")
    if name in (MANIFEST, VERSION_MARKER):
        raise ValueError(f"Reserved bookkeeping path: {name}")
    return name


def reject_symlinks(path: Path) -> None:
    for candidate in (path, *path.parents):
        if candidate.is_symlink():
            raise ValueError(f"Refusing a symbolic link in deployment path: {candidate}")


class Installation:
    def __init__(self, checkout: Path, *, destination: Path | None = None) -> None:
        self.checkout = checkout.resolve()
        self.version_file = f"{PROJECT_NAME.lower()}/constants/D{PROJECT_NAME}.py"
        reject_symlinks(self.checkout / self.version_file)
        spec = importlib.util.spec_from_file_location('cmdb_checker', self.checkout / 'scripts/check-cmdb.py')
        checker = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(checker)
        self.metadata = checker.validate((self.checkout / self.version_file).read_text(),
                                         PROJECT_NAME, self.version_file)
        self.destination = Path(destination if destination is not None else self.metadata['BASE_DIR']).absolute()
        reject_symlinks(self.destination)
        if (self.checkout.is_relative_to(self.destination)
                or self.destination.is_relative_to(self.checkout)):
            raise ValueError("Run deployment from a separate checkout outside the installation")

    def read_ownership(self) -> dict:
        manifest = self.destination / MANIFEST
        reject_symlinks(manifest)
        if not manifest.exists():
            if self.destination.exists():
                raise ValueError("Installation directory exists without an ownership manifest; inspect it before proceeding")
            return {}
        data = json.loads(manifest.read_text())
        if (not isinstance(data, dict) or data.get('project') != PROJECT_NAME
                or not isinstance(data.get('files'), list)):
            raise ValueError("Installation ownership manifest does not match this project")
        names = [relative_path(name) for name in data['files']]
        if (set(names) - set(COPY_FILES) or len(names) != len(set(names))
                or self.version_file not in names and not (not names and data.get('removed') is True)):
            raise ValueError("Installation ownership manifest has invalid files")
        for name in [*names, VERSION_MARKER]:
            path = self.destination / name
            reject_symlinks(path)
            if path.exists() and not path.is_file():
                raise ValueError(f"Managed file is no longer a regular file: {path}")
        return data

    def write_ownership(self, record: dict) -> None:
        content = json.dumps(record, indent=2) + '\n'
        self.atomic_write(self.destination / MANIFEST, content.encode())

    def source_files(self) -> list[str]:
        names = {relative_path(name) for name in COPY_FILES}
        if self.version_file not in names:
            raise ValueError("Deployment must include readable CMDB constants")
        for name in names:
            source = self.checkout / name
            reject_symlinks(source)
            if not source.is_file() or not source.stat().st_size:
                raise ValueError(f"Missing source file: {name}")
            target = self.destination / name
            reject_symlinks(target)
            if target.exists() and not target.is_file():
                raise ValueError(f"Managed file target is not a regular file: {target}")
        library = (self.checkout / "bmuml/bmuml.js").read_text()
        if f"const VERSION = '{self.metadata['VERSION']}';" not in library:
            raise ValueError("Browser library and CMDB versions disagree")
        # The release script maintains one literal [project] version. Keep
        # the native installer usable on Python 3.10 without a TOML dependency.
        metadata_path = self.checkout / "pyproject.toml"
        reject_symlinks(metadata_path)
        versions = []
        in_project = False
        for line in metadata_path.read_text().splitlines():
            line = line.partition("#")[0].strip()
            if line.startswith("["):
                in_project = line == "[project]"
            key, _, value = line.partition("=")
            if in_project and key.strip() == "version":
                versions.append(value.strip())
        version = self.metadata["VERSION"]
        if len(versions) != 1 or versions[0] not in (f'"{version}"', f"'{version}'"):
            raise ValueError("Python package and CMDB versions disagree")
        vendor = self.checkout / ".agents/skills/bmforge-visualization/references/source/cmdb/cmdb/server/static/vendor"
        for name in names:
            if name.startswith(VENDOR + "/"):
                pinned = vendor / Path(name).name
                reject_symlinks(pinned)
                if pinned.read_bytes() != (self.checkout / name).read_bytes():
                    raise ValueError(f"Vendor file differs from the approved copy: {name}")
        return sorted(names)

    def plan(self, action: str) -> tuple[list[str] | None, list[str]]:
        previous = self.read_ownership().get("files")
        if action == 'upgrade' and not previous:
            raise ValueError("No installation found; run install.sh first")
        current = [] if action == 'uninstall' else self.source_files()
        if previous is not None:
            for name in set(current) - set(previous):
                if (self.destination / name).exists():
                    raise ValueError(f"New managed file would overwrite an unowned file: {name}")
        return previous, current

    def verify_payload(self, names: list[str]) -> None:
        for name in names:
            if (self.destination / name).read_bytes() != (self.checkout / name).read_bytes():
                raise ValueError(f"Installed file differs from source: {name}")

    def atomic_write(self, path: Path, content: bytes, mode: int = 0o644) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        for directory in (path.parent, *path.parent.parents):
            if directory == self.destination.parent:
                break
            directory.chmod(0o755)
        descriptor, name = tempfile.mkstemp(prefix='.bmforge-install-', dir=path.parent)
        temporary = Path(name)
        try:
            with os.fdopen(descriptor, 'wb') as stream:
                stream.write(content)
                os.fchmod(stream.fileno(), mode)
            temporary.replace(path)
        finally:
            temporary.unlink(missing_ok=True)

    def remove_files(self, names: list[str]) -> None:
        for name in names:
            path = self.destination / name
            path.unlink(missing_ok=True)
            for directory in path.parents:
                if directory == self.destination:
                    break
                try:
                    directory.rmdir()
                except OSError:
                    break

    def apply(self, action: str, *, check: bool = False) -> None:
        previous, names = self.plan(action)
        if check and action == 'uninstall' and previous is not None:
            print(f"Remove owned files, installation record and version under {self.destination}")
            for name in previous:
                print("  ", name)
        if check:
            print(f"{action}: checks passed for {self.destination}; no files changed.")
            return
        if action == 'uninstall':
            if previous is not None:
                self.remove_files(previous)
                (self.destination / VERSION_MARKER).unlink(missing_ok=True)
                (self.destination / MANIFEST).unlink()
                try:
                    self.destination.rmdir()
                except OSError:
                    # Remember that retained state belongs to this project so
                    # repeated removal or reinstallation can recognize it.
                    removed = {'project': PROJECT_NAME, 'files': [], 'removed': True}
                    self.write_ownership(removed)
            print(f"Removed managed {PROJECT_NAME} files; unowned files are retained.")
            return
        self.destination.mkdir(parents=True, exist_ok=True)
        self.destination.chmod(0o755)
        # Keep ownership information for partial copies so a retry or uninstall can
        # account for new files. Advance the successful-version marker only last.
        self.write_ownership({'project': PROJECT_NAME, 'files': names})
        # Existing managed files may change before success; this is not rollback.
        for name in names:
            source = self.checkout / name
            mode = 0o755 if source.stat().st_mode & 0o111 else 0o644
            self.atomic_write(self.destination / name, source.read_bytes(), mode)
        self.verify_payload(names)
        self.atomic_write(self.destination / VERSION_MARKER, (self.metadata['VERSION'] + '\n').encode())
        print(f"{action}: {PROJECT_NAME} {self.metadata['VERSION']} deployed to {self.destination}.")


def load_helper(name):
    path = Path(__file__).resolve().with_name(name + '.py')
    reject_symlinks(path)
    spec = importlib.util.spec_from_file_location(name, path)
    helper = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(helper)
    return helper


def lifecycle(args):
    credentials = load_helper('credentials')
    if credentials.PROJECT != PROJECT_NAME.lower():
        raise ValueError("Credential helper belongs to a different application")
    mode = {'install': 'provision', 'upgrade': 'verify',
            'uninstall': 'revoke' if args.decommission else 'retain'}[args.action]
    root = Path(__file__).resolve().parents[1]
    native = Installation(root)
    native.apply(args.action, check=True)
    steps = credentials.prepare(mode)
    if args.check:
        return
    if args.decommission:
        credentials.confirm('decommission')
    if mode == 'provision':
        for apply in steps:
            apply()
    native.apply(args.action)
    if mode == 'revoke':
        for apply in steps:
            apply()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument('action', choices=('install', 'upgrade', 'uninstall'))
    parser.add_argument('--check', action='store_true', help='Validate the operation without changing files')
    parser.add_argument('--decommission', action='store_true',
                        help='Uninstall only. Also revoke owned credentials after confirmation')
    args = parser.parse_args()
    if args.decommission and args.action != 'uninstall':
        parser.error('--decommission requires uninstall')
    if not args.check and os.geteuid() != 0:
        parser.error('Run deployment as root; --check and --help do not require root')
    try:
        lifecycle(args)
    except (OSError, KeyError, ValueError, TypeError, SyntaxError) as error:
        parser.exit(1, f"Deployment failed: {error}\n")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
