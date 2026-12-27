# UC-INSTALLATION · Publish, install and retire the BMUml library

[UC-001](../UC-001.md) · [Installation 0.6.0](../../../.agents/skills/bmforge-installation/references/specification.md) · [Credential policy](credentials.md)

## Use case

An operator needs the same local browser assets on a host without a checkout
at runtime. A failed upgrade must leave the last successful version marker
unchanged. BMUml has one library role and owns no service, database, server,
application state, Python environment or credentials.

## Python application dependencies

For [UC-002](../UC-002.md), a Python host can install the same browser files
in its own environment. The [package metadata](../../../pyproject.toml)
lists the Python modules and browser resources explicitly. The
[package interface](../../../bmuml/__init__.py) exposes the asset directory,
stylesheet, scripts in load order and library version. See the
[consumer example](../../../pages/guide.md#install-for-a-python-application).

BMForge Python applications pin their approved release in requirements and
check `import bmuml` in their own deployed environment. BMUml supplies
that package. Its native payload has no Python runtime requirements,
so installation creates no virtual environment or dependency on itself.

The wheel also contains the [project model builder](../../../bmuml/pages.py)
and its two browser assets. Run the [build command](../../../pages/guide.md#project-model-browser)
from the project that owns the Markdown. The generated directory can
travel separately from the Python environment. Neither the native
renderer payload nor the desktop application needs the build command.

For independent pip consumers use `python -m pip install bmuml`, `python -m pip install --upgrade bmuml`
and `python -m pip uninstall bmuml` in the consuming environment.
Pip owns those files. It leaves the native installation, its manifest,
version marker and application credentials alone.

## Release publication

The owner requested automatic PyPI publication on releases. The existing
[release script](../../../scripts/new-release.sh) checks and updates
`[project].version` together with the browser and CMDB versions. Keep
the literal version in the project's current format. Use a PyPI-compatible
version such as `X.Y.Z`. Local build metadata is rejected for publication.

After the [release checkpoint](checkpoint.md), [DevLog](dl.md) runs
`scripts/new-release.sh` through `dl publish`. The script pushes the annotated version tag. Creation of a `v*.*.*` tag
triggers the [GitHub Actions workflow](../../../.github/workflows/pypi-publish.yml).
It verifies pins and native tests, builds a source archive, builds the
wheel from that archive, installs it and [checks the distribution](../../../tests/check_distribution.py).
Only the verified files pass to a separate job with access to the
[upload credential](credentials.md). Branch pushes do not publish packages.

The Git push and PyPI upload have separate outcomes. Confirm the workflow
and both files on PyPI for the expected version before updating a consumer.
If upload fails, inspect the run and check which files reached PyPI before
retrying. Retry the failed job for a transient failure with no uploaded
files. Never move or recreate an existing tag. Use a new release for a
corrected distribution. Tags predating the workflow have no automatic upload.

## Native operations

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
