# UC-LOCALIZATION · Present English controls and caller text

[Project scenarios](../README.md) · [bmforge-localization](../../../.agents/skills/bmforge-localization/references/specification.md) `0.1.0` · [Pin](../../../.agents/bmforge/lock.json)

[UC-001](../UC-001.md) displays labels supplied by the host verbatim.
The browser uses the English catalogue `en` in the
[renderer](../../../bmuml/bmuml.js) for its own prompts, control names
and diagnostic text. Keeping these keys in JavaScript allows local file
loading without a runtime translation request or Python interpreter.

[Browser checks](../../../tests/browser.js) verify diagnostic codes,
English text alternatives and literal markup-like labels. English is the
only supplied language.
