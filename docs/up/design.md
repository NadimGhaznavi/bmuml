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
