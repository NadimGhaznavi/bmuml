# UC-CONSTANTS · Keep releases and identifiers consistent

[Project scenarios](../README.md) · [bmforge-constants](../../../.agents/skills/bmforge-constants/references/specification.md) `0.1.0` · [Pin](../../../.agents/bmforge/lock.json)

The host maps a selection back to [UC-001](../UC-001.md) using caller IDs.
The [library](../../../bmuml/bmuml.js) keeps role identifiers separate
from captions and number strings. The [browser checks](../../../tests/browser.js)
change a message number and verify selection follows its ID.

[UC-002](../UC-002.md) separates the caller's local occurrence ID from the
optional model ID. The renderer groups the supported diagram types and
relationship, activity and message kinds independently of displayed titles.

The [release script](../../../scripts/new-release.sh) updates the browser
version, [Python package version](../../../pyproject.toml) and
[BMUml metadata](../../../bmuml/constants/DBMUml.py) together.
The [installer](../../../scripts/install.py) rejects disagreement before copying.
The [distribution check](../../../tests/check_distribution.py) also compares
the release tag with the installed package.

For [UC-003](../UC-003.md), [DDesktop](../../../bmuml_desktop/constants/DDesktop.py)
identifies the BMForge project and local page resources. In
[overviewData](../../../bmuml_desktop/ui/app.js), prefixes distinguish an
actor, case and association even if their source IDs coincide. Only the
case carries a record key. [DESK-03](testing.md#desktop-browser) checks
this with a shared actor and colliding source IDs.
