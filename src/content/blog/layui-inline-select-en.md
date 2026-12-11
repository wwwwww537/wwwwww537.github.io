---
draft: true
lang: en
title: 'Layui inline selects: save edits by row ID'
desc: 'A follow-up to a OneNote entry on inline selects, covering cell templates, change events, and state after a redraw.'
category: 'Application UI'
tech: ['Layui', 'JavaScript', 'Data Tables', 'Forms', 'Event Delegation']
pubDate: 2026-12-11
---

My Layui section in OneNote includes an entry about putting a select in a table cell. This standalone example uses two fixed status values and a native select. It keeps saving the edit separate from rendering the cell.

## Render the current value in the template

Use the column’s `templet` to render the control from the row data. The options in this example are fixed, and the dynamic ID is encoded before it is used in an attribute. `lay-ignore` keeps the select native. A project using Layui’s styled select can keep the same data flow and use the form rendering and selection APIs for its version.

```js
function statusCell(row) {
  const labels = { pending: 'Pending', done: 'Done' };
  const options = Object.entries(labels).map(([value, label]) =>
    `<option value="${value}"${row.status === value ? ' selected' : ''}>${label}</option>`
  );

  return `<select lay-ignore aria-label="Status"
    data-row-id="${encodeURIComponent(String(row.id))}">
    ${options.join('')}
  </select>`;
}
```

## Save with a stable identifier

Listen for `change` on a wrapper that survives a redraw. Decode `select.dataset.rowId` before submitting the change. Use the server’s state after a reload. Sorting and pagination can move a row to a different position, so use its ID in the save request.

Disable the control while saving if multiple edits should not overlap. On failure, restore the previous value and show a message. When overlapping saves are supported, ensure an older response cannot overwrite a more recent saved choice.

## Check keyboard interaction

Edit a row using Tab and the arrow keys, leave the page, then return and check the saved value. Test recovery from a failed request, repeated changes, and read-only rows. If the row itself is clickable, let native controls handle their own events.

References: [Layui Table](https://layui.dev/docs/2/table/) · [Layui Form](https://layui.dev/docs/2/form/)
