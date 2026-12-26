# UC-VISUALIZATION · Follow messages on one link

[UC-001](../UC-001.md) · [Visualization 0.1.0](../../../.agents/skills/bmforge-visualization/references/specification.md) · [Lock](../../../.agents/bmforge/lock.json)

## Use case

An architect follows one flow in BMForge. On the [specimen](../review/BMUml-notation.pdf),
the Review boundary asks Evidence Lookup for a result. The response traverses
the same link in reverse. Selecting one message must identify that message.

## Analysis

BMForge supplies the participants, links, messages, notes and stable IDs.
BMUml presents them in a browser or Qt WebEngine. Every supplied link exists
independently of its traffic. Removing both M2 and M4 must leave L2 visible.
A note or a message must never add another object link.

## Design

Use the relationship graph capability alone. The approved engine is
[Cytoscape.js 3.34.3][engine] with its [license][license]. The project pin
contains the frozen CMDB reference. The [demo](../../../demo/index.html) uses the
[shipped engine](../../../bmuml/vendor/cytoscape-3.34.3.min.js) and
[license](../../../bmuml/vendor/cytoscape-LICENSE) alongside the
[renderer](../../../bmuml/bmuml.js) and [stylesheet](../../../bmuml/bmuml.css).
It requires no listener, CDN or BMForge checkout.
Do not import the other example applications or their dependencies.

Use one engine node per participant and one solid edge per link. BMUml
calculates deterministic positions after measuring captions and messages.
The SVG overlay shares the graph viewport and gives each message
a separate hit region. A click on bare L2 must remain distinguishable from
a click on M4. Use original fixed symbol artwork, plain text nodes for all
input strings and an instance-local index for caller IDs.

## Views of a shared model

[UC-002](../UC-002.md) uses the same engine and camera. Structural diagrams
and activity flows have measured symbols with Cytoscape edges and arrowheads.
The renderer groups related nodes into layers and reserves space for edge
labels. The system frame encloses use cases and internal relationships.
Classes have separately selectable attribute and operation rows.
For an [association class](../design.md#association-classes), the layout
places the box beside a clear segment of the clipped association path.
The dashed SVG attachment shares the camera transform with the box and
path. Hits on all three resolve to one item and highlight the whole symbol.

In a sequence view the engine positions the lifeline heads. SVG draws the
lifelines and messages in time order, including replies and self-calls.
Every selectable symbol, connector and annotation has a keyboard option
and can carry a host model ID. See the [input formats](../../../pages/guide.md#diagram-descriptions).

## Interactive presentation

All eight views share the [Bear & Moose palette](graphics.md). The
[stylesheet](../../../bmuml/bmuml.css) defines the colours on each viewer.
The [renderer](../../../bmuml/bmuml.js) reads them for Cytoscape lines,
arrowheads and embedded icons. SVG uses the same colours for UML shapes
and annotations. Neither layer needs a remote font or a runtime skill.

Orange outlines identify symbols on the midnight canvas. White arrows
show direction. Selection adds weight and amber emphasis, while a dashed
outline shows the pending keyboard choice. Selecting a class member fills
its row and keeps the owner's name visible. The canvas measures bold
headings and regular annotations in the same local font stack used by SVG.
Collaboration captions keep their underline and regular weight so that
long instance names leave room for adjacent messages.

## Acceptance

The pin and license can be verified independently of the renderer.
Compare the following SHA-256 values with the frozen files before packaging.
Keep the same checks on the delivered copies.

| Artifact | Expected SHA-256 |
| --- | --- |
| [Engine][engine] | `5f3b5b529546d5af1fc5628590af033b74511a5b6f789f5f4682845863228b91` |
| [License][license] | `eb319c6e6f233607f71e8e2f450391751883cfc0eeb3ca7ef574c13d1d9c2203` |

See [AC-25](testing.md#interactive-presentation) for appearance and
[the test model](testing.md) for separate browser and Qt checks.

[engine]: ../../../.agents/skills/bmforge-visualization/references/source/cmdb/cmdb/server/static/vendor/cytoscape-3.34.3.min.js
[license]: ../../../.agents/skills/bmforge-visualization/references/source/cmdb/cmdb/server/static/vendor/cytoscape-LICENSE
