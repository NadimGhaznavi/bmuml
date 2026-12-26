# BMUml scenarios

[Library guide](../../pages/guide.md) · [USDP guide](../../.agents/skills/bmforge-up-docs/references/usdp.md)

Start with the [architecture](architecture.md) for the system boundary,
shared selection rules, implementation dependencies and deployment views.
Each scenario below explains one collaboration and links it to the
[test model](components/testing.md). The names of analysis roles describe
the existing behavior reconstructed from the application.

## Application goals

[UC-003 · Browse the BMForge use-case model](UC-003.md) covers the
read-only PySide6 executable and its independent installation.
See the [Freesia review](review-1.3.0.md).

[UC-002 · Follow a model record across diagrams](UC-002.md) covers the
library workflow from use cases through analysis, design, components and
deployment. Every view shares the same [model navigation contract](../../pages/guide.md#model-navigation).

[UC-001 · Explore a use-case realization](UC-001.md) follows an architect
from selecting a scenario through identifying the exact message behind an
arrow. The [review packet](review/BMUml-UC-001-review.pdf) and
[notation specimen](review/BMUml-notation.pdf) capture the initial proposal.

Run the [demo](../../demo/index.html) and [browser checks](../../tests/browser.html)
locally. The example model is illustrative. BMForge owns the actual model.

The [offline scenario preview](components/testing.md#scenario-diagrams)
renders the architecture and all three scenarios from editable BMUml JSON.
It checks keyboard selection across all eight diagram types.

## Shared capabilities

- [Visualization](components/visualization.md) records the graph dependency, presentation rules and source files.
- [Graphics](components/graphics.md) covers static diagrams and artwork for BMUml documentation.
- [Testing](components/testing.md) maps the goal and failure paths to required observations.
- [DevLog](components/dl.md) tracks authorized work and release tags.
- [Release checkpoint](components/checkpoint.md) defines the evidence required for publication.
- [Installation](components/installation.md) and [credentials](components/credentials.md) cover PyPI publication, pip consumers and native offline delivery.
- [Database access](components/db-server.md) explains how the desktop reads one project without owning its data.
- [GitHub Pages](components/github-pages.md) connects the interactive gallery, library guide and publishing workflow.
- [Project](components/project.md), [constants](components/constants.md), [localization](components/localization.md) and [documentation](components/up-docs.md) describe shared conventions.
