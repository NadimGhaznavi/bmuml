---
title: "Interactive UML diagrams"
layout: single
lang: en
locale: en-US
language_name: English
translation_key: bmuml-home
permalink: /
---

**BMUml** draws eight kinds of UML diagram in your browser.
Explore the same test result from the architect’s first request to
the server that stores it.

[Explore the BMUml project model]({{ '/pages/model.html' | relative_url }}){: .btn}

Under the diagram, choose **Sequence · Request** to follow the
highlighted goal into the exchange of messages.

<link rel="stylesheet" href="{{ '/pages/dist/bmuml.css' | relative_url }}">
<link rel="stylesheet" href="{{ '/pages/gallery.css' | relative_url }}">

<div id="gallery" hidden>
  <div id="kinds" role="group" aria-label="Diagram type">
    <button type="button" data-kind="use-case">
      <svg viewBox="0 0 36 28" aria-hidden="true"><circle cx="6" cy="6" r="3"/><path d="M6 9v9l-4 7m4-7 4 7M1 13h10l8-5m-8 5 8 7"/><ellipse cx="26" cy="7" rx="8" ry="4"/><ellipse cx="26" cy="21" rx="8" ry="4"/></svg>
      Use case
    </button>
    <button type="button" data-kind="analysis-class">
      <svg viewBox="0 0 36 28" aria-hidden="true"><circle cx="18" cy="8" r="6"/><circle cx="7" cy="21" r="5"/><circle cx="29" cy="21" r="5"/><path d="m21 1-4 1 2 4m-5 7-4 4m12-4 4 4M24 26h10"/></svg>
      Analysis class
    </button>
    <button type="button" data-kind="sequence">
      <svg viewBox="0 0 36 28" aria-hidden="true"><path d="M2 2h10v6H2zM24 2h10v6H24zM7 14h21l-4-3m4 3-4 3m5 4H8l4-3m-4 3 4 3"/><path stroke-dasharray="2 3" d="M7 9v17M29 9v17"/></svg>
      Sequence
    </button>
    <button type="button" data-kind="design-class">
      <svg viewBox="0 0 36 28" aria-hidden="true"><path d="M5 2h26v24H5zM5 10h26M5 18h26M14 6h8M9 14h8M9 22h12"/></svg>
      Design class
    </button>
    <button type="button" data-kind="activity">
      <svg viewBox="0 0 36 28" aria-hidden="true"><circle cx="4" cy="14" r="2.5" fill="currentColor"/><path d="M7 14h4l6-6 6 6-6 6-6-6m6-6V5h9m-9 15v3h9"/><rect x="26" y="2" width="9" height="6" rx="3"/><rect x="26" y="20" width="9" height="6" rx="3"/></svg>
      Activity
    </button>
    <button type="button" data-kind="component">
      <svg viewBox="0 0 36 28" aria-hidden="true"><path d="M6 7V3h17v22H6v-4m0-9v4M2 7h8v5H2zm0 9h8v5H2zm21-2h5"/><circle cx="31.5" cy="14" r="3.5"/></svg>
      Component
    </button>
    <button type="button" data-kind="deployment">
      <svg viewBox="0 0 36 28" aria-hidden="true"><path d="M4 8h21v18H4zM4 8l7-6h21v18l-7 6m0-18 7-6M10 14h9v6h-9z"/></svg>
      Deployment
    </button>
    <button type="button" data-kind="collaboration">
      <svg viewBox="0 0 36 28" aria-hidden="true"><path d="M12 2h12v7H12zM1 19h12v7H1zm22 0h12v7H23zM15 9 7 19m14-10 8 10m-16 4h10m-7-6h5l-2-2"/></svg>
      Collaboration
    </button>
  </div>
  <div id="examples" class="gallery-examples" role="group" aria-label="Example"></div>
  <div id="diagram" class="gallery-canvas"></div>
  <div id="gallery-diagnostic" role="alert"></div>
  <div id="legend"></div>
  <div id="inspection" aria-live="polite"></div>
  <div id="occurrences" role="group" aria-label="Follow this record"></div>
  <details>
    <summary>View diagram data</summary>
    <pre><code id="view-data"></code></pre>
  </details>
</div>
<div id="gallery-error">The interactive examples need JavaScript and the BMUml browser files. The library guide includes example code.</div>

<script defer src="{{ '/pages/dist/cytoscape-3.34.3.min.js' | relative_url }}"></script>
<script defer src="{{ '/pages/dist/bmuml.js' | relative_url }}"></script>
<script defer src="{{ '/pages/dist/scenarios.js' | relative_url }}"></script>
<script defer src="{{ '/pages/gallery.js' | relative_url }}"></script>

Drag to pan or use **Fit** to see the whole diagram. With the diagram
focused, use the arrow keys to move, **Enter** to select and **Esc** to clear.

## Use BMUml in your project

[Library guide]({{ '/pages/guide.html' | relative_url }}){: .btn}

The guide covers
installation, a first diagram and the JavaScript API. The examples run
with local browser files and need no connection to BMForge.

[Source and examples](https://github.com/NadimGhaznavi/bmuml) ·
[Changelog](https://github.com/NadimGhaznavi/bmuml/blob/main/CHANGELOG.md) ·
[BMUml license]({{ '/pages/dist/bmuml-LICENSE.txt' | relative_url }}) ·
[Cytoscape.js license]({{ '/pages/dist/cytoscape-LICENSE' | relative_url }})
