---
lang: en
title: "SQL Server document versions: enforce one active revision"
desc: "A data-modeling example prompted by document publishing and retirement in the quality management project."
category: "Data & Backend"
tech: ["SQL Server", "Data Modeling", "Transactions"]
pubDate: 2026-12-11
---

The quality document management project covers drafting, review, publication, and retirement. Based on that documented workflow, this example models the rule that each document can have at most one active revision.

## Store documents and revisions separately

Use DocumentId for the document and VersionId for a particular revision. Store availability on each revision, and keep retired rows as history. Review records refer to VersionId so they retain the revision the reviewer actually inspected.

## Enforce the rule with an index

The example uses Published as the active status. A filtered unique index includes only published rows. Drafts and retired revisions can coexist.

```sql
CREATE UNIQUE INDEX UX_DocumentVersion_OnePublished
ON dbo.DocumentVersion (DocumentId)
WHERE Status = 'Published';
```

Publish in a single transaction: retire the previous revision, then promote the reviewed draft. Handle uniqueness or concurrency failures by reloading the current state. The index allows zero published revisions while the first draft is being prepared.

## Check the boundaries

Create two drafts under one DocumentId. Test initial publishing, replacement, and rollback. Then run two competing publish requests and inspect the active revision and review history.

Reference: [SQL Server filtered indexes](https://learn.microsoft.com/sql/relational-databases/indexes/create-filtered-indexes)
