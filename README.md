# BMUml

BMUml will draw interactive analysis collaborations for BMForge. An architect
will be able to follow a use-case scenario, select a numbered message and
inspect its details in BMForge. BMForge owns the model and its trace links.

## Design review

The current deliverables are a design, a notation specimen and an acceptance
plan. There is no runnable renderer yet. Installation and deployment remain
disabled.

1. Read [UC-001](docs/up/UC-001.md) for the actor goal, interaction design
   and open notation decisions.
2. Compare the [vector specimen](docs/up/review/BMUml-notation.pdf) with the
   [proposed API and layout](docs/up/review/BMUml-UC-001-review.pdf).
3. Review the [Cytoscape.js 3.34.3 dependency](docs/up/components/visualization.md)
   and [browser and Qt testing plan](docs/up/components/testing.md).

The proposed library runs offline using native JavaScript. The Python and
shell scripts in this repository support project maintenance and releases.
The BMForge skills are pinned for offline development.
