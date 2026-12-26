# BMUml design model

[Project](README.md) · [Analysis](analysis.md) · [Architecture](architecture.md) · [Review findings](#implementation-review) · [Evidence](components/testing.md#design-model)

The viewer owns a diagram. The host owns the record it describes. The
desktop reads a project once and then acts as a host. This division lets
an architect inspect an exchange without a model service and lets each
host decide which records it can reveal.

These views follow *The Unified Software Development Process*, chapter 9,
particularly §§9.3 and 9.5. The [review](#implementation-review) connects
the original findings at `5fd3dfe` to the changes since `5e0d90a`.

## Subsystems and interfaces

| Subsystem | What crosses its boundary | Owner and lifetime |
| --- | --- | --- |
| [Diagram library](#diagram-lifetime) | A host supplies a description to `references` or `render`. A mounted diagram returns selections and diagnostics. | Each handle owns its validated data, drawing, camera and subscriptions until destruction. Indexing alone creates no handle. |
| [Example hosts](#record-navigation) | The demo and gallery map a record to a particular view and occurrence. | Each host owns its projections, record details and index for the page lifetime. Neither needs a database. |
| [Desktop browser](#project-opening) | A project read supplies a snapshot. The page exposes only its use-case overview to the library. | Startup owns the connection. The page owns a copy of the snapshot for that window. |
| [Desktop installation](#desktop-delivery) | The installer copies the desktop and library, then invokes the installed command. | Each destination owns its files, command, settings and last successful version. The external model remains outside that ownership. |

The [component view](architecture.md#artifacts) shows the browser API.
The [library](architecture.md#deployment) and [desktop](UC-003.md#deployment)
deployment views locate the executing parts. The same `design/…` key
identifies a participant across design views. JavaScript boxes describe
objects and functions, including private state held in closures.

## Diagram lifetime

[UC-001](UC-001.md#design) · [Diagram exploration](analysis.md#diagram-exploration) · [Handle contract](../../pages/guide.md#diagram-handle)

| Analysis classes | Design responsibility in [bmuml.js](../../bmuml/bmuml.js) |
| --- | --- |
| Diagram surface, Selection | `render` binds the graph, annotations and keyboard list. Hit testing, keyboard activation and programmatic choice reach `select`. `highlight` shows context and `notify` sends each subscriber a detached value. |
| Active view, Occurrence | `read` copies supported fields into a per-view item map. Each key identifies one item, including a message on a shared link. `layout` derives a scene with independent geometry. |
| View exchange, View change, Proposed view | `render` and `update` validate and plan a description before adopting it. `readProjection` and `readFragments` enforce the rules of the selected notation. A validation or layout refusal leaves the existing handle intact. |

<details>
<summary>Design classes · Private state of one mounted diagram</summary>

```json bmuml
{
  "type": "design-class",
  "title": "One handle owns the model and drawing",
  "classes": [
    {"id": "handle", "modelId": "design/handle", "name": "Diagram handle", "attributes": [{"id": "selected", "label": "selected: local ID or null"},{"id": "keys", "label": "keys: Navigation"}], "operations": [{"id": "select", "label": "select(id)"},{"id": "update", "label": "update(view)"},{"id": "destroy", "label": "destroy()"}]},
    {"id": "navigation", "modelId": "design/navigation", "name": "Navigation", "attributes": [{"id": "cursor", "label": "cursor: option index"}], "operations": [{"id": "move", "label": "move(delta)"},{"id": "focus", "label": "focus(id)"}]},
    {"id": "model", "modelId": "design/model", "name": "Validated model", "attributes": [{"id": "items", "label": "items: ID to occurrence"}]},
    {"id": "scene", "modelId": "design/scene", "name": "Layout scene", "attributes": [{"id": "bounds", "label": "extent: bounds"}]},
    {"id": "graph", "modelId": "design/graph", "name": "Cytoscape instance", "operations": [{"id": "viewport", "label": "viewport(options)"}]}
  ],
  "relationships": [
    {"id": "ownskeys", "type": "composition", "source": "handle", "target": "navigation", "targetMultiplicity": "1"},
    {"id": "ownsmodel", "type": "composition", "source": "handle", "target": "model", "targetMultiplicity": "1"},
    {"id": "ownsscene", "type": "composition", "source": "handle", "target": "scene", "targetMultiplicity": "1"},
    {"id": "ownsgraph", "type": "composition", "source": "handle", "target": "graph", "targetMultiplicity": "1"}
  ]
}
```

</details>

**Inspect.** In the [M4 interaction](UC-001.md#uc-001b--inspect-an-element),
the annotation identifies M4 before the graph is consulted for L2.
The item names its link and direction. Selecting the same ID twice is
silent. A missing host record has no effect on the chosen message.

**Replace or close.** The [replacement sequence](UC-001.md#uc-001c--replace-or-close-the-view)
covers reading and planning. After acceptance, `update` compares local ID,
kind and model key. If identity changed, it clears selection and notifies
once after drawing. On destruction the handle stops observing size,
detaches its listeners and removes its graph and root. A second
`destroy` is harmless. The container can receive another handle.

### Keyboard focus on resize

Selection and keyboard focus can point to different items. The sequence
shows a redraw with M2 selected and M3 focused. The handle keeps its
`navigation` object until the model changes. A successful replacement
restarts navigation at the retained selection or the first option.

<details>
<summary>Sequence · Redrawing while the next message has focus</summary>

```json bmuml
{
  "type": "sequence",
  "title": "Redrawing while the next message has focus",
  "lifelines": [
    {"id": "keyboard", "modelId": "design/keyboard", "name": "Keyboard"},
    {"id": "handle", "modelId": "design/handle", "name": "Diagram handle"},
    {"id": "observer", "modelId": "design/observer", "name": "Resize observer"},
    {"id": "options", "modelId": "design/options", "name": "Option list"}
  ],
  "messages": [
    {"id": "move", "from": "keyboard", "to": "handle", "label": "Arrow Down from M2"},
    {"id": "focus", "from": "handle", "to": "options", "label": "Focus M3 without selecting it"},
    {"id": "resize", "from": "observer", "to": "handle", "label": "Recompute layout at new width", "kind": "signal"},
    {"id": "redraw", "from": "handle", "to": "options", "label": "Rebuild options and reveal M3"},
    {"id": "activate", "from": "keyboard", "to": "handle", "label": "Enter"},
    {"id": "notify", "from": "handle", "to": "handle", "label": "Select M3 and notify once"}
  ]
}
```

</details>

The resize observer ignores zero dimensions. It retries layout for a
changed positive size and reuses the previous scene on a routing conflict.
In either case [keyboard focus](#focus-after-resize) survives the redraw.

## Record navigation

[UC-002](UC-002.md#design) · [Record navigation analysis](analysis.md#record-navigation) · [Reference contract](../../pages/guide.md#model-navigation)

| Analysis classes | Design responsibility |
| --- | --- |
| Record panel, Navigation | The [demo](../../demo/demo.js) uses `inspect`, `showRecord` and `show`. The [gallery](../../pages/gallery.js) uses `inspect` and `show`. Both turn a destination into a view and a local ID. |
| Occurrence index | Each entry retains the detached references from `bmuml.references`. The [host class diagram](UC-002.md#identity-and-ownership) shows the list and the handle separately. Only the host knows the available records. |

**Find and follow.** In the comparison example, `findModel("AC-Result")`
returns `e` and `prior`. A record-only selection returns false. The
architect's explicit choice of `prior` lets the host call `select("prior")`.
With no record match the diagram stays usable. With no occurrence the
demo can show details alone.

**Change views.** The demo calls `update` before assigning `current`.
The gallery prepares a hidden canvas at the destination's width and
position, including a new row of variant buttons when needed. This
keeps pointer coordinates aligned. A valid reference list alone cannot
guarantee that the destination will fit.

<details>
<summary>Sequence · Changing to a different gallery entry</summary>

```json bmuml
{
  "type": "sequence",
  "title": "Changing to a different gallery entry",
  "lifelines": [
    {"id": "gallery", "modelId": "design/gallery", "name": "Gallery"},
    {"id": "handle", "modelId": "design/handle", "name": "Previous handle"},
    {"id": "next", "modelId": "design/handle", "name": "New handle"},
    {"id": "library", "modelId": "design/library", "name": "BMUml API"}
  ],
  "messages": [
    {"id": "index", "from": "gallery", "to": "library", "label": "references(candidate) during indexing"},
    {"id": "refs", "from": "library", "to": "gallery", "label": "Return mapped occurrences", "kind": "reply"},
    {"id": "stage", "from": "gallery", "to": "gallery", "label": "Stage controls and canvas"},
    {"id": "mount", "from": "gallery", "to": "library", "label": "render(canvas, candidate)"},
    {"id": "created", "from": "library", "to": "gallery", "label": "Return new handle", "kind": "reply"},
    {"id": "switch", "from": "gallery", "to": "gallery", "label": "Activate controls and view"},
    {"id": "remove", "from": "gallery", "to": "handle", "label": "Destroy previous diagram"},
    {"id": "select", "from": "gallery", "to": "next", "label": "Select destination in new view"},
    {"id": "reject", "from": "library", "to": "gallery", "label": "Return layout diagnostic", "kind": "reply"},
    {"id": "keep", "from": "gallery", "to": "gallery", "label": "Discard candidate and report error"}
  ],
  "fragments": [
    {"operator": "alt", "operands": [{"guard": "Layout succeeds", "messageIds": ["created", "switch", "remove", "select"]},{"guard": "Layout fails", "messageIds": ["reject", "keep"]}]}
  ]
}
```

</details>

The [UC-002 interaction](UC-002.md#design) states the expected outcome
for a refused replacement. The [gallery finding](#gallery-replacement)
explains how the host preserves it.

## Association classes

**Design for [issue #2](https://github.com/NadimGhaznavi/bmuml/issues/2).**
[UC-002.A](UC-002.md#uc-002a--follow-an-association-class) requires the
path and box of *Holding* to select one [association class occurrence](analysis.md#association-class-identity).
[bmuml.js](../../bmuml/bmuml.js) gives the occurrence one entry in the
validated model. The layout scene describes all its visible parts.

### Association class input

The [scenario preview](components/testing.md#scenario-diagrams) reads
[inventory analysis](examples/holding-analysis.json) and
[inventory design](examples/holding-design.json) directly. The
[guide](../../pages/guide.md#association-classes) shows how to author a view.

Place one item with `type: "association-class"` in `classes`. The item
has the same local ID, optional record key and member rules as a class.
It also names the ends of its own binary association. A separate edge
and a class referring to that edge would introduce two independently
selectable IDs and require rules to reconcile their names and records.
The explicit type also lets an older reader reject the description
instead of silently drawing an unrelated class.

| Input | Contract for both class views |
| --- | --- |
| `id`, `modelId`, `name` | Require a unique local ID and one nonempty name. The optional record key can recur across depictions. |
| `stereotype`, `attributes`, `operations` | Apply the existing [class rules](../../pages/guide.md#diagram-descriptions), including the required analysis stereotype. Register members under their own IDs with the class ID as `owner`. |
| `source`, `target` | Require two distinct class IDs in this view. Either can be declared later. An association class cannot be one of its own ends. Its box can participate in other relationships as a class. |
| `sourceMultiplicity`, `targetMultiplicity` | Retain each optional string at its own end. The inventory example uses `0..*` twice. The viewer does not enforce uniqueness of inventory data. |
| `namePlacement` | Default to `box`. Allow `path` and `both` using the same name. Keep the stereotype and member compartments in the box. A separate `label` on the item would introduce a second name, so reject it. |

Keep `relationships` for other relationships, including parallel
associations with their own identities. Neither the solid path of
*Holding* nor its dashed attachment requires a second input entry.
Omitted class types and the existing explicit `class` type retain their
current meaning. This iteration covers the binary example in the issue.

### One occurrence in the viewer

| Analysis responsibility | Design participant and operation |
| --- | --- |
| Proposed view, View change | `readProjection` collects the classes and members, then resolves the ends. `update` requires a complete layout before replacing the [active view](#diagram-lifetime). |
| Association class occurrence | The validated model holds one item. The layout scene refers to it from the class box, the routed association and the attachment. |
| Diagram surface, Selection | `annotateProjection` groups the marks by occurrence. The handle resolves a hit or keyboard choice to a local ID. `select` owns change notification. |
| Occurrence index, Navigation, Record panel | The [host](#record-navigation) indexes `references` for each view, resolves a project record and offers the matching occurrences. The handle's private keyboard cursor only moves within the current view. |

<details>
<summary>Design classes · One selectable item with several visible parts</summary>

```json bmuml
{
  "type": "design-class",
  "title": "One selectable item with several visible parts",
  "classes": [
    {"id": "handle", "modelId": "design/handle", "name": "Diagram handle", "operations": [{"id": "pick", "label": "select(id)"}, {"id": "update", "label": "update(view)"}]},
    {"id": "model", "modelId": "design/model", "name": "Validated model", "attributes": [{"id": "items", "label": "items by local ID"}]},
    {"id": "scene", "modelId": "design/scene", "name": "Layout scene", "operations": [{"id": "hit", "label": "hit(point)"}]},
    {"id": "item", "modelId": "design/association-item", "name": "Association class item", "attributes": [{"id": "identity", "label": "id and optional modelId"}, {"id": "ends", "label": "source and target"}, {"id": "fields", "label": "name and members"}]},
    {"id": "symbol", "modelId": "design/association-symbol", "name": "Association class symbol", "attributes": [{"id": "box", "label": "class box"}, {"id": "path", "label": "visible path"}, {"id": "join", "label": "dashed attachment"}]}
  ],
  "relationships": [
    {"id": "valid", "type": "composition", "source": "handle", "target": "model", "targetMultiplicity": "1"},
    {"id": "drawn", "type": "composition", "source": "handle", "target": "scene", "targetMultiplicity": "1"},
    {"id": "registered", "type": "composition", "source": "model", "target": "item", "targetMultiplicity": "0..*"},
    {"id": "placed", "type": "composition", "source": "scene", "target": "symbol", "targetMultiplicity": "0..*"},
    {"id": "represents", "type": "association", "source": "symbol", "target": "item", "targetMultiplicity": "1", "label": "depicts"}
  ]
}
```

</details>

The item lives for the accepted description. The symbol lasts for one
layout. The boxes describe private responsibilities within the existing
library. No additional public handle methods or dependencies are required.

### Selecting the whole or a member

In [steps 1–2](analysis.md#selecting-holding), the visible parts share
the item ID `aHolding`. A member row takes precedence over the enclosing
box. A hit on the name, remaining box area, path, end captions or dashed
line resolves to the owner. Treating the dashed line as another way to
reach the owner is a proposed pointer convention. It has no ID of its own.

<details>
<summary>Sequence · Select the path, then the box or a member</summary>

```json bmuml
{
  "type": "sequence",
  "title": "Select the path, then the box or a member",
  "lifelines": [
    {"id": "actor", "name": "Architect"},
    {"id": "handle", "modelId": "design/handle", "name": "Diagram handle"},
    {"id": "scene", "modelId": "design/scene", "name": "Layout scene"},
    {"id": "host", "modelId": "design/host", "name": "Host"}
  ],
  "messages": [
    {"id": "tap", "from": "actor", "to": "handle", "label": "Choose association path"},
    {"id": "hit", "from": "handle", "to": "scene", "label": "hit(point)"},
    {"id": "owner", "from": "scene", "to": "handle", "label": "aHolding", "kind": "reply"},
    {"id": "report", "from": "handle", "to": "host", "label": "Report aHolding once", "kind": "signal"},
    {"id": "again", "from": "actor", "to": "handle", "label": "Choose class title"},
    {"id": "same", "from": "handle", "to": "handle", "label": "Keep aHolding without an event"},
    {"id": "row", "from": "actor", "to": "handle", "label": "Choose quantity"},
    {"id": "member", "from": "handle", "to": "host", "label": "Report aQty owned by aHolding", "kind": "signal"}
  ],
  "fragments": [
    {"operator": "alt", "operands": [{"guard": "Same occurrence", "messageIds": ["again", "same"]}, {"guard": "Member row", "messageIds": ["row", "member"]}]}
  ]
}
```

</details>

Keep `navigation` and `references` in class input order, each owner
followed by its attributes and operations, then the separate relationships.
The keyboard offers one option per occurrence with the shared name, end
names and multiplicities. Frame the box for focus and highlight the
entire symbol on selection. Members retain individual focus bounds.
Use the same `select` path for pointer, Enter, Space and host calls.

In the analysis example the two mapped entries are `aHolding` and
`aQty`. In design they are `dHolding` and `dQty`. The unmapped
`dAdjust` operation is selectable locally. The host receives a detached
item with type `association-class` for the whole, or the existing
member type and `owner` for a row. Changing only the name placement
keeps the selected identity. Reusing the ID for an ordinary class
changes the type and clears the old choice once.

### Opening the design occurrence

In [steps 2–4](analysis.md#following-holding), the host looks up
`inventory/Holding`. Without a record or destination, stay in the
current view. For multiple matches offer the actual occurrences and
wait for a choice. `selectModel` still refuses ambiguous matches.
Only a successful change permits selecting the requested destination.

<details>
<summary>Sequence · Validate the destination before changing selection</summary>

```json bmuml
{
  "type": "sequence",
  "title": "Validate the destination before changing selection",
  "lifelines": [
    {"id": "actor", "name": "Architect"},
    {"id": "host", "modelId": "design/host", "name": "Host"},
    {"id": "handle", "modelId": "design/handle", "name": "Diagram handle"},
    {"id": "reader", "modelId": "design/reader-projection", "name": "Projection reader"},
    {"id": "layout", "modelId": "design/layout", "name": "Graph layout"}
  ],
  "messages": [
    {"id": "choose", "from": "actor", "to": "host", "label": "Choose design occurrence"},
    {"id": "change", "from": "host", "to": "handle", "label": "update(design)"},
    {"id": "read", "from": "handle", "to": "reader", "label": "Resolve classes and ends"},
    {"id": "bad", "from": "reader", "to": "handle", "label": "Missing target", "kind": "reply"},
    {"id": "reject", "from": "handle", "to": "host", "label": "Report MISSING_ENDPOINT", "kind": "reply"},
    {"id": "valid", "from": "reader", "to": "handle", "label": "Return validated model", "kind": "reply"},
    {"id": "plan", "from": "handle", "to": "layout", "label": "Plan complete symbol"},
    {"id": "blocked", "from": "layout", "to": "handle", "label": "No clear attachment", "kind": "reply"},
    {"id": "refuse", "from": "handle", "to": "host", "label": "Report NO_SPACE", "kind": "reply"},
    {"id": "ready", "from": "reader", "to": "handle", "label": "Return validated model", "kind": "reply"},
    {"id": "place", "from": "handle", "to": "layout", "label": "Plan complete symbol"},
    {"id": "scene", "from": "layout", "to": "handle", "label": "Return complete scene", "kind": "reply"},
    {"id": "adopt", "from": "handle", "to": "handle", "label": "Adopt and reconcile selection"},
    {"id": "accepted", "from": "handle", "to": "host", "label": "View accepted", "kind": "reply"},
    {"id": "select", "from": "host", "to": "handle", "label": "select(dHolding)"}
  ],
  "fragments": [
    {"operator": "alt", "operands": [{"guard": "Invalid end", "messageIds": ["bad", "reject"]}, {"guard": "Layout refused", "messageIds": ["valid", "plan", "blocked", "refuse"]}, {"guard": "Usable destination", "messageIds": ["ready", "place", "scene", "adopt", "accepted", "select"]}]}
  ]
}
```

</details>

Acceptance here means that `update` returned normally. The example
changes local IDs, so reconciliation clears `aHolding` once before
the host selects `dHolding`. The host retains the requested destination
through that notification. Either refusal preserves the previous diagram,
focus, camera, selection and lookup without sending a selection event.
An invalid end normally fails during indexing. The diagram also covers
a description that changed after indexing. A host that remounts uses
the same [staged switch](#gallery-replacement).

### Validation and layout

**Read the whole description first.** In `readProjection`, dispatch each
class entry by its declared type. Reserve the owner's ID with `add`
before reading members. Once all classes are known, resolve association
ends against the class set. This permits the forward references in
the design example. A distinct relationship can target the *Holding*
box by its class ID. A member or ordinary relationship ID cannot serve
as a class endpoint.

Expose the same validated item to the class and routing passes. Include
the association in the graph's links exactly once, preserving the
ordinary relationships' relative order. Keep one entry in `model.items`.
Run these checks for `references`, `render` and `update`. Indexing
requires no geometry.

| Change to [the design input](examples/holding-design.json) | Diagnostic and field |
| --- | --- |
| Replace `target` with `missing` or `dQty` | `MISSING_ENDPOINT` at `classes[0].target` |
| Set `source` to `dHolding` | `INVALID_RELATION` at `classes[0].source` |
| Set both ends to `holder` | `SELF_LINK` at `classes[0]` under the existing distinct-end restriction |
| Give the attribute its owner's ID | `DUPLICATE_ID` at `classes[0].attributes[0].id` |
| Supply a second name as `label` or an unknown placement | `INVALID_DATA` at `classes[0].label` or `classes[0].namePlacement` |
| No clear route for the complete symbol | `NO_SPACE` at `classes[0]` during layout, identifying the owner and ends |

**Plan the whole symbol together.** Lay out ordinary classes first.
Route each association class as soon as both ends have positions.
If the remaining boxes depend on one another in a cycle, layout reports
`NO_SPACE` on the first unresolved class. Route ordinary relationships
after the boxes are in place. In `routeRelation`, the label anchor can
lie off the stroke, so `placeAttachment` uses the visible path directly.

1. Reuse class measurement for the box, stereotype and member rows.
   Allocate space beside the association for its box. Keep the box as
   a graph node so other relationships can reach it. Route the solid
   line between the two endpoint classes, leaving both multiplicities
   and any path name clear.
2. Retain the ordered visible points after clipping the route to the
   endpoint shapes. On each usable segment, try an interior point near
   the midpoint, clear of bends and end markings. Clip the other end
   of the attachment to the class rectangle. Check the entire dashed
   segment against boxes, captions and unrelated paths.
3. Score only candidates with a clear attachment. Prefer a short
   attachment and use segment order to break ties. Try the opposite
   side or an alternate route before refusing. Reserve the chosen box,
   captions and attachment for later routes and include them in Fit.
4. Give the Cytoscape node and solid edge distinct private keys. Draw
   the unadorned dashed segment in the existing SVG layer, in the same
   model coordinates. Keep all SVG groups per item in `annotateProjection`
   so drawing the class cannot overwrite the path's highlight. Use
   point-to-segment distance for hit testing, including diagonal segments,
   with the existing zoom-adjusted tolerance.

Pan and zoom transform the whole drawing. A positive resize replans
the path and attachment together. If replanning fails, refit the last
complete scene. Keep the [pending keyboard choice](#keyboard-focus-on-resize)
and selected ID, with no selection event. The principal layout risk
is a readable attachment among parallel paths at narrow widths.
[UP-09 and AC-22](components/testing.md#holding-design) cover the design
review and browser checks for this behavior.

## Project opening

[UC-003](UC-003.md#application-design-and-implementation) · [Project browsing](analysis.md#project-browsing) · [Database contract](components/db-server.md)

| Analysis classes | Design responsibility |
| --- | --- |
| Project opening, Model access | [main](../../bmuml_desktop/__main__.py) resolves settings through [Configuration](../../bmuml_desktop/interface/Configuration.py) and owns the [DbMgr](../../bmuml_desktop/interface/DbMgr.py) context. [UseCaseDb.load](../../bmuml_desktop/interface/UseCaseDb.py) owns the queries and one read-only transaction. |
| Project snapshot, Use case | [UseCaseView](../../bmuml_desktop/entity/UseCaseView.py) holds a tuple of frozen [UseCase](../../bmuml_desktop/entity/UseCase.py) values with ordered steps. The [snapshot class diagram](UC-003.md#snapshot-lifetime) shows their lifetime beyond the connection. |
| Case browser, Case lookup | [UseCasePage.render](../../bmuml_desktop/interface/UseCasePage.py) embeds inert data in HTML. [BrowserWindow](../../bmuml_desktop/interface/BrowserWindow.py) supplies the local base URL. The [page controller](../../bmuml_desktop/ui/app.js) owns the case map and `selectUseCase`. |

<details>
<summary>Sequence · Reading a snapshot before opening Qt</summary>

```json bmuml
{
  "type": "sequence",
  "title": "Reading a snapshot before opening Qt",
  "lifelines": [
    {"id": "main", "modelId": "design/main", "name": "Desktop main"},
    {"id": "reader", "modelId": "design/reader", "name": "UseCaseDb"},
    {"id": "db", "modelId": "design/db", "name": "DbMgr"},
    {"id": "page", "modelId": "design/page", "name": "UseCasePage"},
    {"id": "window", "modelId": "design/window", "name": "BrowserWindow"}
  ],
  "messages": [
    {"id": "open", "from": "main", "to": "db", "label": "Open configured connection"},
    {"id": "load", "from": "main", "to": "reader", "label": "load(project ID)"},
    {"id": "begin", "from": "reader", "to": "db", "label": "Begin read-only transaction"},
    {"id": "rows", "from": "reader", "to": "db", "label": "Read project, cases and ordered steps"},
    {"id": "finish", "from": "reader", "to": "db", "label": "Commit read"},
    {"id": "snapshot", "from": "reader", "to": "main", "label": "Return UseCaseView", "kind": "reply"},
    {"id": "close", "from": "main", "to": "db", "label": "Close connection"},
    {"id": "render", "from": "main", "to": "page", "label": "render(view)"},
    {"id": "html", "from": "page", "to": "main", "label": "Return localized HTML", "kind": "reply"},
    {"id": "exit", "from": "main", "to": "main", "label": "Report count and exit"},
    {"id": "display", "from": "main", "to": "window", "label": "Create window and load HTML"}
  ],
  "fragments": [
    {"operator": "alt", "operands": [{"guard": "Check only", "messageIds": ["exit"]},{"guard": "Interactive launch", "messageIds": ["display"]}]}
  ]
}
```

</details>

This path assumes a successful read. A missing project raises a lookup
error. The transaction rolls back and the connection closes. No window
opens. A project with zero cases reaches the [empty state](UC-003.md#startup-outcomes).

**Look up a case.** The [sidebar interaction](UC-003.md#application-design-and-implementation)
uses `selectModel` to select a different case. Diagram choices join the
same path at the selection callback. Only a use-case selection changes
the details. When overview creation fails, the list still reads from
the snapshot. No click opens another connection.

### Desktop delivery

The [desktop installer](../../scripts/desktop.py) checks the source
inventory during both preview and installation. The preview ends there
after the remaining preflight checks. A real upgrade also runs the
installed launcher's `--check` on the final files.

<details>
<summary>Sequence · Checking a desktop upgrade</summary>

```json bmuml
{
  "type": "sequence",
  "title": "Checking a desktop upgrade",
  "lifelines": [
    {"id": "installer", "modelId": "design/installer", "name": "Desktop installer"},
    {"id": "files", "modelId": "design/files", "name": "Installed files"},
    {"id": "main", "modelId": "design/main", "name": "Desktop main"},
    {"id": "page", "modelId": "design/page", "name": "UseCasePage"}
  ],
  "messages": [
    {"id": "plan", "from": "installer", "to": "installer", "label": "Check incoming browser assets"},
    {"id": "stop", "from": "installer", "to": "installer", "label": "Refuse before changing files"},
    {"id": "copy", "from": "installer", "to": "files", "label": "Copy payload and prepare runtime"},
    {"id": "clean", "from": "installer", "to": "files", "label": "Remove obsolete files"},
    {"id": "run", "from": "installer", "to": "main", "label": "Run installed launcher with --check"},
    {"id": "present", "from": "main", "to": "page", "label": "Read assets and build page"},
    {"id": "ok", "from": "main", "to": "installer", "label": "Report successful check", "kind": "reply"},
    {"id": "mark", "from": "installer", "to": "files", "label": "Record successful version"}
  ],
  "fragments": [
    {"operator": "alt", "operands": [{"guard": "Missing or empty asset", "messageIds": ["stop"]},{"guard": "Valid payload and successful launch check", "messageIds": ["copy", "clean", "run", "present", "ok", "mark"]}]}
  ]
}
```

</details>

If the installed check fails, the previous version marker remains.
The installer records ownership for retry or removal. Files already
copied or removed are not automatically restored.

## Implementation review

The [original observations](components/testing.md#implementation-review-at-5fd3dfe)
led to three changes. The library remains independent of record storage,
each host keeps its own index and the desktop still reads one snapshot.
See the [regression checks](components/testing.md#refactor-verification).

### Desktop assets

**UC-003.** A missing script could drop out of the directory listing.
[Installation.source_files](../../scripts/desktop.py) now requires the
desktop and library browser files and vendor license before copying.
[UseCasePage.render](../../bmuml_desktop/interface/UseCasePage.py) opens
the [packaged stylesheet and scripts](../../bmuml/__init__.py) as well
as the desktop page files. The launcher checks these after obsolete
files are removed. A model that fails to draw can still use the sidebar.

### Gallery replacement

**UC-002.** [Gallery.replace](../../pages/gallery.js) stages the candidate
before retiring the old handle. A layout refusal discards the temporary
elements and reports a diagnostic. The old selection, controls and record
links remain usable. A later successful switch clears the diagnostic.
The [pointer check](components/testing.md#github-pages) covers the change
in canvas position when variant controls disappear.

### Focus after resize

**UC-001.** [The renderer](../../bmuml/bmuml.js) keeps the selected ID
on the handle and the pending keyboard choice in its navigation object.
Redrawing reads both values and reveals the active option when the
diagram has keyboard focus. Only activation changes the selection during
keyboard traversal. No new public operation is needed.
