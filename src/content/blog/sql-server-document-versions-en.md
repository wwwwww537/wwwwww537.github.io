---
lang: en
title: "Enforce one active document revision with a filtered unique index"
desc: "A quality-management case study combining SQL Server revision constraints with review history and approval-duration metrics."
category: "Data & Backend"
tech: ["SQL Server", "ECharts", "Data Modeling", "Audit"]
archiveDate: 2023-11-14
---

Give the document and revision separate identities, then use a SQL Server filtered unique index to constrain the active revision. Review history and reports can refer to a concrete version and action.

The [quality document management project](/en/projects/quality-doc-en/) covers drafts, a three-stage review, publication, retirement, and reporting. This retrospective joins two topics that are often discussed separately: revision control and dashboard metrics. Both need to answer which state a record referred to at a particular time.

The example schema and data explain a reusable design.

## Give a document and a revision separate identities

Suppose SOP-42 revision three is active on the shop floor and revision four is under review. The detail screen may show both. A regular download should resolve the active revision, and a review link should open revision four with the attachment and notes that were available to the reviewer.

An audit record that simply says “reviewed SOP-42” becomes ambiguous after revision five goes live. Keep the revision identity, action, timestamp, before and after state, and actor role. Retired revisions are still relevant when explaining past decisions.

## Enforce activation in the database

The business rule in this example is at most one active revision per document. A SQL Server filtered unique index applies that constraint to published rows while allowing multiple drafts and retired versions.

```sql
CREATE UNIQUE INDEX UX_DocumentVersion_OnePublished
ON dbo.DocumentVersion (DocumentId)
WHERE Status = 'Published';
```

Publication should check approval, retire the previous revision, activate the next one, and record the action within one transaction. Make competing edits detectable through a revision check or database concurrency control. The client should receive an explicit result when someone else published first. If terminals need a notification, send or retry it after committing. The delivery time does not determine which revision is active in the database.

## Define the chart population

For an ECharts chart of approval time, one useful definition is the time between entering and leaving a step, grouped by its exit time. A returned request may visit a step twice. To report cumulative step time per document, aggregate by document first and label the chart accordingly.

| Case | Dashboard treatment |
| --- | --- |
| Step completed | Add the duration and one sample |
| Still waiting | Count separately and show elapsed wait where useful |
| No completed visits in the period | Display unavailable rather than an apparent zero duration |
| Returned for re-review | Count the second visit or accumulate it according to the metric definition |

Put units, sample size, and reporting period in the tooltip. The same average based on two visits or 120 visits carries different weight. A drill-down is useful when someone wants to inspect a bar’s actual population.

## Verify both the workflow and the metric

Use one active revision and two reviewed drafts to test competing publishes. Verify that one revision ends up active, the audit records still point to the right versions, and a failed publish rolls back. For the dashboard, hand-calculate a few visits that cross a reporting boundary, stay pending, and re-enter after a rejection. These cases provide a small baseline that can be checked after a workflow or reporting change.

[SQL Server filtered indexes](https://learn.microsoft.com/sql/relational-databases/indexes/create-filtered-indexes) · [ECharts datasets](https://echarts.apache.org/handbook/en/concepts/dataset/)
