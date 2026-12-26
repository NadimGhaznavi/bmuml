# UC-UP-DOCS · Trace a message from intent to test

[Project scenarios](../README.md) · [bmforge-up-docs](../../../.agents/skills/bmforge-up-docs/references/specification.md) `0.9.0` · [Pin](../../../.agents/bmforge/lock.json)

Follow [UC-001.B](../UC-001.md#uc-001b--inspect-an-element) from a click
on M4 through the [renderer](../../../bmuml/bmuml.js) to the
[details panel](../../../demo/demo.js). [AC-05 and AC-06](testing.md)
check the selection contract. Use the same route in reverse to identify
which scenarios a change affects.

For [UC-002](../UC-002.md), follow the same message through its model ID
to the sequence view and the analysis operation. [AC-11](testing.md#model-navigation)
checks the shared contract in both directions.

For [UC-003](../UC-003.md), work back from the sidebar's pressed button
through [case lookup](../../../bmuml_desktop/ui/app.js) to the
[read-only snapshot](db-server.md). [DESK-03](testing.md#desktop-browser)
checks that both choices reach the same record. See the
[shared architecture](../architecture.md) for the responsibilities
carried across scenarios.

The original PDFs capture the design review. Maintain current decisions
in the editable scenario and record observations per target in the
[release review](checkpoint.md). Keep links relative for offline use.

Keep one titled view in each `json bmuml` fence. Explain each outcome
outside the fence, group alternatives with `alt` and put only repeated
messages inside a `loop`. The [scenario checks](testing.md#scenario-diagrams)
use the [package asset API](../../../bmuml/__init__.py) from this checkout.
