# BMUml design model

[Project](README.md) · [Analysis](analysis.md) · [Architecture](architecture.md) · [Review findings](#implementation-review) · [Evidence](components/testing.md#design-model)

The viewer owns a diagram. The host owns the record it describes. The
desktop reads a project once and then acts as a host. This division lets
an architect inspect an exchange without a model service and lets each
host decide which records it can reveal.

These views describe the implementation at `5fd3dfe` (library 1.3.0).
They follow *The Unified Software Development Process*, chapter 9,
particularly §§9.3 and 9.5. The [review](#implementation-review) separates
observed behavior from recommended changes.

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
    {"id": "handle", "modelId": "design/handle", "name": "Diagram handle", "attributes": [{"id": "selected", "label": "selected: local ID or null"},{"id": "cursor", "label": "cursor: option index"}], "operations": [{"id": "select", "label": "select(id)"},{"id": "update", "label": "update(view)"},{"id": "destroy", "label": "destroy()"}]},
    {"id": "model", "modelId": "design/model", "name": "Validated model", "attributes": [{"id": "items", "label": "items: ID to occurrence"}]},
    {"id": "scene", "modelId": "design/scene", "name": "Layout scene", "attributes": [{"id": "bounds", "label": "extent: bounds"}]},
    {"id": "graph", "modelId": "design/graph", "name": "Cytoscape instance", "operations": [{"id": "viewport", "label": "viewport(options)"}]}
  ],
  "relationships": [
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
shows a redraw with M2 selected and M3 focused. The focus change back to
M2 is the current behavior under review.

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
    {"id": "redraw", "from": "handle", "to": "options", "label": "Rebuild options and focus selected M2"},
    {"id": "activate", "from": "keyboard", "to": "handle", "label": "Enter"},
    {"id": "repeat", "from": "handle", "to": "handle", "label": "Select M2 again without notification"}
  ]
}
```

</details>

The resize observer ignores zero dimensions. It retries layout for a
changed positive size and reuses the previous scene on a routing conflict.
The [focus finding](#focus-after-resize) concerns a successful layout.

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
The gallery rearranges the variant controls and remounts the canvas at
its final position for correct pointer coordinates. The sequence below
shows the gallery's current order for a different entry. It explains
why accepting a reference list cannot guarantee a successful switch.

<details>
<summary>Sequence · Changing to a different gallery entry</summary>

```json bmuml
{
  "type": "sequence",
  "title": "Changing to a different gallery entry",
  "lifelines": [
    {"id": "gallery", "modelId": "design/gallery", "name": "Gallery"},
    {"id": "handle", "modelId": "design/handle", "name": "Diagram handle"},
    {"id": "library", "modelId": "design/library", "name": "BMUml API"}
  ],
  "messages": [
    {"id": "index", "from": "gallery", "to": "library", "label": "references(candidate) during indexing"},
    {"id": "refs", "from": "library", "to": "gallery", "label": "Return mapped occurrences", "kind": "reply"},
    {"id": "controls", "from": "gallery", "to": "gallery", "label": "Set controls and example data"},
    {"id": "remove", "from": "gallery", "to": "handle", "label": "Destroy previous diagram"},
    {"id": "current", "from": "gallery", "to": "gallery", "label": "Assign current entry"},
    {"id": "mount", "from": "gallery", "to": "library", "label": "render(host, candidate)"},
    {"id": "created", "from": "library", "to": "gallery", "label": "Return new handle", "kind": "reply"},
    {"id": "listen", "from": "gallery", "to": "gallery", "label": "Subscribe and select destination"},
    {"id": "reject", "from": "library", "to": "gallery", "label": "Throw layout diagnostic", "kind": "reply"},
    {"id": "lost", "from": "gallery", "to": "gallery", "label": "Current entry points to failed view"}
  ],
  "fragments": [
    {"operator": "alt", "operands": [{"guard": "Layout succeeds", "messageIds": ["created", "listen"]},{"guard": "Layout fails", "messageIds": ["reject", "lost"]}]}
  ]
}
```

</details>

The [UC-002 interaction](UC-002.md#design) states the expected outcome
for a refused replacement. The [gallery finding](#gallery-replacement)
identifies where the host departs from it.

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

The [desktop installer](../../scripts/desktop.py) uses the installed
launcher's `--check` result before recording a successful version. Its
own `--check` option only previews the installation. The following
sequence shows an actual upgrade that omits a previously owned script.

<details>
<summary>Sequence · An incomplete desktop upgrade can pass its check</summary>

```json bmuml
{
  "type": "sequence",
  "title": "An incomplete desktop upgrade can pass its check",
  "lifelines": [
    {"id": "installer", "modelId": "design/installer", "name": "Desktop installer"},
    {"id": "files", "modelId": "design/files", "name": "Installed files"},
    {"id": "main", "modelId": "design/main", "name": "Desktop main"},
    {"id": "page", "modelId": "design/page", "name": "UseCasePage"}
  ],
  "messages": [
    {"id": "copy", "from": "installer", "to": "files", "label": "Copy files present in the new payload"},
    {"id": "run", "from": "installer", "to": "main", "label": "Run installed launcher with --check"},
    {"id": "present", "from": "main", "to": "page", "label": "Build page from snapshot"},
    {"id": "paths", "from": "page", "to": "main", "label": "Return HTML with script URLs", "kind": "reply"},
    {"id": "ok", "from": "main", "to": "installer", "label": "Exit successfully", "kind": "reply"},
    {"id": "clean", "from": "installer", "to": "files", "label": "Remove obsolete files including bmuml.js"},
    {"id": "mark", "from": "installer", "to": "files", "label": "Write successful version marker"}
  ]
}
```

</details>

The marker records installation success. A working model read alone
cannot establish that the [browser assets](../../bmuml/__init__.py) in
the final payload exist. See the [desktop finding](#desktop-assets).

## Implementation review

The current subsystem split serves the three use cases. Keep the
library independent of record storage, the index in each host and the
single startup read in the desktop. The two hosts have different
presentation needs. A common controller or a class for each analysis
role would add coordination without resolving the failures below.
These are recommendations for the architect. The checks and their
limits are recorded in the [test model](components/testing.md#design-model).

### Desktop assets

**First priority · UC-003.** In [Installation.source_files and apply](../../scripts/desktop.py)
the source tree defines the delivered file list. A missing script can
drop out of the list. `install_command` runs before obsolete files
are removed. In [UseCasePage.render](../../bmuml_desktop/interface/UseCasePage.py)
the desktop HTML, CSS and script are opened, but the library stylesheet
and ordered scripts are only converted to URLs. A stale file can therefore
survive until after the check. Even a later check can report success.

Require each packaged browser asset in the incoming inventory and
reject absent or empty inputs before modifying the destination. Use
the [package asset list](../../bmuml/__init__.py) to check the installed
paths as well. Verify the final file set before writing the marker.
Moving the launcher check alone would still miss unreadable resources.
Keep the read-only desktop fallback for a valid installation whose
particular model fails to draw.

### Gallery replacement

**Second priority · UC-002.** [Gallery.show](../../pages/gallery.js)
destroys the previous diagram and changes the displayed entry before the
new layout succeeds. This loses the last good selection on refusal.
The current static examples passed the normal path. The defect required
a deliberately conflicting example in the review.

Prepare the candidate in a separate, measurable container at the intended
width. Keep the original diagram and controls available until the
candidate is ready. On refusal discard only the candidate and report
the diagnostic. On success switch the controls and canvas together,
then retire the old handle. Retest pointer coordinates when the variant
controls move. Simply replacing the remount with `update` would need
the same [pointer regression check](components/testing.md#github-pages).

### Focus after resize

**Usability decision · UC-001.** [draw in the renderer](../../bmuml/bmuml.js)
derives the cursor from the selection on every redraw, including resize.
The architect can lose a pending keyboard choice without moving the
selection. Preserving that pending choice across resize is an inferred
usability improvement. The existing contract specifies how to move and
activate focus, but does not explicitly settle this case.

Preserve the active option on a resize of the same model and reveal it
when the diagram has focus. Keep the separate selection rules for a
replacement. This change can stay inside the handle without a new public
operation.
