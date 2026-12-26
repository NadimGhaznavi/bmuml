"""Opt-in offline installation lifecycle with real pinned packages and MariaDB."""

import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from browser_installation import copy_checkout, installer

ENABLED = bool(os.environ.get('BMFORGE_TEST_CONFIG') and os.environ.get('BMFORGE_TEST_WHEELS'))


@unittest.skipUnless(ENABLED, 'Provide an isolated BMFORGE_TEST_CONFIG and offline BMFORGE_TEST_WHEELS')
class BrowserLifecycleTests(unittest.TestCase):
    def test_real_install_upgrade_failure_and_uninstall_preserve_model(self):
        from bmuml_desktop.interface.Configuration import Configuration
        from bmuml_desktop.interface.DbMgr import DbMgr
        from bmuml_desktop.interface.UseCaseDb import UseCaseDb

        def snapshot():
            with DbMgr(**Configuration(configuration).database) as database:
                return UseCaseDb(database).load('bmforge')

        configuration = Path(os.environ['BMFORGE_TEST_CONFIG']).resolve()
        original_model = snapshot()
        wheels = str(Path(os.environ['BMFORGE_TEST_WHEELS']).resolve())
        with TemporaryDirectory(prefix='bmforge-browser-lifecycle-') as temporary:
            root = Path(temporary)
            checkout, destination = root / 'checkout', root / 'installed browser'
            commands = root / 'commands with spaces'
            command = commands / 'bmuml'
            copy_checkout(checkout)
            retired = checkout / 'bmuml_desktop/ui/vendor'
            self.assertFalse(any(retired.glob('*')))
            retired.mkdir(exist_ok=True)
            for name in ('mermaid.min.js', 'mermaid-LICENSE', 'README.md'):
                (retired / name).write_text('Obsolete managed asset')
            environment = {'PIP_NO_INDEX': '1', 'PIP_FIND_LINKS': wheels,
                           'PIP_DISABLE_PIP_VERSION_CHECK': '1'}
            with patch.dict(os.environ, environment):
                operation = installer.Installation(checkout, destination=destination, configuration=configuration,
                                                   command_directory=commands)
                operation.apply('install', check=True)
                self.assertFalse(destination.exists())
                self.assertFalse(commands.exists())
                operation.apply('install')
                self.assertTrue(command.is_symlink())
                self.assertEqual(command.readlink(), destination / 'scripts/bmuml')
                self.assertTrue(os.access(command, os.X_OK))
                help_text = subprocess.check_output([command, "--help"], text=True)
                self.assertNotIn("--project", help_text)
                operation.apply('install')
                installed_vendor = destination / 'bmuml_desktop/ui/vendor'
                self.assertTrue((installed_vendor / 'mermaid.min.js').is_file())
                for asset in retired.iterdir():
                    asset.unlink()
                marker = destination / installer.VERSION_MARKER
                original_version = marker.read_text()
                live_config = destination / 'conf/bmforge.json'
                original_configuration = live_config.read_bytes()
                constants = checkout / operation.version_file
                constants.write_text(constants.read_text().replace(
                    f'VERSION: Final[str] = "{original_version.strip()}"', 'VERSION: Final[str] = "9.9.9"'))
                upgrade = installer.Installation(checkout, destination=destination, command_directory=commands)
                renderer = Path('bmuml/bmuml.js')
                source = checkout / renderer
                original = source.read_bytes()
                source.unlink()
                for check in (True, False):
                    with self.assertRaisesRegex(ValueError, 'bmuml[.]js'):
                        upgrade.apply('upgrade', check=check)
                    self.assertEqual(marker.read_text(), original_version)
                    self.assertEqual((destination / renderer).read_bytes(), original)
                    self.assertTrue(installed_vendor.is_dir())
                source.write_bytes(original)

                # Damage after copying must be caught by the installed check.
                def remove_and_damage(names):
                    installer.Installation.remove_files(upgrade, names)
                    (destination / renderer).write_bytes(b'')

                with patch.object(upgrade, 'remove_files', side_effect=remove_and_damage):
                    with self.assertRaises(subprocess.CalledProcessError):
                        upgrade.apply('upgrade')
                self.assertEqual(marker.read_text(), original_version)
                self.assertFalse(installed_vendor.exists())

                changed = json.loads(original_configuration)
                changed['database']['database'] = 'bmforge_missing_for_test'
                live_config.write_text(json.dumps(changed))
                with self.assertRaises(subprocess.CalledProcessError):
                    upgrade.apply('upgrade')
                self.assertEqual(marker.read_text(), original_version)
                live_config.write_bytes(original_configuration)
                upgrade.apply('upgrade')
                self.assertEqual(marker.read_text().strip(), '9.9.9')
                self.assertFalse(installed_vendor.exists())
                files = json.loads((destination / installer.MANIFEST).read_text())['files']
                self.assertFalse(any('mermaid' in f for f in files))
                self.assertEqual(live_config.read_bytes(), original_configuration)

                hidden = checkout.with_name('checkout-unavailable')
                checkout.rename(hidden)
                command_environment = installer.Installation.python_environment()
                command_environment['PATH'] = str(commands) + os.pathsep + command_environment['PATH']
                result = subprocess.run(
                    ['bmuml', '--config', str(live_config), '--check'],
                    check=True, capture_output=True, text=True, cwd=root,
                    env=command_environment)
                self.assertIn(f'loaded {len(original_model.use_cases)} use case', result.stdout)
                # Inspect the deployed interpreter with the source checkout unavailable.
                venv = destination / '.venv'
                probe = subprocess.run(
                    [str(venv / 'bin/python'), '-B', '-c',
                     'import bmuml; print(bmuml.__version__, bmuml.STYLESHEET, *bmuml.SCRIPTS, sep="\\n")'],
                    check=True, capture_output=True, text=True, cwd=destination, env=command_environment)
                version, style, engine, library = probe.stdout.splitlines()
                self.assertEqual(version, '9.9.9')
                for asset in (style, engine, library):
                    self.assertTrue(Path(asset).resolve(strict=True).is_relative_to(destination / "bmuml"))
                upgrade.apply('uninstall')
                upgrade.apply('uninstall')
                self.assertFalse((destination / '.venv').exists())
                self.assertFalse(marker.exists())
                self.assertFalse(os.path.lexists(command))
                self.assertFalse(live_config.exists())
                self.assertEqual(configuration.read_bytes(), original_configuration)

                self.assertEqual(snapshot(), original_model)


if __name__ == '__main__':
    unittest.main()
