# Project engineering instructions

This project uses **pinned BMForge Codex skills**. These are project-owned copies,
not live imports from BMForge or another application.

Use the existing local checkout at `/opt/dev/<repo>` directly for project
work. Respect the actual directory name and case. Use a different workspace
or a separate Git worktree only when the user explicitly requests it.
Do not create an isolated checkout by default. Check the repository root,
current branch and local changes before editing. Preserve unrelated work.
If the local checkout is unavailable, report that before creating a copy.

Before the first BMForge-related edit in a Codex session, run the **read-only**,
**offline** update check from the repository root:

    python3 .agents/bmforge/manage.py check --project .

If this project's policy prohibits all Git commands, use the alternative:

    python3 .agents/bmforge/manage.py verify --project .

verify checks only local pinned-skill and manager hashes, with no Git, network or
writes; it does not check whether newer upstream skills exist.

The check reads a clean local BMForge main checkout at
~/.cache/bmforge-upstream (override with BMFORGE_SOURCE or --source).
It never fetches or clones. Refresh that checkout separately with
'git pull --ff-only', outside this check. "CURRENT" means current as of the
reported cached source revision, not necessarily the newest GitHub commit.
Report available changes or an unavailable check to the user. **Do not apply
updates**, reinstall skills, or replace approved technologies without explicit
user authorization. Continue using the pinned skills unless instructed otherwise.

Read `.agents/skills/bmforge-project/SKILL.md` for architecture. Every new app
also follows the pinned `bmforge-constants`, `bmforge-localization`,
`bmforge-installation`, `bmforge-credentials`, `bmforge-up-docs` and
`bmforge-checkpoint` skills.
Start with `docs/up/README.md` and the affected scenario. Use
`.agents/skills/bmforge-up-docs/SKILL.md` for each authorized iteration.
For a workflow or term, open [USDP for agents](.agents/skills/bmforge-up-docs/references/usdp.md).
Every selected skill carries the guide locally. Use the copy in the relevant pin.
Use `.agents/skills/bmforge-checkpoint/SKILL.md` optionally after an
iteration and before every release. The full release checkpoint is mandatory.
Record a pass only for the exact clean commit reviewed. An iteration cannot
qualify. Use the UP release review to reconcile the affected scenarios,
test results and deployment evidence. Flag gaps against approved intent.
Keep project documentation current alongside the change. Edit the copies
under `docs/up/`, never the pins. A starter is unverified.
Always centralize programmatic identifiers, prepare
English localization keys from its first user-facing feature, and implement
the installation lifecycle for the actual application before the first release.
Declare credentials in credentials.json without values. Provision through
scripts/credentials.sh. Use scripts/uninstall.sh for native and container
removal. It destroys owned data and configuration. Only --decommission
also revokes owned credentials after confirmation. Preview with --check.
Add translations only when requested, never by guessing. Invoke other
components as needed.
Follow each selected skill's local
`references/specification.md` and approved module inventory. Never invent another
framework, database driver or plotting library as a shortcut.

Component selection and application-specific behaviour belong to this project's
requirements. A pinned skill is an instruction bundle, not executable app code.

For applications with more than one service, create an executable
`scripts/services` supporting `start` and `stop`. Run the application's
start/stop commands sequentially in an explicit order. Keep it simple;
no dependency awareness is required.

Implementation authorization gate: discussion, brainstorming, design and
proposed specifications do not authorize implementation. Read-only investigation
is permitted, but do not modify project files (including code, tests,
configuration or documentation), install dependencies or perform other
mutating work until the user explicitly authorizes the agreed scope.
A direct request to implement or fix counts; no magic words are required.
Once authorized, complete that scope, its tests and its changelog without
asking about every file. Pause for unapproved dependencies, architecture
or material scope expansion. Permission to implement does not authorize
commits, pushes, releases or deployments.

Follow the pinned `.agents/skills/bmforge-dl/SKILL.md` for DevLog.
Run `dl start` before every new or resumed task, including discussion, review and skill installation. Use
`dl commit` only when both commit and push are authorized, `dl merge`
for approved local merges and `dl publish` for approved releases.
Keep the release checkpoint and interactive confirmation.

For EVERY completed logical change, including small code, tests, documentation,
configuration and maintenance work, update `CHANGELOG.md` under the single
`## [Unreleased]` heading before reporting completion or committing. Do not
wait for the release. Add or refresh one `### Summary` for each meaningful
feature, fix or operational improvement, even if only one change has occurred.
Maintain one Summary heading per section. Follow the pinned
`.agents/skills/bmforge-project/references/changelog-maintenance.md` guide.

BMUml implements analysis collaborations for BMForge.
Use titled `json bmuml` fences for editable scenario diagrams. Explain
the outcomes in prose and use the local package assets to verify them.
BMUml provides the Python package referenced by the BMForge application
template. Keep the library free of a dependency on itself.
Keep rendering browser-native and offline. Use the pinned visualization
and testing
skills for changes to graph assets, layout, selection and acceptance.
Keep the distribution's Cytoscape.js and license identical to the pin.
See docs/up/UC-001.md and tests/browser.html.

For [UC-003](docs/up/UC-003.md), keep the SQL browser read-only. Keep
`bmuml_desktop`, PySide6 and PyMySQL out of the library wheel. Use
`scripts/bmuml` and the separate `scripts/desktop.py` lifecycle. Check
desktop_tests with isolated model settings, offline wheels and Qt.
Do not operate on live models or restore the retired relay workspace.

The native installer owns a library payload, its manifest and the
last-successful .deployment-version. Test with temporary destinations.
The release script synchronizes the browser and CMDB versions. Read the
pinned project's release-setup and creating-a-release references before
release work. Never re-create existing refs.
