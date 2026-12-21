# UC-GITHUB-PAGES · Find a published guide

[Project scenarios](../README.md) · [bmforge-github-pages](../../../.agents/skills/bmforge-github-pages/references/specification.md) `0.1.0` · [Pin](../../../.agents/bmforge/lock.json)

The owner requested installation of the GitHub Pages skill for BMUml.
The site described below is a proposal. The [project README](../../../README.md)
remains the entry point for installation and browser API documentation.

## Use case

A reader follows a project link to a guide and can return to the home page. Missing assets or dead navigation block acceptance.

[Analysis](#analysis) · [Design](#design) · [Artifacts](#artifacts) · [Acceptance](#acceptance)

## Analysis

The project supplies its content and identity. The site connects guides and provides consistent navigation.

## Design

Use the shared Jekyll theme, a project logo, front matter and base URL aware links. Separate source review from authorized publication.

**Pinned references only** — [`_config.yml`](../../../.agents/skills/bmforge-github-pages/assets/_config.yml) · [`jekyll-gh-pages.yml`](../../../.agents/skills/bmforge-github-pages/assets/jekyll-gh-pages.yml)

## Acceptance

Follow the guide and return links, inspect the title and logo, and record live publication checks separately.

Site checks remain open until a site exists.

## Artifacts

The [skill](../../../.agents/skills/bmforge-github-pages/SKILL.md) includes
an [entry page template](../../../.agents/skills/bmforge-github-pages/assets/index.md)
and a [publishing guide](../../../.agents/skills/bmforge-github-pages/references/github-pages-publishing.md).
Run `python3 .agents/bmforge/manage.py verify --project .` to check the
installed files against the lock.
