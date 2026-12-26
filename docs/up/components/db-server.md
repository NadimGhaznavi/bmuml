# UC-DB-SERVER · Read a project snapshot

[UC-003](../UC-003.md) · [DB Server 0.7.0](../../../.agents/skills/bmforge-db-server/references/specification.md) · [Deployment](../UC-003.md#deployment)

## Use case

An architect opening the desktop browser needs the project description,
actors, use cases and steps to agree. BMForge owns the model and its
schema. The browser needs a read-only account. Neither browsing nor
removing the desktop application changes the external model.

## Analysis

A missing project prevents opening the browser. An existing project can
have zero cases. A case can have zero steps. These three outcomes must
remain distinct. The case ID determines which steps belong together and
their stored positions determine the order.

## Design and artifacts

1. [Startup](../../../bmuml_desktop/__main__.py) supplies the configured
   connection to [DbMgr](../../../bmuml_desktop/interface/DbMgr.py).
   [Configuration](../../../bmuml_desktop/interface/Configuration.py) reads
   the [connection settings](../../../conf/bmforge.example.json) and resolves
   the named password variable. Use a verified TCP connection with the
   configured CA or an explicit local socket. See [credentials](credentials.md).
2. [UseCaseDb.load](../../../bmuml_desktop/interface/UseCaseDb.py) starts
   one read-only transaction. It selects the project, joins cases to actors
   within that project and reads steps ordered by case and position.
   A missing project raises `LookupError`. The manager rolls back a failed
   transaction and commits a successful read.
3. The domain interface groups steps into tuples and returns a
   [UseCaseView](../../../bmuml_desktop/entity/UseCaseView.py). Startup
   closes the connection before [page rendering](../../../bmuml_desktop/interface/UseCasePage.py).
   The [selection path](../../../bmuml_desktop/ui/app.js) looks up the
   retained case locally. Relaunch to read later changes.

## Acceptance

[DESK-01 and DESK-02](testing.md#desktop-browser) separate row mapping
from the transaction and account checks. Use the [frozen fixture](../../../desktop_tests/model.sql)
only in a new, isolated database. The test that expects an UPDATE refusal
belongs exclusively to that fixture. A socket run cannot establish TLS
negotiation, certificate validation or the privileges of a live account.
