---
lang: en
title: "Implement EF Core keyset pagination with a timestamp and ID"
desc: "Continue an expense list using a composite cursor, including timestamp ties and an end-of-list check."
category: "Data & Backend"
tech: ["EF Core", "Pagination", "SQL Server"]
archiveDate: 2023-05-03
---

A sorted list that uses Skip and Take can shift row positions when a new entry arrives earlier in the results. For sequential browsing, carry the last displayed row’s ordering values and continue from that position.

## Use both ordering fields

The example sorts descending. The previous page ended at lastAt and lastId. If timestamps match, a lower ID belongs after the cursor.

```csharp
var page = await query
    .Where(row => row.UpdatedAt < lastAt ||
        (row.UpdatedAt == lastAt && row.Id < lastId))
    .OrderByDescending(row => row.UpdatedAt)
    .ThenByDescending(row => row.Id)
    .Take(pageSize + 1)
    .ToListAsync(cancellationToken);
```

Leave the cursor condition off for the first page. Fetch an extra row to detect more data, and derive the next cursor from the last displayed row. Associate the cursor with the active filters and reset it when they change. Keep applying authorization filters.

## Decide what stability means for the list

Keyset pagination fits sequential browsing. Jumping to an arbitrary page can still justify offset pagination. If an existing entry changes UpdatedAt, its ordering can change across requests. Use a fixed time window or a snapshot strategy when the view must represent exactly the same population across pages.

Test with several equal timestamps, insert a newer entry after reading page one, and browse to the end. Check for duplicates, missing rows, the final page, and filter changes.

[EF Core keyset pagination](https://learn.microsoft.com/en-us/ef/core/querying/pagination)
