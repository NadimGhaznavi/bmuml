# UC-CONSTANTS · Keep releases and identifiers consistent

[Project scenarios](../README.md) · [bmforge-constants](../../../.agents/skills/bmforge-constants/references/specification.md) `0.1.0` · [Pin](../../../.agents/bmforge/lock.json)

The host maps a selection back to [UC-001](../UC-001.md) using caller IDs.
The [library](../../../bmuml/bmuml.js) keeps role identifiers separate
from captions and number strings. The [browser checks](../../../tests/browser.js)
change a message number and verify selection follows its ID.

The [release script](../../../scripts/new-release.sh) updates the library
version and [BMUml metadata](../../../bmuml/constants/DBMUml.py) together.
The [installer](../../../scripts/install.py) rejects disagreement before copying.
