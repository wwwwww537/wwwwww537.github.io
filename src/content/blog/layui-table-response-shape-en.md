---
lang: en
title: "Fix Layui table response shape with parseData"
desc: 'An API-mapping example prompted by OneNote entries about reading table data and a LAY_TABLE_INDEX error.'
category: 'Application UI'
tech: ['Layui', 'JavaScript', 'Data Tables', 'API Integration']
archiveDate: 2022-09-12
---

Normalize the response in parseData and validate each item in data. Check pagination totals and row arrays separately before they reach the table.

My OneNote includes an entry on reading table data and the error `Cannot create property 'LAY_TABLE_INDEX' on number '200'`. That error identifies the value being processed as the number `200`. It does not establish whether the number came from a status, a count, or an array of primitive values. Inspect both the API response and the array actually passed to the table.

## Adapt responses in parseData

Suppose a sample API returns `{ status, message, result: { total, items } }`. Translate it to Layui’s `code`, `msg`, `count`, and `data` fields in one place. This adapter assumes the business success code is `200` and each row must be an object.

```js
function parseOrders(response) {
  const { status, message, result } = response ?? {};
  if (status !== 200) {
    return { code: 1, msg: message || 'Request failed', count: 0, data: [] };
  }

  const { items, total } = result ?? {};
  const hasRecordRows = Array.isArray(items) &&
    items.every(row => row !== null && typeof row === 'object' && !Array.isArray(row));

  if (!hasRecordRows || !Number.isInteger(total) || total < 0 || total < items.length) {
    return { code: 1, msg: 'Invalid table response', count: 0, data: [] };
  }

  return { code: 0, msg: '', count: total, data: items };
}
```

Set the `parseData` option on `table.render` to this function. If the endpoint intentionally returns primitive values such as station IDs, map each into an object like `{ stationId }` so the columns and row events can refer to a named field.

## Validate the list and pagination separately

`data` represents the current page, while `count` represents the total for the active filters. If a successful request produces an error in the table, check `Array.isArray(data)` and the type of its first item. Test an empty page, a total of zero, and a failed request separately.

Reference: [Layui Table documentation](https://layui.dev/docs/2/table/)
