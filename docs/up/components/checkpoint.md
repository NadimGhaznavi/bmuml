# UC-CHECKPOINT · Review the first BMUml candidate

[Scenarios](../README.md) · [Checkpoint 0.1.0](../../../.agents/skills/bmforge-checkpoint/references/specification.md) · [Release script](../../../scripts/new-release.sh)

## Scope and decision

The first review starts at the initial repository commit `a2373c1`. Inspect
the whole candidate, including the scaffold, [UC-001](../UC-001.md),
[graph dependency](visualization.md), [test design](testing.md) and
[installation contract](installation.md). Record the exact clean candidate
separately in the local release checkpoint after a successful review.
Publishing a design cannot certify a runnable library.

## Review findings

- Retain the shared guides in each skill. Each pin must work offline.
  The minified JavaScript and license belong to a pinned reference.
  Loading reference code directly from another checkout would undermine offline use.
- Keep one authoritative record of the dependency hashes in the graph contract.
  The original PDFs preserve the reviewed proposal. The live scenario pages
  document skill adoption and distinguish plans from observations.
- Keep the generated lifecycle entry points disabled until a real payload
  can be installed and verified. No application secrets, services or listeners
  are required for the design. No abandoned renderer or trial configuration
  was found.

## Verification procedures

| Case | Required outcome and procedure |
| --- | --- |
| Q1 · Project | Parse the project Python files, check executable shell scripts with `bash -n`, verify the empty credential declaration and check CMDB metadata for BMUml. Inspect the unreleased summary. |
| Q2 · Provenance | Verify all pins with the project manager. Compare the seven original entries with `140375f`, the two additions with the source snapshot and the engine and license with their hashes. Alter a disposable copy of the engine and require a pin mismatch. |
| Q3 · Review material | Resolve repository links. Inspect the nine-page review and one-page specimen for consistent example names and directions. Match all ten acceptance IDs to the test plan. |
| Q4 · Publication | Rehearse the actual release script in an isolated Git repository with a local bare remote. Missing, invalid, iteration-only and stale records must block release. Advance the reviewed tip during confirmation and require rejection before merge. Verify a fresh fixture review permits the expected metadata, annotated tag, matching main and dev tips, and clean next branch. |

## Evidence boundaries

The working-tree review on Linux with Git 2.47.3 and Python 3.13.5 passed
Q1 through Q4 using a disposable remote for Q4. Repeat these checks for
the exact committed candidate. The rehearsal neither publishes the project
nor establishes runtime behavior. Confirm publication independently against
the real remote.

The three lifecycle previews refused with “Deployment is not configured”.
A working library release still requires a real payload, successful lifecycle
tests and the browser and Qt observations in the [test plan](testing.md).
There is no deployment evidence.
