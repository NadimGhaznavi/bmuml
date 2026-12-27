---
title: "BMUml library guide"
lang: en
locale: en-US
language_name: English
translation_key: bmuml-guide
permalink: /pages/guide.html
---

BMUml is BMForge’s offline diagramming library. It draws eight kinds of
UML diagram and lets an architect follow a selection to the underlying
USDP record and back to each place it appears. BMForge owns the records,
the relationships between them and the choice of views.

Try the [interactive diagrams]({{ '/' | relative_url }}) or
open `demo/index.html` directly from a [source checkout](https://github.com/NadimGhaznavi/bmuml).
The offline demo also lets you search by model record.
Start with **Inspect result** and follow **Sequence** under **Appears in**.
Select **Find result** to see which analysis operation, design operation
and activity refer to that step. Choose **Test Result** in **Find a record**
and compare the two occurrences in **Compare runs**. The demo uses an
illustrative model. It makes no connection to a BMForge installation.

## Install for a Python application

For a BMForge Python application, pin the approved BMUml release in `requirements.txt`
and include `bmuml` in the installer’s `RUNTIME_IMPORTS`. Install the
requirements in the application’s virtual environment.

```sh
python -m pip install -r requirements.txt
```

For an unreleased checkout, use `python -m pip install .` from the repository
root. The package has no Python runtime dependencies. It exposes
absolute `pathlib.Path` objects for the local files, including the scripts
in the order a browser needs them.

```python
from bmuml import ASSET_DIR, SCRIPTS, STYLESHEET

stylesheet_url = STYLESHEET.as_uri()
script_urls = [script.as_uri() for script in SCRIPTS]
```

Use the file URLs in a desktop web view with a local base URL. For an
HTTP application, serve the stylesheet, scripts and vendor license from
`ASSET_DIR` through the host's static file handler. Rendering stays in the
browser. The [publication and installation guide](https://github.com/NadimGhaznavi/bmuml/blob/main/docs/up/components/installation.md)
describes the separate pip and native installation lifecycles.

## Project model browser

Open the [BMUml project model]({{ '/pages/model.html' | relative_url }}).
Select **Explore a use-case realization**, then **Open scenario**.
Choose **Selection** and follow one of its occurrences under **Also appears in**.
Back returns to that selection. Search by scenario, diagram title, type or
`modelId`. On a phone, open **Browse diagrams** to search. Tab to the
diagram and use the arrow keys, Enter and Escape to explore it.

### Open a local model

Use a checkout or installed wheel that includes `bmuml.pages` (see
`python -m bmuml.pages --help`). Run from the root of the project that
owns the Markdown. This command builds BMUml’s model in a new directory.

```sh
python -m bmuml.pages --project BMUml --revision "$(git rev-parse HEAD)" \
  --output build/model --logo pages/images/bmuml-logo.png \
  docs/up/architecture.md docs/up/UC-001.md docs/up/UC-002.md \
  docs/up/UC-003.md docs/up/analysis.md docs/up/design.md
```

Open `build/model/index.html` directly. Keep the directory together when
moving it. The diagrams, scripts, styles and licenses work offline.
Local source links open the original Markdown file relative to that directory.
The displayed line range locates the fence. Moving the directory away from
the checkout can break those links.

For another project, change the name, revision and paths. Omit `--logo`
or provide your own PNG. Use a new or empty output directory for each build.
Use a descriptive revision such as `working-copy` for uncommitted edits.
Supply explicit paths under `docs/up` in reading order. Each file must
contain at least one top-level `json bmuml` fence with a titled diagram.
Use the same `modelId` in every view of a record. If a use case has the
key `UC-001`, the browser can open the first diagram in `UC-001.md`.

### Embed on GitHub Pages

Build from the checked-out commit before running Jekyll. For example,
the BMUml workflow uses these GitHub Actions variables.

```sh
python -m bmuml.pages --site --project BMUml \
  --repository "$GITHUB_REPOSITORY" --revision "$GITHUB_SHA" --output pages/model \
  docs/up/architecture.md docs/up/UC-001.md docs/up/UC-002.md \
  docs/up/UC-003.md docs/up/analysis.md docs/up/design.md
```

The site supplies its page and branding. Place one
`<div data-bmuml-browser></div>` in the page. Load `bmuml.css` and
`browser.css`, then defer `cytoscape-3.34.3.min.js`, `bmuml.js`,
`model.js` and `browser.js` in that order from the output directory.
See the [page template](https://github.com/NadimGhaznavi/bmuml/blob/main/pages/model.md)
for paths using Jekyll’s `relative_url`. Keep the entire output directory.
Source links use the specified public GitHub owner/repository and full commit ID.

Review every diagram in each listed file before publishing. All diagram
fields, including notes, labels and identifiers, and the document paths
are public. Exclude the original documentation, local builds and project
settings from the site. The builder skips prose and other code fences.
The browser validates references when it opens the model, so check the
result in a browser before publishing.

## Use in a browser

Keep the [stylesheet](https://github.com/NadimGhaznavi/bmuml/blob/main/bmuml/bmuml.css), [library](https://github.com/NadimGhaznavi/bmuml/blob/main/bmuml/bmuml.js),
[local Cytoscape.js 3.34.3](https://github.com/NadimGhaznavi/bmuml/blob/main/bmuml/vendor/cytoscape-3.34.3.min.js) and
[its license](https://github.com/NadimGhaznavi/bmuml/blob/main/bmuml/vendor/cytoscape-LICENSE) together. Use the paths
below from the parent of the `bmuml` directory. No server, framework, build
step, Python process or external request is needed to render diagrams.

```html
<link rel="stylesheet" href="bmuml/bmuml.css">
<div id="diagram" style="height: 520px"></div>
<script src="bmuml/vendor/cytoscape-3.34.3.min.js"></script>
<script src="bmuml/bmuml.js"></script>
<script>
  const overview = {
    type: "use-case",
    subject: { id: "system", name: "Test evidence" },
    actors: [{ id: "actor", modelId: "ACT-1", name: "Architect" }],
    useCases: [{ id: "inspect", modelId: "UC-1", name: "Inspect result" }],
    relationships: [
      { id: "starts", type: "association", source: "actor", target: "inspect" }
    ]
  };
  const diagram = bmuml.render("#diagram", overview);
  const unsubscribe = diagram.on("select", item => console.log(item?.id, item?.modelId));
  diagram.selectModel("UC-1");
</script>
```

### Model navigation

Use a unique nonempty string `id` for every selectable occurrence in a view,
including edges, messages, class members, notes and the system boundary.
Use an optional nonempty string `modelId` to refer to a host record. Several
occurrences can share it. Qualify keys by project and kind if the host
reuses identifiers. BMUml compares keys exactly and treats labels as plain text.

`bmuml.references(view)` validates the description and returns a detached
array of `{id, type, modelId}` entries for mapped items in keyboard order.
The host can index unopened views without creating a renderer. Rebuild
that index when the host changes its descriptions. The [demo host](https://github.com/NadimGhaznavi/bmuml/blob/main/demo/demo.js)
keeps each reference with its source view and offers one button per occurrence.

```js
// The host supplies the views, resolves records and lets the user choose a match.
function destinations(views, modelId) {
  return views.flatMap(view => bmuml.references(view)
    .filter(ref => ref.modelId === modelId)
    .map(ref => ({ view, id: ref.id })));
}
function openOccurrence({ view, id }) {
  diagram.update(view);
  diagram.select(id);
}
```

### Diagram descriptions

Pass a connected, empty HTML element with a positive width and height or
a selector matching exactly one such element. Every view takes a `type`
and an optional `title`. The [complete examples](https://github.com/NadimGhaznavi/bmuml/blob/main/demo/scenarios.js) use
the following supported subsets of UML.

| Type | Contents | Connections |
| --- | --- | --- |
| `use-case` | Named `actors`, `useCases` and optional named `subject` | `relationships` with `association` between role and goal, `include` or `extend` between goals, or `generalization` between two roles or two goals |
| `analysis-class` | Named `classes` with `stereotype` of `boundary`, `control` or `entity` | Class relationships |
| `sequence` | Named `lifelines` in left-to-right order | Ordered `messages` with `from`, `to`, `label`, optional string `number` and optional `kind` of `call` (default), `signal` or `reply`. Supports self-calls and [combined fragments](#sequence-fragments). |
| `design-class` | Named `classes` with optional `stereotype` | Class relationships |
| `activity` | `nodes` of type `initial`, `action`, `decision`, `merge`, `fork`, `join` or `final`. Only actions require a name. | `flows` with `source`, `target` and optional `guard` without brackets |
| `component` | Named `components` and optional named `interfaces` | `relationships` of type `dependency` or `realization` |
| `deployment` | Named `nodes` and optional named `artifacts` | `relationships` of type `communication` between nodes, `deploy` from node to artifact, or `dependency` |
| `collaboration` | `participants` and optional `notes` | `links` and `messages` as described below |

Supply arrays, including empty connection arrays, and at least one primary
node. A named element has a `name`. A relationship has a `type`, distinct
local `source` and `target` IDs and an optional `label`. An arrow points to
the target, such as the included use case or the parent classifier.

Both class views accept optional `attributes` and `operations` arrays on
each class. Supply `{id, label, modelId?}` for each member. A member selection
includes its class ID in `owner`. Class `relationships` support `association`,
`aggregation`, `composition`, `generalization`, `dependency` and `realization`.
The first three accept string `sourceMultiplicity` and `targetMultiplicity`.
Diamonds mark the whole at the source end.

### Association classes

In the offline demo, open **Inventory · Analysis** and select the line
between *Holder* and *BinType*. Follow *Holding* to **Inventory · Design**.
The quantity belongs to that pairing. Select the quantity row to follow
the attribute independently.

In either class view, declare the association class once in `classes`.
Its solid path, dashed attachment and box share one ID and one keyboard
choice. Reserve `relationships` for other connections.

```json
{
  "type": "design-class",
  "classes": [
    {"id": "holder", "name": "Holder"},
    {"id": "binType", "name": "BinType"},
    {
      "id": "holding", "type": "association-class", "name": "Holding",
      "modelId": "inventory/Holding", "namePlacement": "both",
      "source": "holder", "target": "binType",
      "sourceMultiplicity": "0..*", "targetMultiplicity": "0..*",
      "attributes": [{"id": "qty", "label": "quantity: Integer"}],
      "operations": [{"id": "adjust", "label": "adjust(delta: Integer)"}]
    }
  ],
  "relationships": []
}
```

Use two distinct class IDs for the ends. Either class can appear later
in the array. The association class cannot be its own end. In an
`analysis-class` view, give every class its required `stereotype`.
Both multiplicities are optional. Put the single `name` in the `box`
(default), on the `path`, or in `both` places using `namePlacement`.
A separate `label` is invalid. Other relationships can reference the
box by its class ID.

### Sequence fragments

Open the offline demo and choose **Sequence · alt**
to compare two replies to a single write. In **Sequence · loop**, the
command runs the suite once, repeats the lookup and report for each
observation, then gives one final summary.

Keep each message in `messages` once, in display order. Add an optional
`fragments` array to group messages by their local IDs. For example, this
view shows two possible outcomes, followed by a repeating interaction.

```json
{
  "type": "sequence",
  "lifelines": [{"id": "host", "name": "Host"}, {"id": "view", "name": "Diagram"}],
  "messages": [
    {"id": "load", "from": "host", "to": "view", "label": "Update"},
    {"id": "ready", "from": "view", "to": "host", "kind": "reply", "label": "Ready", "modelId": "STEP-Ready"},
    {"id": "error", "from": "view", "to": "host", "kind": "reply", "label": "Diagnostic", "modelId": "STEP-Error"},
    {"id": "pick", "from": "host", "to": "view", "label": "Select occurrence", "modelId": "STEP-Pick"}
  ],
  "fragments": [
    {"operator": "alt", "operands": [
      {"guard": "valid", "messageIds": ["ready"]},
      {"guard": "invalid", "messageIds": ["error"]}
    ]},
    {"operator": "loop", "operands": [
      {"guard": "for each selection", "messageIds": ["pick"]}
    ]}
  ]
}
```

- An `alt` frame has two or more alternatives (operands). A dashed
  line separates them. A `loop` has exactly one operand.
- Each operand needs a nonempty `guard` without surrounding brackets
  and a nonempty `messageIds` array. Guards display as plain text.
  The host supplies the conditions. BMUml draws them without evaluating them.
- List fragments and operands in message order. IDs inside a frame
  must be consecutive across all its operands. Messages may sit outside
  frames. This version supports separate frames only. Overlapping or
  nested ranges are invalid.
- Frames add no selection targets. In the example, `selectModel("STEP-Error")`
  selects `error`. The keyboard option includes the guard. Indexing and
  updates reject malformed fragments with a field path. A rejected update
  preserves the previous diagram, camera and selection.

### Collaboration descriptions

- Use a unique nonempty string ID per element within a view. IDs can repeat
  across independent views. Use a separate string for the message number.
  The library preserves input order and never sorts by display number.
- An actor has a name. A boundary, control or entity has a className and
  optional instance name. Captions use underlined UML instance notation.
  Supply an optional `position: {x, y}` to fix the center in diagram units.
- A link joins two distinct participants. A message references one link
  and its two endpoints in either order. Each short arrow shows the direction
  of one exchange. No message is required for a link to exist.
- A note takes `{id, target, text}`. Its target can be a participant, link
  or message. Text fields accept line breaks and display as plain text.

### Diagram handle

| Operation | Result |
| --- | --- |
| `update(view)` | Replace the full view. Validation or layout errors leave the previous view intact. Selection follows the same ID, type and model ID. A removed or remapped selection clears once. |
| `on("select", callback)` | Subscribe to changes and return an unsubscribe function. Receive a detached element with its ID, type and any supplied model ID, or null when cleared. |
| `select(id)` | Highlight an element and its immediate context. Selecting the same ID twice emits once. Pass null to clear. |
| `findModel(modelId)` | Return all matching local IDs in keyboard order. |
| `selectModel(modelId)` | Reveal the unique match and return true. Zero or multiple matches return false without changing selection or camera. Use `select(id)` for an explicit occurrence. |
| `fit()` | Frame all elements, including annotations. |
| `reset()` | Return to the opening scale at the current size, keeping the selection visible. |
| `destroy()` | Release the diagram and allow the host to be reused. Safe to repeat. |

`bmuml.version` identifies the library release. Catch `bmuml.BMUmlError`
and inspect `code`, `path`, `ids` and `message`. A conflicting position
or a layout with no clear route reports an error. Use a different position
or narrow the model to one scenario. Only sequence messages may have identical endpoints.

### Navigation

Drag to pan and use the wheel or toolbar to zoom. Tab to the diagram, move
focus with the arrow keys and select with Enter or Space. Escape clears.
Resizing keeps focus on the item you reached with the arrow keys.
Replacing a view moves focus to the retained selection or the first item.
Shift with arrow keys pans. Plus and minus zoom, F fits and R resets.
In a narrow pane, a complex view opens at a readable scale. Use Fit to
see the whole diagram or select a step to bring it into view.

## Verification and installation

Open `tests/browser.html` from your checkout to run AC-01 through
AC-25. Run `python3 -B -m unittest discover -s tests -v` from the checkout
for the disposable [installation tests](https://github.com/NadimGhaznavi/bmuml/blob/main/tests/test_installation.py).
The optional native [installation procedure](https://github.com/NadimGhaznavi/bmuml/blob/main/docs/up/components/installation.md)
copies the library and license files with version and ownership records.

[Model navigation](https://github.com/NadimGhaznavi/bmuml/blob/main/docs/up/UC-002.md) · [Collaborations](https://github.com/NadimGhaznavi/bmuml/blob/main/docs/up/UC-001.md) · [Graph contract](https://github.com/NadimGhaznavi/bmuml/blob/main/docs/up/components/visualization.md) · [Test evidence](https://github.com/NadimGhaznavi/bmuml/blob/main/docs/up/components/testing.md) · [Changelog](https://github.com/NadimGhaznavi/bmuml/blob/main/CHANGELOG.md)

---

[Documentation index]({{ '/' | relative_url }})
