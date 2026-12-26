# UC-DL · Track project work through DevLog

[Project scenarios](../README.md) · [bmforge-dl](../../../.agents/skills/bmforge-dl/references/specification.md) `0.4.0` · [Pin](../../../.agents/bmforge/lock.json)

The owner selected DevLog for BMUml during preparation of 1.2.1 Aster.

## Use case

A maintainer asks an agent to fix a defect and later authorizes a commit
and push. The agent tracks the work without a separate reminder.

## Analysis

The maintainer controls what may be published. DevLog tracks the task.
Git owns the history and the project owns the release procedure.

## Design

Start tracking when the maintainer first raises a project task, including
discussion and review. Minimize gaps when switching tasks. Let DevLog
select or resume the task even when concurrent sessions make elapsed
time less precise.

Check the scope of every changed file.
Use the [skill](../../../.agents/skills/bmforge-dl/SKILL.md) for the
approved operation. If recording fails after Git succeeds, preserve the
commit and identify it by its full ID.

For completed work without a commit or merge, run `dl close "$description"`
with a short account of the outcome. This preserves the tracked time and
leaves Git history unchanged.

## Artifacts

[Project instructions](../../../AGENTS.md) govern authorization.
DevLog 1.0.0 started task 764 for BMUml. After the [release review](checkpoint.md),
`dl publish` invokes the [existing script](../../../scripts/new-release.sh).
The script owns the merges and atomic push. Verify the annotated tag,
remote branch tips and DevLog recording independently. If recording fails,
inspect `dl releases sync --dry-run` before recovery. Never republish a tag.

## Acceptance

In a disposable project, verify the start precedes work. Check a commit
and push, a local merge and a release separately. Include an unrelated
edit and verify it stays out of history. Interrupt recording and confirm
that recovery produces no duplicate commit or release.
