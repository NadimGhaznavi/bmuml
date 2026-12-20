# UC-CHECKPOINT · Review the first BMUml candidate

[Scenarios](../README.md) · [Checkpoint 0.1.0](../../../.agents/skills/bmforge-checkpoint/references/specification.md) · [Release script](../../../scripts/new-release.sh)

## Scope and decision

The first review starts at the initial repository commit `a2373c1`. Inspect
the whole candidate, including the scaffold, [UC-001](../UC-001.md),
[graph dependency](visualization.md), [test design](testing.md) and
[installation contract](installation.md). Record the exact clean candidate
separately in the local release checkpoint after a successful review.
The scope ends at the independently usable browser library.

## Review findings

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
| Q2 · Provenance | Verify all pins with the project manager. Compare the seven original entries with `140375f`, the two additions with the source snapshot and the engine and license with their hashes. Alter a disposable copy of the engine and require a pin mismatch. |
| Q3 · Review material | Resolve repository links. Inspect the nine-page review and one-page specimen for consistent example names and directions. Match all ten acceptance IDs to the test plan. |
| Q4 · Publication | Rehearse the actual release script in an isolated Git repository with a local bare remote. Missing, invalid, iteration-only and stale records must block release. Advance the reviewed tip during confirmation and require rejection before merge. Verify a fresh fixture review permits the expected metadata, annotated tag, matching main and dev tips, and clean next branch. |
| Q5 · Library | Run the [browser and lifecycle checks](testing.md) on both scenarios. Verify a temporary installed copy in Chrome and Qt WebEngine without the source tree. Inspect original symbols, direction, narrow layout and interactive selection. |

## Evidence boundaries

The pre-commit checks passed Q1 through Q5 on Linux with Git 2.47.3 and
Python 3.13.5. Q4 used a disposable remote. Repeat the review for the
clean committed candidate and record its full ID locally. Confirm the
published tag and both branch tips independently after the release.

The [evaluation](testing.md) distinguishes Qt WebEngine compatibility from
live host integration. Self-links are outside this first collaboration
view. Impossible fixed placements return diagnostics. A successful
temporary install leaves production inventory unchanged.
