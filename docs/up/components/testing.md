# UC-TESTING · Evaluate the diagram views

[UC-001](../UC-001.md) · [UC-002](../UC-002.md) · [UC-003](../UC-003.md) · [Testing 0.3.0](../../../.agents/skills/bmforge-testing/references/specification.md) · [Graph contract](visualization.md)

## Required observations

The architect owns the notation decision. The BMUml maintainer verifies
the distribution, standalone browser and BMUml desktop experience in Qt
WebEngine. A consuming host owns resolution against its own live records.
Each target needs separate evidence. One successful run cannot settle another.

| Rule and source | Outcome | Target | Cases |
| --- | --- | --- | --- |
| V1 · Brief §§3 and 5, UC-001.A | Distinct instances, links and messages, including reverse traffic | Browser and Qt | AC-01, AC-02 |
| V2 · Brief §6, UC-001.A | Repeatable, legible layout with stable anchors | Browser and Qt | AC-03, AC-04 |
| V3 · Brief §7, UC-001.B | Exact ID and one change event from pointer, keys and programmatic selection | Browser and Qt host | AC-05, AC-06 |
| V4 · Brief §§7 and 8, UC-001.C | Atomic rejection, inert labels and no mutation | Browser and Qt | AC-07, AC-08 |
| V5 · Brief §§2 and 9, UC-001.C | Instances remain independent and usable offline | Browser and Qt | AC-09, AC-10 |

## Cases and procedures

Use the [case definitions on page 8](../review/BMUml-UC-001-review.pdf)
with the following procedures. Test both the four-participant example
and the branching fixture described in [UC-001](../UC-001.md).

1. **AC-01 and AC-02**. Trace the example in grayscale. Vary L2 from zero to
   four alternating messages. Check link count, number strings, direction
   and each hit target against the input, including 1.10 after 1.2.
2. **AC-03 and AC-04**. Compare ten layouts at each specified size with
   identical fonts and device scale. Inspect text bounds, long lines and
   fixed positions. Verify anchors during pan, zoom, resize, fit and reset.
3. **AC-05 and AC-06**. Record the host panel events when selecting L2, M2
   and M4. Use different detail values for each. Repeat with a keyboard
   and by ID. Repeating a selection must be silent. Unsubscribe and repeat.
   [AC-20](#refactor-verification) covers a resize between moving and activating focus.
4. **AC-07 and AC-08**. Start with M4 selected in a valid view. Submit one
   defect at a time. Compare diagnostics and the original view, selection,
   camera and focus. Use frozen inputs with markup-like labels and inspect
   the DOM and request log. A blank or unresponsive view fails this check.
5. **AC-09 and AC-10**. Block network access. Keep B open through 50
   render, update and destroy cycles on A. Compare each host's events
   and surfaces separately. Close both hosts and check cleanup.

## QBlue evaluation

Run the [acceptance page](../../../tests/browser.html) locally. Its
[assertions](../../../tests/browser.js) use the [demo scenarios](../../../demo/scenarios.js).
For delivery verification, install and upgrade in a temporary directory,
place demo and tests alongside the installed bmuml directory and open the
same page there. No checkout or skills are needed in the browser.

| Linux target | Automated results | Observations |
| --- | --- | --- |
| Chrome 159.0.8154.112, offline, 1× and 2× | AC-01 through AC-10 passed | No external requests or console errors. Real pointer, keyboard, wheel, drag, second diagram and rejected update also passed in the demo. |
| Qt WebEngine 6.12.0, offscreen, local base URL | AC-01 through AC-10 passed | No network requests. The offscreen platform reported GPU initialization warnings. The page rendered and handled interactions. |
| Python 3.13.5 | All eight [lifecycle tests](../../../tests/test_installation.py) passed | A deliberately damaged copy failed verification. The marker advanced only on a clean retry. |

Both browser runs exercised 360 × 640 and 1280 × 720 hosts with ten
repetitions per model and size. Text bounds were stable and disjoint.
The two-host check completed 50 cycles. Visual review of the [demo](../../../demo/index.html)
at 360 and 1440 CSS pixels confirmed the four symbol shapes, underlined
captions and opposing message arrows. In grayscale, L2 still reads as one
link with distinct exchanges. Fit gives an overview on a narrow host.
Use the opening scale to read labels.

The results cover the standalone library and its example host. Actual
BMForge trace resolution, screen reader speech and production deployment
remain untested. The release checkpoint identifies the reviewed commit.

## Model navigation

[UC-002](../UC-002.md) adds the following obligations to UC-001. The
maintainer runs the [acceptance page](../../../tests/browser.html) against
the [sample projections](../../../demo/scenarios.js) in desktop Chrome and
Qt WebEngine. The demo uses example records. The [desktop cases](#desktop-browser)
cover the subset of navigation that uses a project snapshot.

| Rule | Case | Procedure and expected observation |
| --- | --- | --- |
| V6 · Every type exposes the same two directions | AC-11 | Compare a known model key with the index, selected local ID, event and keyboard option in all eight types. Modify a returned object and check the original. Use two occurrences of one class. A lookup must never guess. Remapping a selected ID clears once. |
| V7 · Labels and anchors survive a change of pane size | AC-12 | Fit each new example twice at 1280 × 720 and 360 × 640. Compare coordinates and check text bounds. Connect one actor to three goals including the middle one. |
| V8 · An architect can distinguish a goal, role, system and analysis responsibility | AC-13 | Pick the system title and frame, a goal, an inclusion, a class, its operation and an association. Replace an inclusion with an extension. Observe each identity and the member's owner. |
| V9 · A step can be followed into design | AC-14 | Use out-of-order number strings, a signal, a self-call and a reverse reply. Inspect time order and the destination. Pick a class attribute and verify the multiplicities on a composition. |
| V10 · Choices and physical placement remain identifiable | AC-15 | Pick the negative guard, a provided interface, a node and a deployment arrow. Verify the alternative destination and which node receives which artifact. |
| V11 · Invalid updates leave the last model usable | AC-16 | Submit one defect per projection, including a member with its owner's ID and a flow out of a final node. Check the diagnostic in both indexing and update, then compare the diagram, selection events and model lookup. Use a markup-like label and an opaque key. |
| V12 · Only messages under a guard belong to its operand | AC-17 | In the route example, check that the write precedes the frame and the dashed line divides confirmation from refusal. In the suite example, check that execution and summary lie outside the loop. Compare the index, keyboard order, pointer events and host selections with each original message and model ID. |
| V13 · Guard text and messages remain distinct | AC-18 | Put a loop around a rightmost self-call before the alternatives. Use a long markup-like guard. Check its literal rendering, wrapping, frame bounds and the gap for an unguarded message. |
| V14 · A rejected fragment preserves the active occurrence | AC-19 | Select the refusal and attempt invalid updates and indexing with bad operators, counts, guards and message spans. Require diagnostics, unchanged SVG and camera, the same selected option and lookup, and no events. |
| V15 · One association class has one identity across its visible parts | [AC-21 through AC-24](#holding-design) | Follow *Holding* and its quantity between class views. Check the attachment on resize and preserve the current view when a destination fails. |

### Desktop procedure

Open the [example host](../../../demo/index.html) offline. From *Inspect
result*, choose the sequence occurrence, then its collaboration message.
Look up *Test Result* and select the prior and latest instances separately.
Follow the result into the design, the reader interface into components,
and the client into deployment. Follow *Show outcome* to the activity
and its analysis operation. Inspect *Archive run* for the no-diagram case.
Check keyboard selection and Tab exit, pointer selection, wheel zoom,
dragging and an invalid update on a second diagram.

In *Sequence · alt*, follow *Confirm change* and *Refuse change* to
their records. In *Sequence · loop*, repeat with *Look up linked cases*
and *Report observation*. Open a different view, find each record in
the host and return to the message using *Appears in*. Clear and select
again by keyboard. Verify the guard in the selected option.

### Iteration evidence

The working tree based on `eb0d9f8` on `feat/maint-0.1.1` was exercised
after a temporary install and upgrade. The demo and checks ran beside the
installed payload. The library version remains the last published version.

| Linux environment | Observation |
| --- | --- |
| Chrome 159.0.8154.112, offline, 1× and 2× | AC-01 through AC-16 passed at both scales. The desktop procedure and view switching at 1280 and 1680 pixels passed with no console errors or remote requests. |
| Qt WebEngine 6.12.0, offscreen, local base URL | AC-01 through AC-16 passed. The offscreen platform issued GPU initialization warnings. No external requests were observed. |
| Python 3.13.5 | All eight disposable installation tests passed. The Cytoscape.js and license hashes match the pin. |

A shared actor with an odd number of goals exposed a blocked association
when the system title occupied the incoming path in a narrow pane. Moving
the title to the opposite side cleared the path. AC-12 covers three goals.
Additional checks covered one through ten, cycles and parallel relationships.

These observations cover the example model and local browser runtimes.
Live BMForge record resolution and screen reader speech remain unverified.
No release review or production deployment was performed.

## Interactive presentation

**AC-25 · Distinguish selection from focus.** In the [browser checks](../../../tests/browser.js),
select *Inspect result* and advance focus without activating the next
goal. Expect a heavier amber outline on the selection and a separate
dashed cursor. Select *Show outcome* in the analysis class, then inspect
the sequence and collaboration arrows. Verify dark text on the selected
row, a silver fragment frame, and white arrows after clearing the reply.
Inspect the Cytoscape icons and arrowheads alongside the SVG labels in
the [demo](../../../demo/index.html). Use AC-03 and AC-12 to catch changes
in text measurement and AC-20 to check the cursor on resize.

On the working tree based on `62c8f0f`, Chrome 159 at 1× and 2× and
offscreen Qt WebEngine 6.12.0 passed AC-01 through AC-25. Both engines
also passed the 11 gallery examples and 36 project views. An earlier
bold instance caption prevented routing L4 in *Compare two test runs*.
Keeping instance captions at regular weight restored the link.

## Python distribution

The [installation scenario](installation.md#release-publication) requires
the same assets for pip and native consumers. Before publishing, run the
[workflow checks](../../../.github/workflows/pypi-publish.yml) in a clean
Python 3.13 environment. The [package check](../../../tests/check_distribution.py)
uses isolated mode so a checkout cannot satisfy the installed import.

| Case | Procedure and required outcome |
| --- | --- |
| PKG-01 | Run the native lifecycle tests. Change only the package version in a disposable source fixture and require rejection before the destination exists. |
| PKG-02 | Rehearse the release script against a disposable local remote. Verify that the tag, project, browser and CMDB versions advance together. Build the source archive and wheel with `python -m build` and install the wheel offline. Check both licenses, asset bytes, script order and the absence of runtime dependencies. |
| PKG-03 | Run the package check separately with a mismatched tag, an extra distribution and a changed installed vendor license. Each must fail before the upload job can run. |
| PKG-04 | Upgrade a disposable pip environment, put the browser checks and demo alongside its installed package and execute AC-01 through AC-24. Uninstall with pip and confirm the package is gone. |

### Local evidence

On the working tree based on `9356c7b`, the nine native tests passed.
The synthetic release advanced 1.0.0 to 1.0.1 using a local bare remote.
Both distributions passed strict Twine checks. Python 3.13.5 installed
and upgraded the wheel from a local directory without an index. The
three negative cases failed as expected. Chrome 159 and Qt WebEngine
6.12.0 passed all 16 cases on the pip-installed files. After pip
uninstalled BMUml, Python could no longer find the package.

The release maintainer still needs the first real tag run to verify
GitHub Actions, token authorization and the files served by PyPI.

## GitHub Pages

[UC-GITHUB-PAGES](github-pages.md) adds a documentation host for the
existing diagrams. To exercise the widget without Jekyll, run
`python3 -B tests/preview_gallery.py > /tmp/bmuml-gallery.html` from
the checkout. Open `file:///tmp/bmuml-gallery.html` for manual exploration
or append `?check` for the [browser assertions](../../../tests/gallery.js).
The [preview](../../../tests/preview_gallery.py) references local assets
and checks the gallery independently of the published theme.

| Case | Procedure and expected result |
| --- | --- |
| WEB-01 | Switch through all eight types, the two additional sequence examples and Compare runs. Check each title, input and keyboard option count. Fit must reveal all labels, including on a narrow phone. |
| WEB-02 | Follow Inspect result to Sequence, then Find result into Analysis class. Follow Test Result into both comparison instances. Switch back to Use case and click the visible Inspect result label after the extra controls disappear. Verify the selection. |
| WEB-03 | Check the YAML, main-only guards, deployment order, domain, shared theme, author, MyCount, English keys and logo. Run the staging step in a temporary directory. Compare the browser assets and licenses and test the workflow check against a missing or altered file. |
| WEB-04 | Open the guide from the homepage and follow the return link. Block Cytoscape.js or turn off JavaScript. The gallery must explain the missing prerequisite and the guide must remain accessible. |
| WEB-05 | Force overlapping positions twice and follow a record after the failed switch. See [refactor verification](#refactor-verification). |
| WEB-06 | Run `python3 -B -m unittest discover -s tests -v`. The [builder checks](../../../tests/test_pages.py) compare source ranges, local assets, GitHub links and rejected inputs. Build both modes from an installed wheel and verify that the project name, revision and paths match the selected checkout. |
| WEB-07 | Open the [local model](../../../pages/guide.md#open-a-local-model) and an offline preview of the [site page](../../../pages/model.md) with its relative asset paths. Run [the browser assertions](../../../tests/model.js) in each browser console from the first view. Expect a pass for all views, keyboard selection, search, record navigation, history, source links, failure recovery and offline loading. Repeat at phone width. |

### Local evaluation

Chrome 159 opened all 34 Markdown diagrams across six documents with
networking disabled. WEB-07 passed at 360 and 1250 CSS pixels for local
files and at 390, 960 and 1440 for a preview using the shared theme's
layout and styles. The preview substituted relative URLs and omitted
analytics. The two standalone association class JSON examples remain
part of the separate [scenario checks](#scenario-diagrams).

On Linux with Chrome 159, the working tree based on `4e80e7a` passed the
gallery checks at 320, 390, 768 and 1440 CSS pixels. A pointer offset after
leaving a multi-example view was reproduced, fixed and retested. Dense
diagrams can open in part on phones. Fit showed all labels in every view.
The preview exercised local assets with substituted site URLs and a test
layout. The GitHub build, shared theme and live domain require separate
[publication evidence](github-pages.md#acceptance).

## Desktop browser

[UC-003](../UC-003.md#acceptance) gives the command and opt-in settings.
Use a new fixture database, a SELECT-only test login, offline wheels and
temporary destinations. The desktop and library have independent installers.

| Case and obligation | Procedure and expected observation |
| --- | --- |
| DESK-01 · [Snapshot mapping](db-server.md) | In [BrowserBoundaryTests](../../../desktop_tests/test_browser.py) supply three cases with different step counts. Compare each ordered tuple, including the empty one. Round-trip markup-like data, check English keys, asset order, config rejection and pinned copies. |
| DESK-02 · [Read-only access](db-server.md) | In [BrowserDatabaseTests](../../../desktop_tests/test_browser.py) load the fixture, check one completed transaction, project data and connection settings. Expect a missing project for a SQL-like key. Require a permission error on the fixture update and an unchanged snapshot. |
| DESK-03 · [Two selection paths](../UC-003.md#analysis) | In [BrowserGuiTests](../../../desktop_tests/test_browser_gui.py) use overlapping actor and case IDs and a shared actor. Pick a second case by sidebar and return by keyboard. Compare the diagram selection, pressed button and displayed fields. Escape clears the highlight and retains the detail. |
| DESK-04 · [Startup outcomes](../UC-003.md#startup-outcomes) | Omit and then empty the page script in a [temporary asset directory](../../../desktop_tests/test_browser.py). Require page creation to fail. In [Qt](../../../desktop_tests/test_browser_gui.py) open an empty snapshot, then one with an unnamed actor. Require an empty state for the first and a field diagnostic with no diagram for the second. Read the first case and switch to the second by sidebar. |
| DESK-05 · [Deployment ownership](../UC-003.md#native-installation) | Run the [command checks](../../../desktop_tests/test_command.py) and [offline lifecycle](../../../desktop_tests/test_browser_lifecycle.py). Reject command collisions, preserve settings and the last successful marker on failure, retry and run the installed command without its source. Remove twice and compare the model. |
| DESK-06 · [Browser assets](../design.md#desktop-assets) | Refuse incomplete source assets before copying and detect damage during cleanup before recording success. See [refactor verification](#refactor-verification). |

## Scenario diagrams

From the repository root run
`python3 -B -m tests.preview_scenarios > /tmp/bmuml-scenarios.html`
and open the file in a desktop browser. The [preview](../../../tests/preview_scenarios.py)
reads the [architecture](../architecture.md), [analysis model](../analysis.md),
[design model](../design.md), every `UC-*.md` and the two
[inventory examples](../design.md#association-class-input) directly.
It loads this checkout’s package assets. Choose a title in the index to
inspect a view. Each heading should report PASS.

- **UP-01** Compare the scenario ownership view with
  [UC-001.A](../UC-001.md#uc-001a--follow-a-scenario). Each link and
  message names both endpoints. A message references exactly one link.
- **UP-02** The preview steps through each sequence with Arrow Down and
  Enter. Expect the selected message IDs in input order and the guard
  on every alternative. Compare the branches with the prose. Missing
  details preserve M4, invalid replacements preserve the previous scene
  and only a valid projection reveals a new occurrence in [UC-002](../UC-002.md).
- **UP-03** Follow each [architect goal](../architecture.md#use-cases)
  to its analysis collaboration. Check that the viewer identifies M4,
  the host offers both occurrences and the desktop reads the chosen case
  locally. Compare the design views with the linked owners. Across all
  views the preview checks the option count and one event per keyboard
  choice against the source IDs, model IDs, labels and guards.
- **UP-04** Compare [library delivery](../architecture.md#deployment)
  with [desktop delivery](../UC-003.md#deployment). Only the desktop
  needs database access. Follow the startup branches for a failed read,
  empty result, ready diagram and rendering failure. A rendered activity
  diagram establishes the notation. DESK-01–05 exercise the application.

### Association class scenario

**UP-07 · Follow Holding.** Trace the [Architect's second goal](../architecture.md#use-cases)
to [UC-002.A](../UC-002.md#uc-002a--follow-an-association-class).
Compare the activity guards with the numbered flow and alternatives.
With no destination the architect stays in analysis. One or more
destinations permit an explicit choice. A valid view reveals *Holding*
in design. A refusal preserves the working selection. The yard and
driver belong to the inventory example and have no actor links.

Compare the example with figures 14-27 through 14-29 in the UML
reference cited in UC-002.A. With unique ends, changing three bins to
four preserves the link. A second holder of the same bin type gives
a different link. A holder can also have no link to that type. Check
that the path and class box refer to one element and that the agreed
keyboard behavior is identified as a BMUml choice.

On the working tree based on `60e0a01`, the three goals and these three
outcomes matched the scenario. Chrome 159 and offscreen Qt WebEngine
6.12.0 rendered all 28 diagrams and passed the keyboard checks at
1440 × 960 and 640 × 960. Qt reported graphics initialization warnings.
That review covered the activity. [AC-21 through AC-24](#holding-design)
exercise the notation in both class views.

### Analysis model

**UP-05 · Check the collaborations against the classes.** Start from the
[shared class view](../architecture.md#analysis) and the three
[package views](../analysis.md#scope-and-packages). For each collaboration,
match every non-actor participant to its class by `modelId`. Compare the
class name and stereotype, even when a class occurs in more than one view.
An actor communicates through a boundary. For each internal link, find
an association between its classes in either direction. Compare each
message's sender and receiver with the endpoints of its named link.

Read the paired flows for each use case. A refused replacement leaves M4
selected. Choosing the prior result distinguishes two occurrences of the
same record. Opening a project and then changing cases requires one
snapshot. Compare the alternatives with AC-07, AC-11, AC-16 and DESK-02–04.
These checks of the model complement the executable acceptance cases.

**Observed on the Linux working tree based on `7528722`.** The four
analysis class diagrams identified 16 distinct classes. Across six
collaborations all 22 non-actor participants matched their class, all 16
internal links matched an association and all 29 messages used the
endpoints of their links. The actor links all reached boundaries.
The full preview of 22 diagrams passed rendering and keyboard checks at
1440 × 960 and 640 × 960 in headless Chrome 159 and offscreen Qt WebEngine
6.12.0. Qt reported graphics initialization warnings. This review used
local project data only.

#### Holding analysis

**UP-08 · Check the realization of UC-002.A.** Read the
[class view](../analysis.md#association-class-identity) alongside the
[agreed interaction](../UC-002.md#uc-002a--follow-an-association-class).
Repeat UP-05 with the additional specialization and both collaborations.

1. In [Selecting Holding](../analysis.md#selecting-holding), substitute
   the class box for the path. The same occurrence answers both choices.
   Choosing `quantity` changes the answer to a member with that owner.
   The attachment contributes no destination.
2. In [Following Holding](../analysis.md#following-holding), compare
   two depictions with two parts of one depiction. Only the former can
   yield two destinations. Without a destination the analysis view stays
   usable. Substitute a missing *BinType* for a valid destination.
   Refusal replaces acceptance and ends the exchange before selection.

On the Linux working tree based on `d13d920`, the five analysis class
views identified 17 distinct classes. In eight collaborations, all 31
non-actor participants matched their class and stereotype, 23 internal
links matched class associations, all eight actor links reached boundaries
and all 41 messages followed their named links. Chrome 159 and offscreen
Qt WebEngine 6.12.0 passed rendering and keyboard checks for 31 diagrams
at 1440 × 960 and 640 × 960. Qt reported graphics initialization warnings.
These checks exercise the documentation diagrams. See the
[feature tests](#holding-design) for rendering and interaction.

### Design model

**UP-06 · Trace responsibilities through a design realization.** For each
row in the [design model](../design.md), locate its roles in the
[analysis model](../analysis.md). Check who accepts a request, which
state changes before the reply and what stays usable after a refusal.
Read the sequences beside the implementation. An accurate diagram can
describe a defect. The preview checks the diagram, while the following
procedures check the application.

#### Holding design

**UP-09 · Review the [UC-002.A design](../design.md#association-classes).**
Trace the [whole and member choices](../analysis.md#selecting-holding)
to the model and scene, then trace the [view change](../analysis.md#following-holding)
to its three possible outcomes. Only the successful branch may request
selection in the destination.

| Input | Expected keyboard order | Expected mapped IDs in reference order |
| --- | --- | --- |
| [Analysis](../examples/holding-analysis.json) | h, t, aHolding, aQty | aHolding, aQty |
| [Design](../examples/holding-design.json) | dHolding, dQty, dAdjust, holder, binType | dHolding, dQty |

**Design review on the working tree based on `2bbeb13`.** Both JSON
examples parsed. A separate inspection confirmed unique IDs, resolvable
ends, the two `0..*` markings and matching record keys for *Holding*
and *quantity* across views. The design input declares its ends after
the association class. Both sequences matched the intended branch
order. Chrome 159 and offscreen Qt WebEngine 6.12.0 passed the rendering
and keyboard checks for all 34 documentation diagrams at 1440 × 960 and
640 × 960. Qt reported graphics initialization warnings.

**Before implementation.** In Chrome, BMUml 1.3.0 `references` reported
`UNSUPPORTED_TYPE` at `classes[2].type` in analysis and
`classes[0].type` in design. The [browser suite](../../../tests/browser.js)
now exercises both inputs.

| Case | Procedure and expected result |
| --- | --- |
| AC-21 · Identity | Open both inputs and compare keyboard order and mapped IDs with the table. Select path, title and attachment in turn. Expect one event for the owner. Select rows by pointer and keyboard. Verify each member and owner, including the unmapped operation. Inspect both path and box highlights. |
| AC-22 · Geometry | Try all three name placements. Add a parallel association and an ordinary relationship to the box. Fit, pan, zoom and resize between 1280 × 720 and 360 × 640. Check that the dashed segment joins the box border to the interior of the correct clipped path, including a bend or diagonal. Inspect end markings, headings, compartments, hit targets, selection and pending focus. |
| AC-23 · Navigation | Follow *Holding* and its attribute in both directions. Repeat with two occurrences of the same record. Require an explicit choice for ambiguous matches. Changing only name placement preserves selection. Replacing the selected occurrence with an ordinary class clears it once. |
| AC-24 · Refusal | With a valid selection, apply the [invalid inputs](../design.md#validation-and-layout) to indexing, rendering and replacement. Compare error code and field. A well-formed but unplaceable example must index successfully and fail only at layout. Verify the previous selection, focus, camera, lookup and event count. Recheck ordinary class diagrams with AC-11 through AC-16 and resize with AC-20. |

**Issue #2 verification.** On the Linux working tree based on `097d749`,
Chrome 159 and offscreen Qt WebEngine 6.12.0 passed AC-01 through AC-24.
Both engines rendered all 36 scenario diagrams and verified keyboard
order at 1440 × 960 and 640 × 960. All 11 gallery examples passed at
both widths and in Chrome at 390 and 320 pixels. Qt reported graphics
initialization warnings.

In the [offline demo](../../../demo/index.html), Chrome followed
`aHolding` to `dHolding` and `dQty` back to `aQty`. Selecting `dAdjust`
offered no destination. Both demo inputs matched the editable examples.
The nine library and 22 desktop tests passed using temporary destinations,
offline wheels and an isolated MariaDB fixture.

#### Implementation review at 5fd3dfe

These targeted checks used temporary fixtures on Linux. They are
reproduction procedures for the [review findings](../design.md#implementation-review).
The runtime code was unchanged.

**DESK-06 · Incomplete library payload — failed.** Use the isolated
[desktop lifecycle setup](../../../desktop_tests/test_browser_lifecycle.py)
with a private MariaDB socket, a SELECT-only fixture login, offline wheels
and temporary command and installation directories. Verify the installed
renderer exists. In the disposable source only, omit `bmuml/bmuml.js`
and change the desktop version constant. Preview the upgrade, run it,
inspect the marker and file, and run the installed command with `--check`.
The candidate should be rejected and the old marker preserved.

The 1.3.0 baseline had a renderer. Both upgrade steps accepted the
incomplete candidate. The marker advanced to the synthetic version
9.9.9, the renderer was absent and the installed check still exited 0.
In a separate in-memory check with a substitute model reader, an empty
renderer, missing engine and missing library stylesheet each returned 0.
Missing desktop page files produced exit 1. The separate native library
installer was outside this failure path.

**WEB-05 · Rejected destination — failed.** In a temporary
[gallery preview](../../../tests/preview_gallery.py) set the first two
participants of the simple collaboration to the same fixed position
before gallery indexing. Start on *Inspect result*, choose Collaboration
and retry. Expect a diagnostic with the previous view, selection,
controls and navigation intact. Repeat without the conflict.

Chrome and Qt lost the gallery diagram on the conflicting switch. Qt
reported `CONFLICT` then `DESTROYED` on retry. The unmodified switch
kept one diagram mounted. As a control, the same conflicting description
returned nine references, then failed `update` on a separate handle.
M4 remained selected and its record still resolved to M4. The distinction
locates the failure in the gallery's handoff between views.

**Pending keyboard choice · AC-06 follow-up, decision open.** In the
simple collaboration at 900 pixels wide, select M2. Move the active option
to M3 with Arrow Down. Resize to 600 pixels and wait for the old option
nodes to be replaced. Compare the active option, selection and events
before and after Enter. Chrome and Qt WebEngine returned the active
option to M2. Enter emitted no new selection. An earlier Chrome probe
using only a timer reported M3, but did not establish that redraw had
finished. Check the option replacement directly.
The subsequent [focus decision](../design.md#focus-after-resize) is
covered by AC-20 below.

**Baseline checks.** Headless Chrome 159 and offscreen Qt WebEngine
6.12.0 rendered all 27 project diagrams with keyboard checks at 1440 × 960
and 640 × 960. AC-01 through AC-19 passed in both engines. The normal
Chrome gallery checks passed across 11 examples. Python 3.13.5 passed
nine library tests and 20 desktop tests with offline wheels and a private
MariaDB socket. Qt reported graphics initialization warnings. The suites
do not exercise the three targeted conditions above. No production
installation, published site or live project was tested.

#### Refactor verification

Working tree based on `5e0d90a`. The three targeted checks reproduced
the original failures before the fixes.

| Case | Procedure and result |
| --- | --- |
| DESK-06 | [Installer tests](../../../desktop_tests/test_command.py) omit the renderer on first install and omit or empty each required asset on upgrade. Both preview and application refused before changing the destination. [Page tests](../../../desktop_tests/test_browser.py) rejected missing and empty library assets. In the [offline lifecycle](../../../desktop_tests/test_browser_lifecycle.py), emptying the installed renderer during cleanup failed the launcher check and preserved the version marker. A clean retry succeeded. |
| WEB-05 | The [gallery test](../../../tests/gallery.js) gave two participants one fixed position. Both attempts reported `CONFLICT`, retained the same diagram, selection, controls, legend and data, and discarded the temporary elements. Following the next record succeeded and cleared the error. The pointer still hit the visible label after the variant buttons disappeared. |
| AC-20 | The [browser test](../../../tests/browser.js) selected M2, moved to M3, resized from 900 to 600 pixels and observed the SVG redraw. M3 stayed visible and active, M2 stayed selected and Enter emitted M3 once. A later model replacement reset focus to the retained selection. |

Chrome 159 and offscreen Qt WebEngine 6.12.0 passed AC-01 through AC-20,
the 11-example gallery and all 27 diagrams. Both engines checked the
gallery and diagrams at 640 and 1440 pixels wide. Chrome also checked
the gallery at 320 and 390 pixels. Qt reported graphics initialization
warnings. Python 3.13.5 passed 9 library tests and 22 desktop tests
with offline wheels, temporary destinations and a private MariaDB socket.
These checks cover local assets and disposable data only.

### Model review on the 1.3.0 codebase

On the Linux working tree based on `feb31f7`, the architecture and three
scenarios contained 16 views across eight diagram types. The review
compared their responsibilities and alternatives with the source paths
above. The following checks used local files and disposable installations.

| Target | Observed result |
| --- | --- |
| Headless Chrome 159 and offscreen Qt WebEngine 6.12.0 | All 16 views rendered and passed keyboard checks at 1440 × 960 and 640 × 960. The browser acceptance page passed AC-01 through AC-19 in both engines. Qt reported graphics initialization warnings. |
| Python 3.13.5 | Nine native library tests passed. The local vendor files matched the visualization pin. |
| Desktop with MariaDB 11.8.9, a private socket and offline wheels | All 20 tests passed, including DESK-01–05. The fixture account could read the project and could not update it. The sidebar remained usable after an invalid overview. |

This run did not exercise a live model, TCP certificates, spoken output,
published packages or a production deployment. It is separate from the
[release checkpoint](checkpoint.md).

### BMForge 0.35.0 iteration

On Linux with Chrome 159, the working tree based on `adaefab` passed the
four project previews, the browser suite and the 11-example gallery at
1440 × 960. The four views in the pinned USDP guide, example and starter
also rendered with the local library. The initial class view failed to
render with nine relationships. Typed attributes now carry the endpoint
references. General routing for that dense graph remains unverified.

All nine lifecycle tests passed in temporary directories, including
preservation of an unrelated virtual environment marker across upgrade
and removal. WEB-03 passed with a simulated build directory, including
rejection of an altered script. The guide links and theme settings were
checked in source. The release maintainer still needs to verify the
[rendered theme and live site](github-pages.md#acceptance) after publication.
