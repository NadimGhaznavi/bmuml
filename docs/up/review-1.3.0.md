# Freesia · BMUml 1.3.0

[UC-003](UC-003.md) brings the BMForge SQL browser to BMUml after
v1.2.1. The architect retired the separate relay workspace. The desktop
reads one snapshot and closes the connection before starting Qt. BMForge
retains the model. No application imports BMForge or mounts its checkout.

Keep the library installer and desktop installer separate. Each owns a
different destination, command inventory and successful version marker.
The desktop uses this release's own renderer. Its dependencies and test
fixture stay outside the library distribution. The installation mechanics
retain their original 0.3.0 provenance. Refreshing guidance does not certify
a retrofit of the existing installers to 0.5.0.

The offline check found updates to all twelve pins. The manager and pins
now use BMForge v0.36.4 (`9908680`). DB Server supplies the canonical
manager required by the browser. The project scenarios remain editable.
No global skill installation changed.

The Linux rehearsal passed 19 desktop tests with a private MariaDB socket,
offscreen Qt, offline wheels and disposable installation paths. Nine library
tests, browser acceptance and scenario rendering passed. A source archive
and its installed wheel passed the distribution check with the pre-release
metadata. Repeat on the clean candidate before recording the checkpoint.
The tag triggers PyPI publication. Deployment, live database adoption and
removal of earlier BMForge installations remain separate.
