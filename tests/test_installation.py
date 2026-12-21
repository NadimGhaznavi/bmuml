"""Lifecycle checks use only private, disposable destinations."""
from argparse import Namespace
from contextlib import redirect_stdout
from io import StringIO
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from scripts import install


ROOT = Path(__file__).resolve().parents[1]


class LibraryLifecycle(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name)
        self.target = self.base / 'installed'
        self.marker = self.target / install.VERSION_MARKER
        self.record = self.target / install.MANIFEST
        self.library = install.Installation(ROOT, destination=self.target)
        self.version = self.library.metadata['VERSION']
        output = redirect_stdout(StringIO())
        output.__enter__()
        self.addCleanup(output.__exit__, None, None, None)

    def copy_source(self):
        copy = self.base / 'source'
        for name in [*install.COPY_FILES, 'scripts/check-cmdb.py', 'pyproject.toml']:
            (copy / name).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / name, copy / name)
        ref = Path('.agents/skills/bmforge-visualization/references/source/cmdb/cmdb/server/static/vendor')
        shutil.copytree(ROOT / ref, copy / ref)
        return copy

    def test_entry_points(self):
        for action in ('install', 'upgrade', 'uninstall'):
            cmd = ROOT / 'scripts' / (action + '.sh')
            self.assertTrue(cmd.stat().st_mode & 0o111)
            result = subprocess.run([cmd, '--help'], cwd=self.base, check=True,
                                    timeout=10, capture_output=True, text=True)
            self.assertIn('--check', result.stdout)

    def test_library_footprint_and_removal(self):
        with self.assertRaisesRegex(ValueError, 'No installation'):
            self.library.apply('upgrade', check=True)
        self.library.apply('install', check=True)
        self.assertFalse(self.target.exists())
        for action in ('install', 'install', 'upgrade'):
            self.library.apply(action)
            self.assertFalse((self.target / ".venv").exists())
            self.assertEqual(self.marker.read_text().strip(), self.version)
            wanted = set(install.COPY_FILES)
            self.assertEqual(set(json.loads(self.record.read_text())['files']), wanted)
            actual = {str(p.relative_to(self.target)) for p in self.target.rglob('*') if p.is_file()}
            self.assertEqual(actual, wanted | {install.MANIFEST, install.VERSION_MARKER})
            for name in wanted:
                self.assertEqual((self.target / name).read_bytes(), (ROOT / name).read_bytes())
        for action in ('upgrade', 'uninstall'):
            before = self.marker.stat()
            self.library.apply(action, check=True)
            self.assertEqual(before.st_mtime_ns, self.marker.stat().st_mtime_ns)
        self.library.apply('uninstall')
        self.library.apply('uninstall')
        self.assertFalse(self.target.exists())

    def test_failed_upgrade_does_not_advance_success(self):
        self.library.apply('install')
        copy = self.copy_source()
        next_version = '9.8.7'
        for name in (self.library.version_file, 'bmuml/bmuml.js', 'pyproject.toml'):
            path = copy / name
            path.write_text(path.read_text().replace(self.version, next_version, 1))
        upgrade = install.Installation(copy, destination=self.target)
        verify = upgrade.verify_payload

        def corrupt(names):
            (self.target / 'bmuml/bmuml.css').write_text('incomplete')
            verify(names)

        with patch.object(upgrade, 'verify_payload', corrupt):
            with self.assertRaisesRegex(ValueError, 'differs from source'):
                upgrade.apply('upgrade')
        self.assertEqual(self.marker.read_text().strip(), self.version)
        upgrade.apply('upgrade')
        self.assertEqual(self.marker.read_text().strip(), next_version)
        self.assertIn(next_version, (self.target / 'bmuml/bmuml.js').read_text())

    def test_package_version_mismatch_before_mutation(self):
        copy = self.copy_source()
        project = copy / 'pyproject.toml'
        project.write_text(project.read_text().replace(self.version, '9.8.7', 1))
        other = install.Installation(copy, destination=self.target)
        with self.assertRaisesRegex(ValueError, 'Python package and CMDB versions disagree'):
            other.apply('install')
        self.assertFalse(self.target.exists())

    def test_missing_and_changed_files_refused_before_mutation(self):
        copy = self.copy_source()
        other = install.Installation(copy, destination=self.target)
        vendor = copy / 'bmuml/vendor/cytoscape-3.34.3.min.js'
        vendor.write_text('wrong build')
        with self.assertRaisesRegex(ValueError, 'Vendor file differs'):
            other.apply('install')
        self.assertFalse(self.target.exists())
        shutil.copyfile(ROOT / vendor.relative_to(copy), vendor)
        (copy / 'bmuml/bmuml.css').unlink()
        with self.assertRaisesRegex(ValueError, 'Missing source file'):
            other.apply('install')
        self.assertFalse(self.target.exists())

    def test_wrong_owner_or_modified_manifest(self):
        self.target.mkdir()
        with self.assertRaisesRegex(ValueError, 'without an ownership'):
            self.library.apply('install')
        for project, name in [('Foreign', 'LICENSE'), ('BMUml', '../outside'), ('BMUml', 'keep')]:
            self.record.write_text(json.dumps({'project': project, 'files': [self.library.version_file, name]}))
            with self.assertRaises(ValueError):
                self.library.apply('uninstall')
            self.assertTrue(self.record.exists())

    def test_retained_unowned_files_and_collision(self):
        self.library.apply('install')
        keep = self.target / '.venv' / 'pyvenv.cfg'
        keep.parent.mkdir()
        keep.write_text('survives')
        for action in ('upgrade', 'uninstall', 'uninstall', 'install', 'uninstall'):
            self.library.apply(action)
            self.assertEqual(keep.read_text(), 'survives')
        self.assertFalse(self.marker.exists())
        (self.target / 'LICENSE').write_text('foreign')
        with self.assertRaisesRegex(ValueError, 'unowned'):
            self.library.apply('install')
        self.assertEqual((self.target / 'LICENSE').read_text(), 'foreign')

    def test_refuse_symlinks(self):
        self.library.apply('install')
        dest = self.target / 'bmuml/bmuml.js'
        dest.unlink()
        dest.symlink_to(self.marker)
        for action in ('install', 'upgrade', 'uninstall'):
            with self.assertRaisesRegex(ValueError, 'symbolic link'):
                self.library.apply(action)
            self.assertEqual(self.marker.read_text().strip(), self.version)

    def test_empty_credentials_and_decommission_confirmation(self):
        args = Namespace(action='install', check=False, decommission=False)
        with patch.object(install, 'Installation', return_value=self.library):
            install.lifecycle(args)
            args.action = 'uninstall'
            args.decommission = True
            args.check = True
            install.lifecycle(args)
            args.check = False
            with patch('builtins.input', return_value='wrong'):
                with self.assertRaisesRegex(ValueError, 'Confirmation'):
                    install.lifecycle(args)
            self.assertTrue(self.marker.exists())
            with patch('builtins.input', return_value='bmuml'):
                install.lifecycle(args)
                self.assertFalse(self.target.exists())
                install.lifecycle(args)
                args.action, args.decommission = 'install', False
                install.lifecycle(args)
                args.action = 'uninstall'
                install.lifecycle(args)
                args.decommission = True
                install.lifecycle(args)
                self.assertFalse(self.target.exists())
