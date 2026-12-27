# UC-GITHUB-PAGES · Explore BMUml diagrams

[Project scenarios](../README.md) · [bmforge-github-pages](../../../.agents/skills/bmforge-github-pages/references/specification.md) `0.2.0` · [Pin](../../../.agents/bmforge/lock.json)

## Use case

The owner requested a GitHub Pages showcase at
[bmuml.osoyalce.com](https://bmuml.osoyalce.com), a neon logo in the
BMDynIP style and a short [README](../../../README.md) linking to it.
A reader explores all eight diagram types, follows an element to another
view and opens the guide to build a diagram. The guide and return link
must remain usable even if the interactive example cannot load.

For [UC-002](../UC-002.md), a reader opens **Project model**, chooses
a goal and inspects the corresponding scenario. The reader follows a
selected record to another view, checks the revision and locates the
source lines. An architect without a site can do this from local files.

## Design

The gallery uses the [offline examples](../../../demo/scenarios.js) and
the [library](../../../bmuml/bmuml.js) from the same revision. As in
[UC-002](../UC-002.md), the host indexes references and lets readers
choose an occurrence. The two Test Result instances have distinct links.
The gallery renders each candidate at its intended position with any new
variant controls in place. A failed layout leaves the active diagram and
controls usable. A successful switch retires the previous handle and
keeps pointer targets aligned with their labels.

The [builder](../../../bmuml/pages.py) reads the named Markdown files
in order. It exports titled BMUml fences, source paths and line ranges.
The project owner reviews the complete set of diagram fields for publication.
The [host](../../../bmuml/browser.js) groups diagrams by source document
and indexes `bmuml.references` by exact model key. The document path, fence
line and local ID identify a destination within a revision. A use case with
a matching document name also leads to the scenario. The desktop reader
and its database settings play no part in this flow.

The [workflow](../../../.github/workflows/jekyll-gh-pages.yml) stages
the browser library, stylesheet, Cytoscape.js, both licenses and sample data
in `pages/dist/`. It builds the separate [project model](../../../pages/model.md)
under `pages/model/` from architecture, UC-001 through UC-003, analysis
and design. Jekyll builds the root and the workflow checks the pages
and asset bytes before uploading. Pushes to `main` and manual runs on
`main` can deploy. The [PyPI workflow](../../../.github/workflows/pypi-publish.yml)
runs separately on release tags.

## Artifacts

- [Gallery](../../../index.md), [controls](../../../pages/gallery.js), [gallery styles](../../../pages/gallery.css) and [library guide](../../../pages/guide.md)
- [Site configuration](../../../_config.yml), [navigation](../../../_data/navigation.yml), [domain](../../../CNAME) and [logo](graphics.md#bmuml-logo)
- [Publishing guide](../../../.agents/skills/bmforge-github-pages/references/github-pages-publishing.md)

## Acceptance

See the [gallery and project model checks](testing.md#github-pages) for local evidence.
After an authorized publication the maintainer must verify the build and
deployment jobs, custom domain and HTTPS, the bmtheme stylesheet, masthead logo and favicon,
keyboard access, button contrast, the responsive author profile, the gallery,
the model and its revision links, the guide on desktop and mobile, and
the `bmuml` MyCount site identifier.
