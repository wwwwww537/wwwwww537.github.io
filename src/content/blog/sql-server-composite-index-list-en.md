---
lang: en
title: "Design a SQL Server composite index around the list query"
desc: "Build an index from a controlled-document filter, sort order, and projected fields."
category: "Data & Backend"
tech: ["SQL Server", "Indexes", "Execution Plans"]
archiveDate: 2023-06-13
---

A controlled-document list often filters by department and state, then orders by last update. Begin with a concrete slow query and its common parameters. That gives an index proposal a measurable target.

## Map filters and ordering to the keys

Suppose the list uses two equality filters, then sorts on timestamp and ID. The keys first locate the filtered slice and then support its ordering. Title is a projection field, so including it can spare queries that return it an extra lookup.

```sql
CREATE INDEX IX_Documents_Department_Status_Updated
ON dbo.Documents (DepartmentId, Status, UpdatedAt DESC, DocumentId DESC)
INCLUDE (Title);
```

An entry point filtering only by status may not get the same benefit from that index. Measure which filter combinations are common and how many rows they return. Also account for index updates when document status changes frequently.

## Read plans with representative parameters

Run the query for both small and large departments. Compare logical reads, explicit sorts, and key lookup counts. Keep the parameters and actual row counts beside the measurements. The word Seek alone does not establish an improvement, and a scan can be efficient when most rows are required.

## Set a rollback criterion

Measure updates, inserts, and the original query before and after the change in a test environment. Revisit the design if gains are small and bulk updates get significantly slower. Track the same measures after deployment.

[SQL Server index design guide](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-index-design-guide)
