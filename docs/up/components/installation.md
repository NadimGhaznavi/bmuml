# UC-INSTALLATION · Install and retire the BMUml library

[UC-001](../UC-001.md) · [Installation 0.2.0](../../../.agents/skills/bmforge-installation/references/specification.md) · [Credential policy](credentials.md)

## Use case

An operator needs the same local browser assets on a host without a checkout
at runtime. A failed upgrade must leave the last successful version marker
unchanged. BMUml has one library role and owns no service, database, server,
application state, Python environment or credentials.

## Operations

Run the wrappers from the source checkout. They use Bash and Python 3.10+
for maintenance. Supply `--check` to each command for a read-only preview.
Only an actual system installation or removal requires root.

| Script | Behavior |
| --- | --- |
| [Install](../../../scripts/install.sh) | Verify sources, ownership, version agreement and pinned vendor bytes. Create or refresh the library. |
| [Upgrade](../../../scripts/upgrade.sh) | Require an existing installation. Verify the copied payload before advancing the version marker. |
| [Uninstall](../../../scripts/uninstall.sh) | Remove managed files only. Repeat removal safely. With `--decommission` confirm by typing `bmuml` before removing anything. |

The [installer](../../../scripts/install.py) uses the [CMDB constants](../../../bmuml/constants/DBMUml.py)
and [metadata checker](../../../scripts/check-cmdb.py). Under `/opt/prod/bmuml`
it installs the two library files, local engine, both licenses and readable
version constants. The browser consumes the nested `bmuml/` assets. The
manifest `.installation-manifest.json` tracks ownership. Unrelated files
survive removal with an empty ownership record for safe reinstallation.

File replacements are atomic individually. After a failed copy or verification,
inspect the installed files and retry from a known release. The marker
`.deployment-version` records the last successful operation. An interrupted
multi-file upgrade can leave a mixture of versions.

## Acceptance

[Lifecycle tests](../../../tests/test_installation.py) use temporary
destinations. They check successful install, reinstall, version change,
failed verification and retry, tampering, preview, ownership, repeat
removal and confirmed decommission. The [browser checks](../../../tests/browser.html)
exercise the installed copies separately. See [evaluation](testing.md).
Deployment or inventory discovery on a live host requires separate approval.
