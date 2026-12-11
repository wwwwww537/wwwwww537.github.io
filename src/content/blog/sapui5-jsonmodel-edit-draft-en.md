---
lang: en
title: "Isolate SAPUI5 form drafts with a named JSONModel"
desc: "Separate the expense snapshot, editable draft, and server response in an edit dialog."
category: "Interface Engineering"
tech: ["SAPUI5", "JSONModel", "Forms"]
archiveDate: 2024-04-09
---

Binding an expense editor directly to the displayed details object can change the visible data before anything is saved. That also makes cancel difficult. Use a named JSONModel for the dialog draft and update the read view after a successful response.

## Build a draft from editable fields

On opening the editor, pick editable fields, copy nested items, and retain the request ID and concurrency version. In this controller fragment, JSONModel is imported from sap/ui/model/json/JSONModel.

```js
const draft = {
  id: expense.id,
  version: expense.version,
  summary: expense.summary,
  lines: expense.lines.map(line => ({
    id: line.id, amount: line.amount, purpose: line.purpose
  }))
};
this.getView().setModel(new JSONModel(draft), "draft");
```

Bind an input to draft>/summary and row controls to their contexts under draft>/lines. Copy editable properties from deeper objects when needed. A shallow spread can still share nested references with the source.

## Commit only what is needed

Construct the request from the ID, version, and editable fields. Keep the draft on validation errors so the user can fix it. On a conflict, reload the latest details and let the user inspect the changes. Refresh the read view from the server result on success, and clear the draft when editing ends.

## Verify cancel and competing edits

Change a line, cancel, and check that the list and read view still show the saved values. Reopen against fresh data and switch to another expense without carrying across old errors or fields. In two sessions, edit the same expense and verify that a stale write receives an understandable conflict.

[OpenUI5 JSONModel source](https://github.com/SAP/openui5/blob/master/src/sap.ui.core/src/sap/ui/model/json/JSONModel.js)
