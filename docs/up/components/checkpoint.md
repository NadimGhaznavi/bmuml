# UC-CHECKPOINT · Review BMUml releases

[Scenarios](../README.md) · [Checkpoint 0.2.0](../../../.agents/skills/bmforge-checkpoint/references/specification.md) · [Release script](../../../scripts/new-release.sh)

## 1.6.0

Review the [project model browser](github-pages.md) since `v1.5.0`.
For UC-002, the browser indexes the reviewed Markdown at build and
uses the library's reference and selection contract at runtime.
[WEB-06 and WEB-07](testing.md#github-pages) cover the publication
boundary and navigation. The installed wheel must build both modes.
BMForge also exercised its own 11 views with a development wheel.

Keep Q1 through Q5 and WEB-01 through WEB-05. The separate demo and
gallery test illustrative records, the scenario preview also covers two
JSON examples, and the new browser tests the real document order and
source locations. UC-001 rendering and UC-003 desktop access are unchanged.
Retain the installed renderer, lifecycle, Qt and isolated database checks
for those callers. No test dependencies or cases were retired.

Record the clean candidate and results locally. Verify the published
wheel, Pages build, deployed revision, Git refs and DevLog separately.
Other projects own their adoption and deployment decisions.

## 1.5.0 Oak

Review the [interactive presentation](visualization.md#interactive-presentation)
since `v1.4.0` on `feat/maint-1.4.1`. The library owns the toolbar and
both drawing layers. The gallery defers to the toolbar for hover and
focus. Keep the packaged stylesheet and renderer together in each host.
The engine, public API, model data and desktop SQL contract are unchanged.

Use Q1 through Q5 below. [AC-25](testing.md#interactive-presentation)
checks the visual states for UC-001 and UC-002. Keep the existing routing,
selection and rejection cases to detect layout failures after font changes.
The gallery, offline examples and UC-003 Qt tests exercise different host
styles and navigation. Retain the disposable database, offline wheels and
native ownership checks to verify delivery independently of rendering.
No cases or dependencies were retired.

Record the exact candidate and rerun results in the local checkpoint.
Check Git refs, DevLog, Pages and PyPI after publication. Production
installation and live model adoption remain separate decisions.

## 1.4.0 Elm

Review the changes since `v1.3.0` on `feat/maint-1.3.1`. The
[project model](../README.md) now connects all three goals to design,
deployment inputs and tests. Use Q1 through Q5 below and the
[test model](testing.md) for the exact clean candidate.

| Outcome | Review and disposition |
| --- | --- |
| [Explore a collaboration](../UC-001.md) | The keyboard cursor survives layout changes independently of selection. Keep AC-20 alongside the original interaction and teardown cases. They exercise different points in the diagram lifetime. |
| [Follow a model record](../UC-002.md) | AC-21 through AC-24 cover [association classes](testing.md#holding-design). Keep the editable JSON for the preview and the equivalent data for the offline demo. Compare the two and follow both the owner and its quantity. A cyclic placement dependency returns `NO_SPACE` and leaves the previous view usable. |
| [Switch gallery views](github-pages.md) | WEB-01 through WEB-05 check the host controls, asset staging, fallback and recovery after a failed replacement. Library tests alone cannot observe the surrounding controls. |
| [Browse a snapshot](../UC-003.md) | Keep separate installer and page checks. One protects the destination before copying and the other detects damaged installed files. Exercise the launcher, offline wheels, Qt and a read-only account on a disposable database. SQL behaviour is unchanged. |
| [Distribute the library](installation.md) | Retain native ownership checks and PKG-01 through PKG-04. The wheel excludes the desktop and its dependencies. Compare the bundled engine and license with the pin. All 13 skills still need their offline references. |

The rehearsal at `990eb4d` rejected invalid and stale records and a
candidate change during confirmation. A fresh fixture produced matching
versions, an annotated tag, aligned branches and a clean `feat/maint-1.4.1`.
The native upgrade and installed wheel checks passed, including rejection
of an incorrect tag, extra distribution and altered license. No tests or
fixture dependencies were retired. Record the final candidate ID and
rerun results in the local release checkpoint. Verify Git refs, DevLog,
PyPI and Pages separately after publication. Live model adoption and
installation on production hosts remain separate decisions.

## 1.3.0 Freesia

The [Freesia review](../review-1.3.0.md) covers the [desktop browser](../UC-003.md),
its separate installer and the library distribution boundary. See the
[desktop cases](testing.md#desktop-browser) for current regression coverage.
The rehearsal and subsequent model checks are iteration evidence only.

## 1.2.1 Aster

Review the [Pages theme](github-pages.md), [scenario views](testing.md#scenario-diagrams),
[native footprint](installation.md) and [DevLog workflow](dl.md) since
`v1.2.0`. The browser library and vendor assets remain unchanged.
Run Q1 through Q5 with all twelve pins, the package and website checks
and UP-01 and UP-02. Rehearse `1.2.1 Aster` and `feat/maint-1.2.2`.
Record results against the clean candidate in the local checkpoint.
Verify remote refs and DevLog recording separately after publication.

## 1.2.0 Vermilion

Review all work after `v1.1.1`. The [graphics pin and logo](graphics.md)
and [GitHub Pages site](github-pages.md) support documentation. The
gallery shares [UC-002](../UC-002.md) examples with the offline demo.
Keep the demo independent of the site and the distributable graph assets
independent of the skill. The new workflow stages those assets from the
checkout. The library, native payload and credentials remain unchanged.

The [library guide](../../../pages/guide.md) now owns the installation
and browser reference formerly in the README. Check the package links,
both publishing triggers and the exclusion of tooling from Pages.
Run Q1 through Q5 with all eleven pins, AC-01 through AC-19,
[PKG-01 through PKG-04](testing.md#python-distribution) and
[WEB-01 through WEB-04](testing.md#github-pages). Rehearse the requested
1.2.0 version, Vermilion codename and next branch `feat/maint-1.2.1`.
Record the exact clean
commit and its results in the local checkpoint only. GitHub publication,
live HTTPS, PyPI delivery and BMForge host integration are separate checks.

## 1.1.1 Umber

Review the [GitHub Pages pin](github-pages.md) and the
[sequence fragments](../UC-002.md) against `v1.1.0`. Verify that the
new pin adds only offline resources and no active Pages workflow.
Keep frame geometry separate from message identity so existing sequence
models, keyboard order and host navigation still work.

Run Q1 through Q5 below, including all ten pins, AC-01 through AC-19
and [PKG-01 through PKG-04](testing.md#python-distribution). Use the local
checkpoint for the exact committed candidate and results. The BMForge
integrator owns the subsequent UP-06 check in the live host.

## 1.0.0 Red

Review the full change from `v0.1.0` to the clean feature commit identified
by the local release checkpoint. [UC-002](../UC-002.md) adds seven views
and model navigation. [UC-001](../UC-001.md) retains the collaboration
contract. Both use the same validation, selection and camera controls.
Keep separate layout rules for object links, structural relationships
and ordered lifelines. Each has different routing and hit targets.

The demo now supplies each legend as plain text. Removed the obsolete
style for its former arrow markup. The host still owns model data and
destination choices. The [installation payload](installation.md), nine
pins, vendor bytes, license and empty credentials declaration are unchanged.
No new runtime or service is required.

### Candidate evidence

On Linux, the feature build at `1ede857` passed Q1 through Q5 below.
The [acceptance plan](testing.md#model-navigation) extends the original
ten cases to sixteen. All passed on a temporary install and upgrade
in offline Chrome 159 at 1× and 2× and Qt WebEngine 6.12.0. Desktop
navigation and all eight Python lifecycle tests passed. The isolated
1.0.0 rehearsal rejected invalid and changed candidates before merge
and verified the annotated tag, versions, codename and branch tips.

Repeat Q1 through Q5 after cleanup. Only the local checkpoint records
the final reviewed commit. Verify the published Git refs separately.
Live BMForge model integration, screen reader speech and production
deployment remain outside this standalone library review.

## 0.1.0 QBlue

### Scope and decision

The first review starts at the initial repository commit `a2373c1`. Inspect
the whole candidate, including the scaffold, [UC-001](../UC-001.md),
[graph dependency](visualization.md), [test design](testing.md) and
[installation contract](installation.md). Record the exact clean candidate
separately in the local release checkpoint after a successful review.
The scope ends at the independently usable browser library.

### Review findings

- Retain the shared guides in each skill. Each pin must work offline.
  The distribution needs its own byte-identical copies of the pinned engine and license.
  Loading reference code directly from another checkout would undermine offline use.
- Keep one authoritative record of the dependency hashes in the graph contract.
  The original PDFs preserve the reviewed proposal. The live scenario pages
  document skill adoption and distinguish plans from observations.
- Removed the unused service and virtual environment paths, and the
  duplicate ownership write. The installer checks every delivered file
  before recording success. Interrupted upgrades can require a retry.
- Corrected routes that crossed participants and gave the second demo
  a measurable host. Verified independent selection and teardown. No
  abandoned renderer, trial configuration or new service remains.
- Keep the standalone runtime free of Python dependencies. The release
  script synchronizes its version with the CMDB metadata.

## Verification procedures

| Case | Required outcome and procedure |
| --- | --- |
| Q1 · Project | Parse the project Python files, check executable shell scripts with `bash -n`, verify the empty credential declaration and check CMDB metadata for BMUml. Inspect the unreleased summary. |
| Q2 · Provenance | Verify all pins with the project manager. Compare the seven original entries with `140375f`, subsequent additions with the source snapshot and the engine and license with their hashes. Alter a disposable copy of the engine and require a pin mismatch. |
| Q3 · Review material | Resolve repository links. Check example names and directions in the original review and specimen. Match the original ten cases and all subsequent acceptance IDs to the current plan and executable checks. |
| Q4 · Publication | Rehearse the actual release script in an isolated Git repository with a local bare remote. Missing, invalid, iteration-only and stale records must block release. Advance the reviewed tip during confirmation and require rejection before merge. Verify a fresh fixture review permits the expected metadata, annotated tag, matching main and dev tips, and clean next branch. |
| Q5 · Library | Run the [browser and lifecycle checks](testing.md) across all supported views. Verify a temporary installed copy in Chrome and Qt WebEngine without the source tree. Inspect symbols, direction, layout and desktop navigation. |

## First release evidence boundaries

The pre-commit checks passed Q1 through Q5 on Linux with Git 2.47.3 and
Python 3.13.5. Q4 used a disposable remote. Repeat the review for the
clean committed candidate and record its full ID locally. Confirm the
published tag and both branch tips independently after the release.

The [evaluation](testing.md) distinguishes Qt WebEngine compatibility from
live host integration. Self-links are outside this first collaboration
view. Impossible fixed placements return diagnostics. A successful
temporary install leaves production inventory unchanged.
