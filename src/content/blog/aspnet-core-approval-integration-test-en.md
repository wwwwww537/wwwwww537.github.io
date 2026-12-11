---
lang: en
title: "Test atomic approval and audit writes in ASP.NET Core"
desc: "Verify workflow state, audit history, and rollback through HTTP using a real relational database."
category: "Engineering Testing"
tech: ["ASP.NET Core", "Integration Testing", "SQL Server"]
archiveDate: 2025-07-10
---

A service can pass unit tests and still return approval success without advancing its task, or leave an audit entry behind after a rollback. An HTTP-to-database integration test can check that these effects agree.

## Exercise the database behavior you rely on

Start the app with WebApplicationFactory, replace external notifications, and use a temporary database. Test SQL Server-specific constraints, transactions, or rowversion against the same engine. A test authentication handler can supply the designated role without replacing the application’s authorization decisions.

| Case | Observable result |
| --- | --- |
| Valid approval | HTTP success, next step, one new audit entry |
| Audit insert fails | Failure response and task at the old step |
| Retry with the same operation ID | Previous result and unchanged audit count |
| Stale version after reassignment | Conflict or denial, latest state preserved |

Introduce a controlled audit failure. Query the results in a fresh context rather than depending on objects tracked by the context that processed the request.

## Give tests distinct records

Use distinct business references and task IDs. Clean up only the records owned by the test or give parallel tests separate databases. A recording notification substitute can verify one notification on success and none before a rolled-back action commits.

Check the HTTP result, persisted state, and audit entry as a group. Add a denied-role case so a later change to middleware or endpoint configuration does not go unnoticed.

[ASP.NET Core integration tests](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0)
