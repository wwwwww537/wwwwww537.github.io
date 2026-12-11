---
lang: en
title: "Propagate ASP.NET Core request cancellation to the query"
desc: "Pass RequestAborted through a read path and distinguish cancellation, timeout, and a committed business action."
category: "Backend Engineering"
tech: ["ASP.NET Core", "EF Core", "Async"]
archiveDate: 2025-11-05
---

A user can abandon an expense-list request by changing a filter or leaving the page. The old query can still occupy a database connection if the application ignores the disconnect. Pass ASP.NET Core’s RequestAborted along the call chain to the I/O that can observe it.

## Pass the token at execution

This read example takes the most recent requests for one owner. ID breaks ties between equal timestamps. The token goes to ToListAsync, where EF Core and the provider execute the work. Service methods between the route and database should accept and forward it.

```csharp
var rows = await db.Expenses.AsNoTracking()
    .Where(item => item.OwnerId == ownerId)
    .OrderByDescending(item => item.SubmittedAt)
    .ThenByDescending(item => item.Id)
    .Take(50)
    .ToListAsync(HttpContext.RequestAborted);
```

Where and Select build the query. Cancellation becomes relevant when it executes. Forward the token to outbound HTTP calls as well. A linked token can enforce an internal deadline while logging separately from a client disconnect.

## Respect the commit boundary

A cancelled read needs no response rendering. An approval that already committed is still complete when its caller disconnects. On return, read the saved state. Work accepted for independent background execution should use the queue or application lifetime.

## Exercise the interruption path

Add a cancellable delay in a test, start the request, and cancel it. Verify that the async path observes the cancellation. Run another request to completion and check that the interrupted one was not logged as an ordinary 500. Watch actual query time and connection use because provider cancellation may take time.

[ASP.NET Core HttpContext](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/use-http-context?view=aspnetcore-10.0)
