---
lang: en
title: "Block stale approvals with SQL Server rowversion"
desc: "Use a concurrency token for approval steps and distinguish retries from someone else completing the task."
category: "Backend Engineering"
tech: ["SQL Server", "EF Core", "Concurrency"]
archiveDate: 2024-12-03
---

Two people can open the same approval while it is still pending. The first action advances the workflow, while the second page still holds an older snapshot. SQL Server rowversion lets the application detect the stale update.

## Carry the version from the read

Configure Version as a concurrency token and encode the bytes as Base64 in the read response. Validate the submitted token and give EF the original value from the client. Load the current row first to check authorization, action eligibility, and any previous result.

```csharp
db.Entry(step).Property(x => x.Version).OriginalValue = clientVersion;
step.Status = ApprovalStatus.Approved;
await db.SaveChangesAsync(cancellationToken);
```

Map the property with builder.Property(x => x.Version).IsRowVersion(). SQL Server changes its token when the row updates. It is an opaque value for comparison. Authorization and eligibility are still evaluated by the service.

## Reload after a conflict

When DbUpdateConcurrencyException occurs, reload the current state and return a response such as 409. If the same operation identifier already succeeded, retrieve its saved outcome. If someone else completed the step, show the new workflow state. Record the audit action in the same transaction as the status update.

## Reproduce it with two contexts

Load the same row through two EF contexts. Save from the first and try using the older version in the second. Verify that the second attempt conflicts and there is one workflow transition and audit record. Also test deletion between the read and write.

[EF Core concurrency](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)
