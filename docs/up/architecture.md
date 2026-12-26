# BMUml architecture

[Project scenarios](README.md) · [Test model](components/testing.md) · [Library contract](../../pages/guide.md)

The architect can inspect a diagram without giving the renderer access to
the underlying records. This separation lets the same viewer work from
local files, in a published gallery and inside a desktop application.
The following views reconstruct the 1.3.0 design from the three scenarios
and their implementations. Role names describe responsibilities. They
do not require a matching class in the source.

## Use cases

An architect can start with an exchange, a known model record or a project
to browse. The first two goals use the library through a host. The third
uses the desktop browser, which offers a use-case overview and details.
Sharing selection code does not require the architect to complete all three
goals in order.

<details>
<summary>Three ways to inspect a model</summary>

```json bmuml
{
  "type": "use-case",
  "title": "Architect goals in BMUml",
  "subject": {"id": "system", "name": "BMUml"},
  "actors": [{"id": "architect", "name": "Architect"}],
  "useCases": [
    {"id": "explore", "modelId": "UC-001", "name": "Explore a use-case realization"},
    {"id": "follow", "modelId": "UC-002", "name": "Follow a record across diagrams"},
    {"id": "browse", "modelId": "UC-003", "name": "Browse the BMForge use-case model"}
  ],
  "relationships": [
    {"id": "inspect", "type": "association", "source": "architect", "target": "explore"},
    {"id": "navigate", "type": "association", "source": "architect", "target": "follow"},
    {"id": "read", "type": "association", "source": "architect", "target": "browse"}
  ]
}
```

</details>

[UC-002.A · Follow an association class](UC-002.md#uc-002a--follow-an-association-class)
applies the second goal to the inventory example in
[issue #2](https://github.com/NadimGhaznavi/bmuml/issues/2). The Architect
still follows a record across diagrams. *Holding* is the subject of that
inspection, so the actor and the three goals above stay the same.

## Analysis

The [analysis model](analysis.md) groups the responsibilities into diagram
exploration, record navigation and project browsing. The shared classes
below explain why all three can reuse selection without giving the viewer
ownership of the records.

The diagram surface accepts a choice. Selection resolves it within one
view. An occurrence belongs to that view even if another occurrence has
the same caption or points to the same record. A host may know more about
that record, but a missing record cannot erase a valid selection.

<details>
<summary>What the viewer must know to identify a selection</summary>

```json bmuml
{
  "type": "analysis-class",
  "title": "Selection belongs to a single view",
  "classes": [
    {"id": "surface", "modelId": "analysis/surface", "stereotype": "boundary", "name": "Diagram surface"},
    {"id": "selection", "modelId": "analysis/selection", "stereotype": "control", "name": "Selection"},
    {"id": "view", "modelId": "analysis/view", "stereotype": "entity", "name": "Active view"},
    {"id": "item", "modelId": "analysis/item", "stereotype": "entity", "name": "Occurrence"}
  ],
  "relationships": [
    {"id": "choose", "type": "association", "source": "surface", "target": "selection", "label": "choice"},
    {"id": "resolve", "type": "association", "source": "selection", "target": "view", "label": "consults"},
    {"id": "contains", "type": "composition", "source": "view", "target": "item", "sourceMultiplicity": "1", "targetMultiplicity": "1..*"}
  ]
}
```

</details>

| Realization | Additional responsibility | Consequence of failure |
| --- | --- | --- |
| [UC-001](UC-001.md#analysis) | Distinguish a message from the link that carries it. | A missing trace leaves the message selected. |
| [UC-002](UC-002.md#analysis) | The host identifies the record and offers occurrences in other views. | Ambiguity requires a choice. Rejected input preserves the working view. |
| [UC-003](UC-003.md#analysis) | A project snapshot supplies both the case list and the overview. | A failed read stops startup. A failed diagram can still leave the list usable. |

## Design

The [design model](design.md) maps analysis roles to subsystems, owners
and interactions. Its [review](design.md#implementation-review) compares
these shared rules with behavior in the two example hosts and the desktop.

Each call to `render` creates a handle over private state. The following
decisions explain why a change can affect several scenarios at once.

| Decision | Mechanism in the [renderer](../../bmuml/bmuml.js) | Observable result |
| --- | --- | --- |
| Keep identity independent of geometry | `read` builds an item map. `layout` dispatches to collaboration, graph or sequence layout. `draw` builds the graph, annotations and options. | A resize can reroute a line without changing its ID. [AC-03–06](components/testing.md#cases-and-procedures), [AC-12](components/testing.md#model-navigation) |
| Use one selection path | Tap hit testing, keyboard activation and explicit selection call `select`. `highlight` updates context. `notify` sends a copy or null when the ID changes. | Moving focus alone sends no selection. A second selection of the same item sends no duplicate event. [AC-05–06](components/testing.md#cases-and-procedures), [desktop navigation](components/testing.md#desktop-browser) |
| Keep navigation across redraws | `navigation` holds the keyboard order and cursor for one validated model. Resize replaces the geometry and rebuilds the options. | Enter acts on the pending choice after resize. [AC-20](components/testing.md#refactor-verification) |
| Validate before replacing | `update` reads and lays out the candidate before assigning the new model and scene. `destroy` detaches the observer, listeners, graph and owned DOM. | Invalid input cannot displace the working scene. A successful replacement retains a selection only for the same local ID, type and model ID. [AC-07–09](components/testing.md#cases-and-procedures), [AC-16 and AC-19](components/testing.md#model-navigation) |

## Artifacts

The demo, gallery and desktop page consume the same browser interface.
Only the desktop bootstrap needs a connection to BMForge's model. The
library receives a projection and reports selection. The caller supplies
the surrounding controls, index and record details.

<details>
<summary>Implementation dependencies at the browser boundary</summary>

```json bmuml
{
  "type": "component",
  "title": "Hosts share one diagram interface",
  "components": [
    {"id": "examples", "name": "Demo and gallery"},
    {"id": "desktop", "name": "Desktop page"},
    {"id": "library", "name": "BMUml renderer"}
  ],
  "interfaces": [{"id": "diagram", "name": "BMUml browser API"}],
  "relationships": [
    {"id": "examplesUse", "type": "dependency", "source": "examples", "target": "diagram"},
    {"id": "desktopUses", "type": "dependency", "source": "desktop", "target": "diagram"},
    {"id": "provides", "type": "realization", "source": "library", "target": "diagram"}
  ]
}
```

</details>

| Start from the implementation | Follow the responsibility back to the goal |
| --- | --- |
| [JavaScript](../../bmuml/bmuml.js), [styles](../../bmuml/bmuml.css), [graph engine and license](components/visualization.md) | [UC-001.B](UC-001.md#uc-001b--inspect-an-element) identifies an exact target. [UC-002](UC-002.md#design) carries its identity into another view. |
| [Example data](../../demo/scenarios.js), [demo](../../demo/demo.js), [gallery](../../pages/gallery.js) | [UC-002](UC-002.md#use-case) demonstrates multiple occurrences without a model service. |
| [Startup](../../bmuml_desktop/__main__.py), [snapshot](components/db-server.md), [page](../../bmuml_desktop/ui/app.js) | [UC-003](UC-003.md#application-design-and-implementation) resolves a use-case ID against the in-memory project. |

### Deployment

A local host can load the entire viewer offline. In the web arrangement
the browser first retrieves the static gallery and assets. Both execute
the diagram on the reader's device. The [desktop arrangement](UC-003.md#deployment)
has a separate startup connection and installation.

<details>
<summary>Local library and published gallery delivery</summary>

```json bmuml
{
  "type": "deployment",
  "title": "Library delivery to the reader",
  "nodes": [
    {"id": "reader", "name": "Reader workstation"},
    {"id": "site", "name": "GitHub Pages"}
  ],
  "artifacts": [
    {"id": "local", "name": "Local host and browser assets"},
    {"id": "gallery", "name": "Gallery and staged assets"}
  ],
  "relationships": [
    {"id": "offline", "type": "deploy", "source": "reader", "target": "local"},
    {"id": "publish", "type": "deploy", "source": "site", "target": "gallery"},
    {"id": "download", "type": "communication", "source": "reader", "target": "site", "label": "HTTPS for gallery"}
  ]
}
```

</details>

| Delivery | Configuration and version evidence |
| --- | --- |
| [Wheel](../../pyproject.toml) | The consuming environment loads the [stylesheet and ordered scripts](../../bmuml/__init__.py). Compare installed package metadata, `bmuml.__version__` and the browser's `bmuml.version`. [PKG-01–04](components/testing.md#python-distribution) |
| [Native library](components/installation.md#native-operations) | The host chooses the asset paths under `/opt/prod/bmuml`. Compare served bytes and browser version with the manifest and last successful marker after an upgrade. |
| [Static gallery](components/github-pages.md) | Compare the Pages build revision and deployed assets with the published site. [WEB-01–04](components/testing.md#github-pages) distinguish a local preview from publication. |
| [Desktop](UC-003.md#native-installation) | The independent launcher uses its own configuration and payload. Check the desktop marker and browser version separately from the native library. [Desktop cases](components/testing.md#desktop-browser) |

These are deployment arrangements. For observed results see the
[1.3.0 rehearsal](review-1.3.0.md) and [local model checks](components/testing.md#scenario-diagrams).
Neither establishes a version currently running on another host.
