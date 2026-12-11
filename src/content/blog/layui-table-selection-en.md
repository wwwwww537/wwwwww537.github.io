---
lang: en
title: "Track Layui table selection by stable record ID"
desc: 'A note on managing selection, pagination, sorting, and bulk actions in a Layui data table.'
category: 'Application UI'
tech: ['Layui', 'JavaScript', 'Data Tables']
archiveDate: 2022-04-18
---

Key selection by record ID so it survives sorting, pagination, and redraws. Recheck eligibility when building the action payload.

An older note suggested finding a Layui row by its `data-index` and disabling its checkbox. That works against the rendered row at that moment. After sorting or reloading, that same position can belong to a different record.

## Express eligibility in the data

Give every row a stable `id` and a `selectable` field. Render the checkbox state from `selectable`, and check the same rule when constructing a bulk-action request.

This example uses `table.checkStatus(id)` to read selected rows from the configured table instance. It applies when the action only submits the rows currently selected in that instance.

```js
function getSelectedIds(table, tableId) {
  const { data } = table.checkStatus(tableId);
  return [...new Set(
    data.filter((row) => row.selectable).map((row) => row.id)
  )];
}
```

## Set expectations across pages

For current-page selection, clear the selection when the user switches pages and keep the count and button wording scoped to that page. For cross-page selection, track record IDs in an application-level `Set`. Restore the intersection of the visible page and that set, and decide when a new query should reset it.

The API should revalidate the submitted IDs against the current record state. A record can become ineligible between the user selecting it and submitting the bulk action.

## Verify sorting, pagination, and select all

Start with three example rows, one of them ineligible. Select one of the eligible rows, change the sort order or reload, and inspect the selected IDs. Check that select all skips the disabled row and that pagination follows the selection rules the interface communicates.

Reference: [Layui Table documentation](https://layui.dev/docs/2/table/)
