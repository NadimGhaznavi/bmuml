# UC-CREDENTIALS · Deliver the library without credentials

[Project scenarios](../README.md) · [bmforge-credentials](../../../.agents/skills/bmforge-credentials/references/specification.md) `0.3.0` · [Pin](../../../.agents/bmforge/lock.json)

The [offline scenario](../UC-001.md) uses no accounts or services.
The [manifest](../../../credentials.json) declares an empty credential map.
The [credential entry point](../../../scripts/credentials.sh) and
[helper](../../../scripts/credentials.py) remain available to the installer.
No secret belongs in a diagram or a distribution.

The repository owner manages `PYPI_API_TOKEN` as a GitHub Actions secret
for [release publication](installation.md#release-publication). Only the
PyPI upload step in the [workflow](../../../.github/workflows/pypi-publish.yml)
uses it. The build job, application, native installer and pip consumers
require no publishing credential. The owner rotates or revokes this token
through PyPI and updates the GitHub secret separately.

The [checkpoint](checkpoint.md) checks the declaration. The
[lifecycle tests](../../../tests/test_installation.py) verify decommission
confirmation using disposable files.

## Desktop reader

[UC-003](../UC-003.md) reads an externally managed account from its
[settings](../../../conf/bmforge.example.json) and the environment variable
named by `password_env`. The [database interface](db-server.md) needs SELECT
access only. The password stays outside the connection file, page data and
wheel. The desktop uninstaller removes its owned settings and leaves the
external account to its owner. See [DESK-02 and DESK-05](testing.md#desktop-browser).
