"""Print an offline preview of the homepage widget. Append ?check to run its tests."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def asset(match):
    path = Path(match[1])
    if path.parent == Path("pages/dist"):
        # Resolve the same browser files that the Pages workflow stages.
        path = next(directory / path.name for directory in
                    (Path("bmuml"), Path("bmuml/vendor"), Path("demo"))
                    if (ROOT / directory / path.name).is_file())
    return (ROOT / path).as_uri()


if __name__ == "__main__":
    home = (ROOT / "index.md").read_text()
    start = home.index('<link rel="stylesheet"')
    end = home.rindex("</script>") + len("</script>")
    print("""<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BMUml gallery preview</title>
<style>
* { box-sizing: border-box }
body { margin: 16px auto; padding: 0 16px; max-width: 970px; background: #252a34; color: white }
</style>
<body>""")
    print(re.sub(r"{{ '/([^']+)' \| relative_url }}", asset, home[start:end]))
    print(f'<script defer src="{(ROOT / "tests/gallery.js").as_uri()}"></script>')
    print("</body></html>")
