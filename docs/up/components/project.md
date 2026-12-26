# UC-PROJECT · Explore the BMForge model

[Project scenarios](../README.md) · [bmforge-project](../../../.agents/skills/bmforge-project/SKILL.md) `0.1.0` · [Pin](../../../.agents/bmforge/lock.json)

An architect inspects a projected scenario without changing the model.
[UC-001](../UC-001.md) defines collaboration selection, view replacement
and closure. [UC-002](../UC-002.md) defines model navigation across views.
The host resolves details and trace targets. The [library](../../../bmuml/bmuml.js)
validates and draws the view. The [example host](../../../demo/demo.js)
shows how to resolve a selection and list every occurrence of one record.

In [UC-003](../UC-003.md), BMUml also supplies the desktop host. The
[architecture](../architecture.md) shows how that host uses the same
renderer and keeps the project snapshot outside the library.

For changes, compare the affected examples with the [acceptance cases](testing.md),
update the [changelog](../../../CHANGELOG.md) and follow the
[release review](checkpoint.md) before publishing.
