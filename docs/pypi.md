# BMUml

BMUml draws interactive UML diagrams offline. A host application supplies
the model and can follow selections across use cases, analysis classes,
collaborations, sequences, design classes, activities, components and
deployment diagrams.

```sh
python -m pip install bmuml
```

The package provides local paths for a desktop web view or a static file
server. Load the stylesheet and both scripts in order before calling
`bmuml.render` in the browser.

```python
from bmuml import ASSET_DIR, SCRIPTS, STYLESHEET

print(STYLESHEET.as_uri())
for script in SCRIPTS:
    print(script.as_uri())
```

For a browser served over HTTP, expose the CSS, JavaScript and vendor
files under `ASSET_DIR` using your application's static file handler.
The distribution includes Cytoscape.js and its license. Rendering needs
no CDN, Python service or additional Python dependencies.

Run `python -m bmuml.pages --help` to build a standalone model browser or
GitHub Pages assets from reviewed `json bmuml` diagrams in `docs/up`.
See the [build instructions](https://bmuml.osoyalce.com/pages/guide.html#project-model-browser)
and [browser API](https://bmuml.osoyalce.com/pages/guide.html).
