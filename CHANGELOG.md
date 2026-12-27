# Changelog

## [Unreleased]

## [1.6.0] - 2026-12-27 @ 03:44

### Summary

Readers can explore BMUml’s own UP diagrams on GitHub Pages or open the
same interactive model offline. Other projects can build either view
from their reviewed Markdown files with the Python package.

### Added

- Added a project model browser with scenario search, keyboard navigation,
  links between occurrences of each model record and source line ranges
  for the displayed revision. The example gallery remains separate.
- Added `python -m bmuml.pages` to package selected diagrams, local assets
  and licenses. The Pages workflow builds the six reviewed documents
  and checks that raw documentation and desktop settings stay out.

## [1.5.0] - 2026-12-26 @ 18:13

### Summary

All eight interactive UML views now use Bear & Moose colours and typography.
Amber highlights mark the selection while a dashed outline tracks keyboard focus.

### Changed

- Applied the shared palette to diagram controls, symbols, labels, connections
  and arrowheads. Class members use a solid highlight when selected.
  The gallery leaves the renderer's toolbar hover and focus styles intact.
- Added browser checks for diagram colours, caption weight and the
  distinction between keyboard focus, selected items and related elements.

## [1.4.0] - 2026-12-26 @ 09:25

### Summary

Architects can follow association classes and their members between
analysis and design diagrams. Resizing preserves keyboard focus, failed
gallery changes keep the current view, and desktop upgrades reject
incomplete browser assets before changing the installation.

### Fixed

- Preserve keyboard focus independently of selection during redraw. Enter
  selects the focused item even after the diagram changes size.
- Prepare the next gallery example before retiring the previous diagram.
  A layout error leaves the selection, navigation and controls available.
- Check the desktop and library assets before copying files. Run the
  installed launcher against the final payload before recording success.

### Added

- Added UML association classes to both class views
  ([#2](https://github.com/NadimGhaznavi/bmuml/issues/2)). The association
  path and box select one occurrence. Attributes and operations remain
  individually selectable. The dashed attachment follows the routed path
  as the diagram changes size. The offline demo lets you follow *Holding*
  and its quantity between the two inventory views.
- Traced selection of an association class and its members through the
  analysis model. Two collaborations show how an architect identifies
  *Holding* and follows it to a chosen design occurrence.
- Documented how an architect would follow the *Holding* association
  class from analysis to design, including unavailable and invalid
  destinations ([#2](https://github.com/NadimGhaznavi/bmuml/issues/2)).
  Clarified UML identity and default uniqueness and distinguished them
  from the agreed keyboard behavior.
- Mapped the analysis classes to working interfaces and state owners in
  the design model. Documented how to reproduce incomplete desktop upgrades,
  failed gallery switches and a change of keyboard focus during resize.
- Connected 16 analysis classes across six collaborations. The new views
  explain how the viewer refuses a broken replacement, how an architect
  selects one of several occurrences and how the browser opens a project.
- Documented the shared architecture, analysis collaborations, record
  identity, desktop snapshot and delivery paths. Linked the desktop
  acceptance cases to the tests and their local results.
- Extended the offline preview to check keyboard selection across all eight
  diagram types. Added checks for missing and empty desktop scripts and
  sidebar navigation when the overview fails.

### Changed

- Linked the Elm release checks to all three use cases, the 36 editable
  diagrams and the separate desktop, native and Python package checks.
- Updated the DevLog skill and project notes for BMForge v0.39.4 to clarify
  when tracking starts and how concurrent sessions affect time estimates.
- Refreshed the pinned skills, manager and component documentation for
  BMForge v0.39.3. Synced the desktop database helper’s version marker
  with the canonical 0.7.0 template. Database behavior is unchanged.

## [1.3.0] - 2026-12-23 @ 03:02

### Summary

Architects can browse the BMForge model with BMUml's read-only desktop
application. Library users keep the same dependency-free Python package.

### Added

- Moved the SQL browser, UI, configuration example and installation checks
  into BMUml. Added `scripts/bmuml`, a separate desktop installer and
  UC-003 with an isolated model fixture. The example uses BMUml’s CA path.
  Excluded the retired relay mode.
- Checked that the distributed library excludes the desktop package.

### Changed

- Refreshed the 12 existing BMForge pins and manager from v0.36.4 and
  pinned DB Server for the migrated canonical database manager.

## [1.2.1] - 2026-12-21 @ 16:52

### Summary

The gallery adopts the Bear & Moose theme. Maintainers can open BMUml’s
own scenario diagrams with the same library used by the examples.

### Added

- Pinned the `bmforge-dl` skill at 0.1.0 for tracking authorized work and publishing releases
  through the existing checkpoint and release script.

### Changed

- Refreshed all 11 pinned skills and the manager from BMForge 0.35.0
  (`a3ffd1210119`).
- Switched GitHub Pages to bmtheme, removed duplicate branding and made
  guide links work under a site prefix.
- Converted four scenario diagrams to editable BMUml JSON and added
  offline checks for their message order and alternative outcomes.
- Documented the BMForge Python consumer pin and checked that native
  installs and upgrades leave Python environments alone.

## [1.2.0] - 2026-12-20 @ 20:05

### Summary

The BMUml site pairs a live diagram gallery with a library guide.
Maintainers can also prepare static diagrams offline using Bear & Moose templates.

### Added

- Pinned `bmforge-graphics` 0.1.0 and linked its SVG templates and
  composition tool from the project scenarios.
- Added a GitHub Pages site for `bmuml.osoyalce.com` with a neon Bear &
  Moose logo and a publishing workflow restricted to `main`.
- Made all eight diagram types and 11 examples interactive on the homepage,
  with links between records and the input data for each view.
- Moved installation instructions and the browser API from the README to
  the library guide. The README now links directly to the project site.
- Added an offline gallery preview and tests for pointer selection,
  navigation between diagrams and multiple instances of one record.
  The Pages workflow checks the generated pages and assets before upload.

## [1.1.1] - 2026-12-20 @ 19:40

### Summary

Sequence diagrams now show which replies are alternatives and which
messages repeat. Readers can still follow each message to its model
record. Maintainers can also use BMForge’s GitHub Pages resources offline.

### Added

- Added guarded `alt` and `loop` frames, two offline examples and checks
  for message navigation and invalid updates ([#1](https://github.com/NadimGhaznavi/bmuml/issues/1)).
- Pinned `bmforge-github-pages` 0.1.0 and linked its project scenario
  from the documentation index.

## [1.1.0] - 2026-12-20 @ 19:16

### Summary

Release tags now trigger a GitHub Actions workflow that builds and verifies
BMUml for PyPI. Python applications can load the offline assets from their
own environment.

### Added

- Packaged the browser library, stylesheet, pinned Cytoscape.js and licenses
  with Python paths for the stylesheet and scripts in load order.
- Added a native install check and regression test for mismatched Python
  package and CMDB versions.
- Added a separate PyPI upload job that receives the tested wheel and
  source archive only after version, asset and license checks pass.
- Documented pip installation, desktop resource paths and how to verify
  PyPI publication independently of the Git release.

## [1.0.0] - 2026-12-20 @ 18:59

### Summary

Architects can explore eight kinds of UML diagram offline. They can follow
a selection to a USDP record and find every occurrence of that record,
including multiple instances of one class.

### Added

- Added use-case diagrams with actors, a system boundary, associations,
  inclusion, extension and generalization.
- Added analysis classes with boundary, control and entity roles, ordered
  sequence messages, and design classes with selectable members.
- Added activity diagrams with guarded flows, component diagrams with
  interfaces and deployment diagrams with nodes and artifacts.
- Connected the offline examples through one browsable sample model with
  direct links to each diagram occurrence and a way back to the selected record.
- Added optional model IDs to selection events, a reference list for
  unopened views and lookup by model ID. Missing or ambiguous matches
  leave the selection intact.
- Extended the offline acceptance page to check all diagram types, shared
  actors, repeated records and rejected updates at two pane sizes.
- Documented the supported notation, host API, BMForge use-case mapping
  and desktop navigation workflow in UC-002.

### Changed

- Extended the release review to cover all eight diagram types and
  removed obsolete styling from the demo legend.

## [0.1.0] - 2026-12-20 @ 18:28

### Summary

Architects can explore a BMForge analysis collaboration offline, follow
numbered messages in both directions and select an individual exchange to
see its details.

### Added

- Built a browser-native JavaScript library with original UML symbols,
  named and anonymous instances, links, messages and folded notes.
- Added automatic and fixed positioning, zoom, pan, keyboard navigation
  and selection events with the caller's identifiers.
- Added two standalone example scenarios and browser checks for view
  replacement, input errors, isolated lifetimes and offline operation.
- Packaged Cytoscape.js 3.34.3 locally with its license and added a verified
  library-only install, upgrade and uninstall procedure.
- Pinned nine BMForge skills and documented UC-001, its notation, design
  decisions, test cases and release review.
