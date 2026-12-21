# UC-GRAPHICS · Review a system diagram

[Project scenarios](../README.md) · [bmforge-graphics](../../../.agents/skills/bmforge-graphics/references/specification.md) `0.1.0` · [Pin](../../../.agents/bmforge/lock.json)

BMUml includes the graphics skill for offline documentation work. The
review below is proposed for future artwork. [Visualization](visualization.md)
covers the interactive diagrams in the browser.

## Use case

A reviewer follows the relationships in an illustration and checks them against the source. An uncertain relationship stays out of the approved view.

[Analysis](#analysis) · [Design](#design) · [Artifacts](#artifacts) · [Acceptance](#acceptance)

## Analysis

The author selects the question and boundary. The reviewer checks direction, names and ownership against the design or observed system.

## Design

Keep the editable drawing in the project and compose the finished SVG with the agreed Bear & Moose assets and project logo.

**Pinned references only** — [`compose.py`](../../../.agents/skills/bmforge-graphics/scripts/compose.py) · [`sequence.svg`](../../../.agents/skills/bmforge-graphics/assets/bear-and-moose/templates/sequence.svg)

## Acceptance

Trace each arrow back to evidence and inspect the rendered result for legibility, clipping and unintended external references.

Run `python3 .agents/bmforge/manage.py verify --project .` to check the
installed files against the lock. Artwork review remains open until a
project diagram is created.

## Artifacts

The [skill](../../../.agents/skills/bmforge-graphics/SKILL.md) includes
[editable SVG templates](../../../.agents/skills/bmforge-graphics/assets/bear-and-moose/templates/)
and [diagram conventions](../../../.agents/skills/bmforge-graphics/references/diagram-conventions.md).
