"""Local browser resources for a pip-installed BMUml host."""

from pathlib import Path

from .constants.DBMUml import DBMUml as _metadata

__version__ = _metadata.VERSION
ASSET_DIR = Path(__file__).resolve().parent
STYLESHEET = ASSET_DIR / "bmuml.css"
# Load the graph engine before BMUml.
SCRIPTS = (ASSET_DIR / "vendor" / "cytoscape-3.34.3.min.js", ASSET_DIR / "bmuml.js")
