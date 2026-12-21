# UC-CREDENTIALS · Deliver the library without credentials

[Project scenarios](../README.md) · [bmforge-credentials](../../../.agents/skills/bmforge-credentials/references/specification.md) `0.2.0` · [Pin](../../../.agents/bmforge/lock.json)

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
