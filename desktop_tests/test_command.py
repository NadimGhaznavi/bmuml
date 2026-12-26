"""Test lifecycle operations in isolated source and installation directories."""

import json
import os
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from browser_installation import copy_checkout, installer


class InstallationTests(unittest.TestCase):
    def setUp(self):
        # These tests exercise file ownership. Real browser dependency and
        # database readiness checks have their own integration coverage.
        runtime = patch.object(installer, 'REQUIREMENTS_FILE', None)
        runtime.start()
        self.addCleanup(runtime.stop)
        temporary = TemporaryDirectory(prefix='bmuml-install-')
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        command_directory = patch.object(installer, 'COMMAND_DIR', self.root / 'bin')
        command_directory.start()
        self.addCleanup(command_directory.stop)
        self.checkout = self.root / 'checkout'
        self.destination = self.root / 'installed'
        copy_checkout(self.checkout)
        self.constants = self.checkout / 'bmuml/constants/DBMUml.py'
        self.version = self.operation().metadata['VERSION']

    def operation(self):
        return installer.Installation(self.checkout, destination=self.destination)

    def marker(self):
        return (self.destination / installer.VERSION_MARKER).read_text().strip()

    def change_version(self):
        text = self.constants.read_text().replace(f'VERSION: Final[str] = "{self.version}"',
                                                  'VERSION: Final[str] = "9.9.9"')
        self.constants.write_text(text)

    def test_checks_do_not_create_installation(self):
        self.operation().apply('install', check=True)
        self.assertFalse(self.destination.exists())
        self.assertFalse((self.root / 'bin').exists())
        self.operation().apply('uninstall', check=True)
        self.assertFalse(self.destination.exists())

    def test_incomplete_browser_payload_cannot_displace_installed_files(self):
        import bmuml
        from bmuml_desktop.constants.DDesktop import DDesktop

        def snapshot():
            return {p.relative_to(self.destination): p.read_bytes()
                    for p in self.destination.rglob('*') if p.is_file()}

        root = bmuml.ASSET_DIR.parent
        renderer = self.checkout / bmuml.SCRIPTS[-1].relative_to(root)
        renderer.unlink()
        for check in (True, False):
            with self.assertRaisesRegex(ValueError, renderer.name):
                self.operation().apply('install', check=check)
            self.assertFalse(self.destination.exists())
            self.assertFalse((self.root / 'bin').exists())
        shutil.copy2(bmuml.SCRIPTS[-1], renderer)

        self.operation().apply('install')
        self.change_version()
        before = snapshot()
        assets = [bmuml.STYLESHEET, *bmuml.SCRIPTS,
                  bmuml.ASSET_DIR / 'vendor/cytoscape-LICENSE',
                  *(DDesktop.STATIC_DIR / name for name in DDesktop.REQUIRED_ASSETS)]
        for asset in assets:
            candidate = self.checkout / asset.relative_to(root)
            candidate.unlink()
            for state in ('missing', 'empty'):
                if state == 'empty':
                    candidate.touch()
                for check in (True, False):
                    with self.subTest(asset=asset.name, state=state, check=check):
                        with self.assertRaisesRegex(ValueError, asset.name):
                            self.operation().apply('upgrade', check=check)
                        self.assertEqual(before, snapshot())
            shutil.copy2(asset, candidate)

    def test_command_is_owned_reused_and_removed_during_lifecycle(self):
        command = self.root / 'bin/bmuml'
        self.operation().apply('install')
        self.assertTrue(command.is_symlink())
        self.assertEqual(command.readlink(), self.destination / 'scripts/bmuml')
        self.assertTrue(os.access(command, os.X_OK))
        record = json.loads((self.destination / installer.MANIFEST).read_text())['command']
        self.assertEqual(record, {'path': str(command), 'target': str(self.destination / 'scripts/bmuml')})
        self.operation().apply('install')
        self.change_version()
        self.operation().apply('upgrade')
        self.assertEqual(command.readlink(), self.destination / 'scripts/bmuml')
        self.operation().apply('uninstall', check=True)
        self.assertTrue(command.is_symlink())
        self.operation().apply('uninstall')
        self.assertFalse(os.path.lexists(command))
        self.operation().apply('uninstall')

    def test_unowned_commands_and_broken_links_are_preserved(self):
        command = self.root / 'bin/bmuml'
        command.parent.mkdir()
        command.write_text('Unrelated executable')
        with self.assertRaisesRegex(ValueError, 'unowned or replaced command'):
            self.operation().apply('install')
        self.assertFalse(self.destination.exists())
        self.assertEqual(command.read_text(), 'Unrelated executable')
        command.unlink()
        command.symlink_to(self.root / 'absent-target')
        with self.assertRaisesRegex(ValueError, 'unowned or replaced command'):
            self.operation().apply('install', check=True)
        self.operation().apply('uninstall')
        self.assertEqual(command.readlink(), self.root / 'absent-target')

    def test_replaced_owned_command_stops_uninstall_before_deleting_payload(self):
        self.operation().apply('install')
        command = self.root / 'bin/bmuml'
        command.unlink()
        command.write_text('Replacement owned by someone else')
        with self.assertRaisesRegex(ValueError, 'unowned or replaced command'):
            self.operation().apply('uninstall')
        self.assertTrue((self.destination / 'scripts/bmuml').exists())
        self.assertEqual(self.marker(), self.version)
        self.assertEqual(command.read_text(), 'Replacement owned by someone else')

    def test_missing_readlink_is_a_read_only_preflight_failure(self):
        real_which = shutil.which
        with patch.object(installer.shutil, 'which', side_effect=lambda name: None if name == 'readlink' else real_which(name)):
            with self.assertRaisesRegex(ValueError, 'readlink'):
                self.operation().apply('install', check=True)
        self.assertFalse(self.destination.exists())
        self.assertFalse((self.root / 'bin').exists())

    def test_browser_removes_only_owned_connection_settings(self):
        self.operation().apply('install')
        target = self.destination / 'conf/bmforge.json'
        target.write_text('operator settings')
        with self.assertRaisesRegex(ValueError, "ownership"):
            self.operation().apply('uninstall')
        self.assertTrue(target.exists())
        manifest = self.destination / installer.MANIFEST
        record = json.loads(manifest.read_text())
        record['configuration_owned'] = True
        manifest.write_text(json.dumps(record))
        self.operation().apply('uninstall', check=True)
        self.assertTrue(target.exists())
        self.operation().apply('uninstall')
        self.assertFalse(target.exists())
        self.assertFalse(self.destination.exists())
