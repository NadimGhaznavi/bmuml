# UC-GRAPHICS · Review a system diagram

[Project scenarios](../README.md) · [bmforge-graphics](../../../.agents/skills/bmforge-graphics/references/specification.md) `0.1.0` · [Pin](../../../.agents/bmforge/lock.json)

The diagram review below covers static illustrations. At the owner's
request the [interactive renderer](visualization.md#interactive-presentation)
also uses the Bear & Moose [palette and typeface](../../../.agents/skills/bmforge-graphics/references/visual-identity.md#palette-and-type).
The fixed landscape and logo frame belong to static artwork. Interactive
diagrams keep the full viewport available for pan, zoom and selection.

## BMUml logo

The [transparent PNG](../../../pages/images/bmuml-logo.png) was made for
the [GitHub Pages site](github-pages.md) with the built-in image generator.
The owner requested a neon badge. The reference
was BMDynIP's `pages/images/bmdynip-logo.png`. The mark shows a bear and
moose above a cyan class diagram, with the BMUml name in orange. Both the
masthead and favicon use this one file. Inspection on the dark background
at 48 and 124 pixels confirmed a visible silhouette and an intact rim.
The masthead also displays the name as text for small sizes.

<details>
<summary>Logo generation prompt</summary>

Adapt the supplied BMDynIP family logo into a matching BMUml neon badge for the Bear & Moose UML diagram library. Keep the round black enamel badge, fine glowing orange double rim, the bear on the left and moose on the right facing each other with antlers above the rim, orange sunset, indigo mountains, black spruce silhouettes, accent lines and tiny maple leaf. Match the original neon sign illustration and typography closely. Replace the globe, circular arrows and all DNS or A-record symbols with a single bright ice-blue neon UML class diagram, centered between their chests. Use one small class box above two others, connected by a right-angle branching line with a hollow triangular arrow pointing up to the parent. Each box has a horizontal header divider and short lines for attributes, no letters. Replace the large orange name with exactly “BMUml” (uppercase B M U followed by lowercase m l), set in thick glowing orange outline lettering. Keep the second line “BEAR & MOOSE” in spaced cyan capitals. Replace the bottom line with “UML DIAGRAMS” in small orange caps. These are the only three lines of text. No other words, no globe or lettering from the original product. Use a tight square crop with a narrow transparent safety margin around the entire silhouette, including the antlers and lower rim. True transparent background outside the badge, opaque dark interior.

</details>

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
