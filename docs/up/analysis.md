# BMUml analysis model

[Use cases](architecture.md#use-cases) · [Shared selection](architecture.md#analysis) · [Design realizations](design.md) · [Acceptance](components/testing.md#analysis-model)

An architect sees two results named *Test Result*. How can the viewer
highlight the earlier one, even when both refer to the same record?
The record answers **what** the architect is studying. An occurrence
answers **which appearance in which view** the architect chose. This
distinction also explains why a missing record can leave a diagram
usable and why clearing a highlight can leave case details on screen.

## Scope and packages

This model reconstructs the responsibilities behind the three existing
[actor goals](README.md#application-goals) and extends them for
[UC-002.A](#association-class-identity), which awaits implementation.
The package boundaries and class names describe the work
participants share, without prescribing the structure of the program.
The grouping follows *The Unified Software Development Process*, chapter 8,
especially §§8.4 and 8.6.

Read the class diagrams together with their collaborations. A class
describes a responsibility. A participant plays that role during one
exchange. The same `analysis/…` model key connects them across views,
even when the local names differ. These keys belong to this document
set. They make no claims about identifiers in BMForge's live model.

| Use case | First collaboration | Second collaboration |
| --- | --- | --- |
| UC-001 | [Identify M4 on L2](UC-001.md#analysis) | [Refuse a broken replacement](#refusing-a-replacement) |
| UC-002 | [Find both appearances](UC-002.md#analysis) | [Reveal the earlier result](#following-the-earlier-result) |
| UC-002.A | [Identify Holding](#selecting-holding) | [Follow Holding into design](#following-holding) |
| UC-003 | [Open a project](#opening-a-project) | [Read a case from the snapshot](UC-003.md#analysis) |

| Analysis package | Responsibility | Dependency |
| --- | --- | --- |
| [Diagram exploration](#diagram-exploration) | Present a view, identify a choice and protect the last usable view. | Can work with a supplied diagram alone. |
| [Record navigation](#record-navigation) | Find appearances of one record and follow the architect's chosen destination. | Uses diagram exploration to open a view and select within it. The host supplies the records and choices. |
| [Project browsing](#project-browsing) | Read one project and explain its cases through a list or overview. | Uses diagram exploration for the overview. Case details come directly from the snapshot. |

The two consumers can change independently. The project browser need
only resolve a case in one project. It does not need the host's index
of destinations across diagrams. BMForge owns the external model.
Inventory, testing or other objects depicted in an input diagram are
subject matter supplied by the caller.

## Diagram exploration

**UC-001 · Explore a use-case realization.** Start with the
[shared class diagram](architecture.md#analysis) and the
[collaboration for M4](UC-001.md#analysis). A diagram surface conveys a
choice to Selection. Selection consults the active view, distinguishes
the reply from its link and reports the chosen occurrence. The surface
marks the endpoints. If the host has no details, the reply stays selected.

| Class | Kind | Responsibility and information |
| --- | --- | --- |
| Diagram surface | Boundary | Show the view and its context. Distinguish moving focus, making a choice and clearing it. |
| Selection | Control | Resolve one occurrence in the active view. Notify the host once when the choice changes. |
| Active view | Entity | Hold the accepted description and its occurrences. At most one is selected. Each open view has its own state. |
| Occurrence | Entity | Identify one selectable element by its local identity and kind. It may refer to one record. A message identifies its link, sender and receiver. |
| Association class occurrence | Entity | Keep the class and association aspects of one occurrence together. Identify its ends and distinguish its own members from the whole symbol. |
| View exchange | Boundary | Receive a description from a host and explain a refusal to that host. |
| View change | Control | Decide whether the proposal is usable and reconcile the current selection on acceptance. |
| Proposed view | Entity | Describe the candidate elements, references and any required positions while the current view remains usable. |

<details>
<summary>Analysis classes · Changing a diagram while preserving a choice</summary>

```json bmuml
{
  "type": "analysis-class",
  "title": "Changing a diagram while preserving a choice",
  "classes": [
    {"id": "exchange", "modelId": "analysis/exchange", "stereotype": "boundary", "name": "View exchange"},
    {"id": "change", "modelId": "analysis/change", "stereotype": "control", "name": "View change"},
    {"id": "proposal", "modelId": "analysis/proposal", "stereotype": "entity", "name": "Proposed view"},
    {"id": "view", "modelId": "analysis/view", "stereotype": "entity", "name": "Active view"},
    {"id": "selection", "modelId": "analysis/selection", "stereotype": "control", "name": "Selection"}
  ],
  "relationships": [
    {"id": "submit", "type": "association", "source": "exchange", "target": "change", "label": "submits"},
    {"id": "check", "type": "association", "source": "change", "target": "proposal", "label": "checks"},
    {"id": "replace", "type": "association", "source": "change", "target": "view", "label": "replaces"},
    {"id": "reconcile", "type": "association", "source": "change", "target": "selection", "label": "reconciles"}
  ]
}
```

</details>

### Refusing a replacement

The host proposes a scenario in which M4 names an absent link. View
change detects the broken reference and returns the reason through View
exchange. The refusal involves no change to the active view. The architect
can continue inspecting the original M4 with the same focus and framing.

<details>
<summary>Collaboration · Reject a proposal with a missing link</summary>

```json bmuml
{
  "type": "collaboration",
  "title": "Reject a proposal with a missing link",
  "participants": [
    {"id": "actor", "type": "actor", "name": "Host"},
    {"id": "exchange", "modelId": "analysis/exchange", "type": "boundary", "className": "View exchange"},
    {"id": "change", "modelId": "analysis/change", "type": "control", "className": "View change"},
    {"id": "proposal", "modelId": "analysis/proposal", "type": "entity", "className": "Proposed view"}
  ],
  "links": [
    {"id": "input", "source": "actor", "target": "exchange"},
    {"id": "request", "source": "exchange", "target": "change"},
    {"id": "check", "source": "change", "target": "proposal"}
  ],
  "messages": [
    {"id": "m1", "number": "1", "link": "input", "from": "actor", "to": "exchange", "label": "Replace the view"},
    {"id": "m2", "number": "1.1", "link": "request", "from": "exchange", "to": "change", "label": "Review proposal"},
    {"id": "m3", "number": "1.1.1", "link": "check", "from": "change", "to": "proposal", "label": "Check M4 link"},
    {"id": "m4", "number": "1.2", "link": "request", "from": "change", "to": "exchange", "label": "Refuse missing link"},
    {"id": "m5", "number": "2", "link": "input", "from": "exchange", "to": "actor", "label": "Report the fault"}
  ]
}
```

</details>

On acceptance, retain the choice silently only if local identity, kind
and record reference agree. Otherwise clear it once. Closing a view ends
its own interaction and leaves any other view usable.

**Special requirements.** A link remains meaningful with no messages.
Direction, keyboard access and legibility must survive a change of scale.
Local material must work offline. See [replacement and closure](UC-001.md#uc-001c--replace-or-close-the-view)
and [AC-01 through AC-10](components/testing.md#cases-and-procedures).

## Record navigation

**UC-002 · Follow a model record across diagrams.** An architect can start
with a record or with a mapped occurrence. In either direction the host
uses the same record identity. The [lookup collaboration](UC-002.md#analysis)
ends with two choices. The next collaboration shows how the architect's
choice becomes a selection.

| Class | Kind | Responsibility and information |
| --- | --- | --- |
| Record panel | Boundary | Show details, distinguish the available destinations and convey a choice. Explain a missing record or an empty list. |
| Navigation | Control | Resolve a record in its project, arrange a change of view when needed and request the chosen occurrence. |
| Occurrence index | Entity | Relate one record to zero or more destinations. Each destination pairs a view with a local occurrence. It can refer to an unopened view. |

<details>
<summary>Analysis classes · Navigation connects a record to a local choice</summary>

```json bmuml
{
  "type": "analysis-class",
  "title": "Navigation connects a record to a local choice",
  "classes": [
    {"id": "panel", "modelId": "analysis/panel", "stereotype": "boundary", "name": "Record panel"},
    {"id": "navigate", "modelId": "analysis/navigate", "stereotype": "control", "name": "Navigation"},
    {"id": "index", "modelId": "analysis/index", "stereotype": "entity", "name": "Occurrence index"},
    {"id": "exchange", "modelId": "analysis/exchange", "stereotype": "boundary", "name": "View exchange"},
    {"id": "selection", "modelId": "analysis/selection", "stereotype": "control", "name": "Selection"}
  ],
  "relationships": [
    {"id": "request", "type": "association", "source": "panel", "target": "navigate", "label": "requests"},
    {"id": "lookup", "type": "association", "source": "navigate", "target": "index", "label": "consults"},
    {"id": "open", "type": "association", "source": "navigate", "target": "exchange", "label": "offers view"},
    {"id": "choose", "type": "association", "source": "navigate", "target": "selection", "label": "chooses"}
  ]
}
```

</details>

### Following the earlier result

The comparison view is already open. The architect chooses *prior*
from the two appearances of *Test Result*. Navigation passes the explicit
choice to Selection. The active view supplies the earlier occurrence.
The later occurrence remains available even though both share a record.

<details>
<summary>Collaboration · Reveal the earlier result in the open comparison</summary>

```json bmuml
{
  "type": "collaboration",
  "title": "Reveal the earlier result in the open comparison",
  "participants": [
    {"id": "actor", "type": "actor", "name": "Architect"},
    {"id": "panel", "modelId": "analysis/panel", "type": "boundary", "className": "Record panel"},
    {"id": "navigate", "modelId": "analysis/navigate", "type": "control", "className": "Navigation"},
    {"id": "selection", "modelId": "analysis/selection", "type": "control", "className": "Selection"},
    {"id": "view", "modelId": "analysis/view", "type": "entity", "className": "Active view"},
    {"id": "surface", "modelId": "analysis/surface", "type": "boundary", "className": "Diagram surface"}
  ],
  "links": [
    {"id": "input", "source": "actor", "target": "panel"},
    {"id": "request", "source": "panel", "target": "navigate"},
    {"id": "choose", "source": "navigate", "target": "selection"},
    {"id": "resolve", "source": "selection", "target": "view"},
    {"id": "reveal", "source": "selection", "target": "surface"}
  ],
  "messages": [
    {"id": "m1", "number": "1", "link": "input", "from": "actor", "to": "panel", "label": "Choose prior"},
    {"id": "m2", "number": "1.1", "link": "request", "from": "panel", "to": "navigate", "label": "Follow prior"},
    {"id": "m3", "number": "1.1.1", "link": "choose", "from": "navigate", "to": "selection", "label": "Select prior"},
    {"id": "m4", "number": "1.1.1.1", "link": "resolve", "from": "selection", "to": "view", "label": "Find prior"},
    {"id": "m5", "number": "1.1.1.2", "link": "reveal", "from": "selection", "to": "surface", "label": "Mark prior"}
  ]
}
```

</details>

For a different view, Navigation first submits it through View exchange.
A [refusal](#refusing-a-replacement) ends the attempt before selection.
A record with no destination still has details. A record with multiple
matches in one view requires an explicit choice. Neither case permits
guessing from the caption or position.

**Special requirements.** Record identities have meaning within the
host's scope. A change of view must preserve that scope. A lookup must
work without displaying every diagram. Guarded messages retain their
own identities and the context of their alternative or repetition.
See [identity and ownership](UC-002.md#identity-and-ownership) and
[AC-11 through AC-19](components/testing.md#model-navigation).

### Association class identity

[UC-002.A](UC-002.md#uc-002a--follow-an-association-class) asks how many
choices a single symbol represents. In the comparison above, *prior*
and *last* are two choices for one record. In the inventory example
from [issue #2](https://github.com/NadimGhaznavi/bmuml/issues/2), the
path and box of one *Holding* are **one choice**.

| What the architect distinguishes | What gives it identity |
| --- | --- |
| A holding in the inventory example | With unique ends, the particular holder and bin type identify a link if one exists. Changing its quantity preserves that link. |
| *Holding* in the model | One association class has a single name, association ends and class members. Its instances include the yard's holding and the driver's holding. |
| *Holding* in a diagram | One depiction is one local occurrence. The analysis and design occurrences can refer to the same record. A repeated depiction in another location can be another occurrence. |
| *quantity* in the box | A member occurrence belongs to the depicted *Holding*. Selecting the attribute identifies that member and its owner, even when the host supplies no member record. |

The inventory classes belong to the example. BMUml needs knowledge of
the symbol and its parts to interpret a choice. The following view
specializes **Occurrence** in [Diagram exploration](#diagram-exploration).
It describes the viewer's responsibilities using existing class notation.

<details>
<summary>Analysis classes · One occurrence for the association and class</summary>

```json bmuml
{
  "type": "analysis-class",
  "title": "One occurrence for the association and class",
  "classes": [
    {"id": "surface", "modelId": "analysis/surface", "stereotype": "boundary", "name": "Diagram surface"},
    {"id": "selection", "modelId": "analysis/selection", "stereotype": "control", "name": "Selection"},
    {"id": "view", "modelId": "analysis/view", "stereotype": "entity", "name": "Active view"},
    {"id": "item", "modelId": "analysis/item", "stereotype": "entity", "name": "Occurrence"},
    {"id": "association", "modelId": "analysis/association-class", "stereotype": "entity", "name": "Association class occurrence",
     "attributes": [{"id": "name", "label": "shared name"}, {"id": "ends", "label": "association ends"}, {"id": "members", "label": "owned members"}]}
  ],
  "relationships": [
    {"id": "choose", "type": "association", "source": "surface", "target": "selection", "label": "choice"},
    {"id": "resolve", "type": "association", "source": "selection", "target": "view", "label": "consults"},
    {"id": "contains", "type": "composition", "source": "view", "target": "item", "sourceMultiplicity": "1", "targetMultiplicity": "1..*"},
    {"id": "inspect", "type": "association", "source": "selection", "target": "association", "label": "distinguishes parts"},
    {"id": "specializes", "type": "generalization", "source": "association", "target": "item"}
  ]
}
```

</details>

The specialized occurrence inherits its local identity and optional
record reference from Occurrence. It knows the two participating classes and
their end multiplicities in this example. The dashed attachment has
no independent identity. The [design realization](design.md#association-classes)
maps this occurrence to one selectable item with several visible parts.

### Selecting Holding

**Steps 1–2.** The architect chooses the association path. Diagram surface
conveys the choice to Selection. Active view supplies the occurrence
in this diagram. Selection distinguishes the whole symbol from a member
and asks the surface to show which occurrence was chosen.

<details>
<summary>Collaboration · Identify Holding from its association path</summary>

```json bmuml
{
  "type": "collaboration",
  "title": "Identify Holding from its association path",
  "participants": [
    {"id": "actor", "type": "actor", "name": "Architect"},
    {"id": "surface", "modelId": "analysis/surface", "type": "boundary", "className": "Diagram surface"},
    {"id": "selection", "modelId": "analysis/selection", "type": "control", "className": "Selection"},
    {"id": "view", "modelId": "analysis/view", "type": "entity", "className": "Active view"},
    {"id": "holding", "modelId": "analysis/association-class", "type": "entity", "name": "holding", "className": "Association class occurrence"}
  ],
  "links": [
    {"id": "input", "source": "actor", "target": "surface"},
    {"id": "request", "source": "surface", "target": "selection"},
    {"id": "lookup", "source": "selection", "target": "view"},
    {"id": "part", "source": "selection", "target": "holding"}
  ],
  "messages": [
    {"id": "pick", "number": "1", "link": "input", "from": "actor", "to": "surface", "label": "Choose path"},
    {"id": "resolve", "number": "1.1", "link": "request", "from": "surface", "to": "selection", "label": "Identify choice"},
    {"id": "find", "number": "1.1.1", "link": "lookup", "from": "selection", "to": "view", "label": "Find occurrence"},
    {"id": "which", "number": "1.1.2", "link": "part", "from": "selection", "to": "holding", "label": "Whole or member?"},
    {"id": "answer", "number": "1.1.3", "link": "part", "from": "holding", "to": "selection", "label": "Whole symbol"},
    {"id": "mark", "number": "1.2", "link": "request", "from": "selection", "to": "surface", "label": "Mark Holding"}
  ]
}
```

</details>

Choosing the box next leaves *Holding* selected and sends no duplicate
selection. The keyboard offers the same occurrence once. Choosing
`quantity` instead changes the selection to the attribute. An operation
in the box follows the same member rule. If the host has no record for
the attribute, it keeps the local selection without silently navigating
to the owner's record.

### Following Holding

**Steps 2–4.** The [record lookup](UC-002.md#analysis) starts with
the record supplied for *Holding*. The Occurrence index offers one
destination per mapped depiction. The path, class box and dashed line
cannot multiply the destinations. Starting from the record gives the
same choices. The collaboration starts when the architect chooses one.

<details>
<summary>Collaboration · Open the chosen design occurrence of Holding</summary>

```json bmuml
{
  "type": "collaboration",
  "title": "Open the chosen design occurrence of Holding",
  "participants": [
    {"id": "actor", "type": "actor", "name": "Architect"},
    {"id": "panel", "modelId": "analysis/panel", "type": "boundary", "className": "Record panel"},
    {"id": "navigate", "modelId": "analysis/navigate", "type": "control", "className": "Navigation"},
    {"id": "exchange", "modelId": "analysis/exchange", "type": "boundary", "className": "View exchange"},
    {"id": "selection", "modelId": "analysis/selection", "type": "control", "className": "Selection"},
    {"id": "surface", "modelId": "analysis/surface", "type": "boundary", "className": "Diagram surface"}
  ],
  "links": [
    {"id": "input", "source": "actor", "target": "panel"},
    {"id": "request", "source": "panel", "target": "navigate"},
    {"id": "change", "source": "navigate", "target": "exchange"},
    {"id": "choose", "source": "navigate", "target": "selection"},
    {"id": "show", "source": "selection", "target": "surface"}
  ],
  "messages": [
    {"id": "pick", "number": "1", "link": "input", "from": "actor", "to": "panel", "label": "Choose design"},
    {"id": "follow", "number": "1.1", "link": "request", "from": "panel", "to": "navigate", "label": "Follow Holding"},
    {"id": "offer", "number": "1.1.1", "link": "change", "from": "navigate", "to": "exchange", "label": "Offer design view"},
    {"id": "accept", "number": "1.1.2", "link": "change", "from": "exchange", "to": "navigate", "label": "View accepted"},
    {"id": "select", "number": "1.1.3", "link": "choose", "from": "navigate", "to": "selection", "label": "Select destination"},
    {"id": "reveal", "number": "1.1.3.1", "link": "show", "from": "selection", "to": "surface", "label": "Mark Holding"}
  ]
}
```

</details>

The design occurrence now represents the chosen record. Its local
identity can differ from the one in analysis. The architect can see
`quantity` on *Holding* between *Holder* and *BinType*.

| Alternative | Responsibility and observable outcome |
| --- | --- |
| 2a · No destination | Selection keeps the analysis occurrence usable. With no record, Navigation has nothing to look up. With a record but no design occurrence, Record panel can still show details. |
| 2b · Several occurrences | Occurrence index supplies distinct destinations. Record panel lets the architect choose. Navigation follows that choice even if every occurrence has the same name. |
| 4a · Refused view | [View change](#refusing-a-replacement) checks the Proposed view. If *BinType* is missing or the symbol cannot be presented, View exchange reports the reason in place of acceptance. Navigation stops before requesting selection. The analysis view, selection and record lookup remain available. |

**Special requirements.** Diagram surface must preserve the visible
connection to the association path through resizing, keeping the end
markings, name and member compartments legible. Selection keeps the
same occurrence. A plain association remains independently selectable.
The host and viewer leave the underlying model untouched.
See the [analysis checks](components/testing.md#holding-analysis).

## Project browsing

**UC-003 · Browse the BMForge use-case model.** A project may exist
without cases. A case may exist without steps. Neither condition means
that the project was unavailable.

| Class | Kind | Responsibility and information |
| --- | --- | --- |
| Case browser | Boundary | Present the case list, overview and details. Distinguish an empty project, an unavailable project and a failed overview. |
| Project opening | Control | Obtain the project once and make its snapshot available for browsing. Stop if the project cannot be read. |
| Model access | Boundary | Read the designated project from the external model and report a missing project or failed read. |
| Project snapshot | Entity | Keep the project identity, description and cases together as read at opening. |
| Use case | Entity | Supply the case identity, title, actor, goal, conditions and ordered steps. |
| Case lookup | Control | Resolve a list choice or a selected goal against the same snapshot. Keep the last details when the highlight clears. |

<details>
<summary>Analysis classes · Opening and consulting a project snapshot</summary>

```json bmuml
{
  "type": "analysis-class",
  "title": "Opening and consulting a project snapshot",
  "classes": [
    {"id": "browser", "modelId": "analysis/browser", "stereotype": "boundary", "name": "Case browser"},
    {"id": "selection", "modelId": "analysis/selection", "stereotype": "control", "name": "Selection"},
    {"id": "opening", "modelId": "analysis/opening", "stereotype": "control", "name": "Project opening"},
    {"id": "source", "modelId": "analysis/source", "stereotype": "boundary", "name": "Model access"},
    {"id": "snapshot", "modelId": "analysis/snapshot", "stereotype": "entity", "name": "Project snapshot"},
    {"id": "lookup", "modelId": "analysis/lookup", "stereotype": "control", "name": "Case lookup"},
    {"id": "record", "modelId": "analysis/record", "stereotype": "entity", "name": "Use case"}
  ],
  "relationships": [
    {"id": "begin", "type": "association", "source": "browser", "target": "opening", "label": "opens"},
    {"id": "highlight", "type": "association", "source": "browser", "target": "selection", "label": "coordinates"},
    {"id": "read", "type": "association", "source": "opening", "target": "source", "label": "requests"},
    {"id": "keep", "type": "association", "source": "opening", "target": "snapshot", "label": "retains"},
    {"id": "choose", "type": "association", "source": "browser", "target": "lookup", "label": "chooses"},
    {"id": "resolve", "type": "association", "source": "lookup", "target": "snapshot", "label": "consults"},
    {"id": "contains", "type": "composition", "source": "snapshot", "target": "record", "label": "cases", "sourceMultiplicity": "1", "targetMultiplicity": "0..*"}
  ]
}
```

</details>

### Opening a project

The architect opens the browser. Project opening asks Model access for
the project. On success a snapshot supplies both ways to inspect a case.
Reading the snapshot again during the session needs no further contact
with the model owner.

<details>
<summary>Collaboration · Open a project for read-only browsing</summary>

```json bmuml
{
  "type": "collaboration",
  "title": "Open a project for read-only browsing",
  "participants": [
    {"id": "actor", "type": "actor", "name": "Architect"},
    {"id": "browser", "modelId": "analysis/browser", "type": "boundary", "className": "Case browser"},
    {"id": "opening", "modelId": "analysis/opening", "type": "control", "className": "Project opening"},
    {"id": "source", "modelId": "analysis/source", "type": "boundary", "className": "Model access"},
    {"id": "snapshot", "modelId": "analysis/snapshot", "type": "entity", "className": "Project snapshot"}
  ],
  "links": [
    {"id": "input", "source": "actor", "target": "browser"},
    {"id": "begin", "source": "browser", "target": "opening"},
    {"id": "read", "source": "opening", "target": "source"},
    {"id": "keep", "source": "opening", "target": "snapshot"}
  ],
  "messages": [
    {"id": "m1", "number": "1", "link": "input", "from": "actor", "to": "browser", "label": "Open project"},
    {"id": "m2", "number": "1.1", "link": "begin", "from": "browser", "to": "opening", "label": "Request cases"},
    {"id": "m3", "number": "1.1.1", "link": "read", "from": "opening", "to": "source", "label": "Read project"},
    {"id": "m4", "number": "1.1.2", "link": "keep", "from": "opening", "to": "snapshot", "label": "Keep cases"},
    {"id": "m5", "number": "1.2", "link": "begin", "from": "opening", "to": "browser", "label": "Offer cases"}
  ]
}
```

</details>

For a populated project the overview first selects a case. When the
architect chooses a goal, Selection identifies its record. Case lookup
then [reads the selected case](UC-003.md#analysis). When the overview
cannot be drawn, the list can pass the case directly to Case lookup.
An empty snapshot has no first case. A failed read supplies no snapshot
and ends opening with an explanation.

**Special requirements.** Browsing never changes the external model.
A later change there becomes visible on reopening. Cases sharing an actor
must remain distinguishable even if a case and actor have the same
identifier. See [startup outcomes](UC-003.md#startup-outcomes) and
[DESK-01 through DESK-05](components/testing.md#desktop-browser).
