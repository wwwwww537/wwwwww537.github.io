---
lang: en
title: "Make PDA scan synchronization retry-safe"
desc: "A case study that brings Framework7 and Layui notes into the warehouse flow, from PDA scans to retries and posting confirmation."
category: "Project Retrospectives"
tech: ["Framework7", "SAP", "Offline Sync", "Warehouse"]
archiveDate: 2021-04-22
---

Track scanning, application acceptance, and SAP posting as distinct stages. The PDA can keep recording on a weak connection while operators see which actions still need confirmation.

The [material replenishment project](/en/projects/material-pull-en/) has two interfaces. Staff use handheld PDAs for scanning, picking, and stock handling, while a PC interface shows progress and reports. Inventory and orders also synchronize with SAP. My older OneNote entries cover Framework7 page events and Layui row selection. Together, they raise a more useful question: **after a scan, which system can say the job finished?**

The April 2021 Framework7 entries provide the timeframe for this retrospective. The states and identifiers below are examples for reasoning about the workflow and testing it.

## Make the result clear on both terminals

Consider an operator moving a box from location A to location B. A successful barcode read identifies an input. The application still needs to check the task, batch, quantity, and location. On a weak connection, the PDA can save the operation locally and tell the operator what is pending. The final confirmation depends on where inventory is posted.

| Stage | PDA shows | What the back office can see |
| --- | --- | --- |
| Input complete and saved locally | Recorded, pending sync | The last confirmed state |
| Accepted by the app, external posting pending | Sync in progress | A traceable pending posting |
| Confirmed by SAP | Complete | Confirmed quantity and posting result |
| Rejected or uncertain | A reason and recovery action | An exception and its latest attempt |

Marking the task complete immediately after the scan gives the PDA and office different stories when posting fails. The distinctions are more informative than a single colored status.

## Give retries a stable operation ID

When the PDA records an operation, assign a stable ID such as `scan-481`. If a request times out, the device cannot tell whether it never arrived, the reply was lost after a successful save, or external posting is still pending. Retry with the original ID. The backend can return the known result or continue work on the original record.

Two genuine scan operations can have the same barcode and still represent two boxes, so each needs a separate ID. Also, app-level deduplication protects the local record. If an external posting times out, reconcile against the business reference and external receipt before posting again. Keep the status visible while that check is pending.

## Scope events and selections to their owners

Re-entering a Framework7 detail page can create a fresh DOM node. Bind page-scoped listeners in `pageInit` and clean them up in `pageBeforeRemove`. For a scanner event registered globally, define which active page consumes it, so a hidden detail view cannot process the same scan twice.

On the PC, reloading or sorting a table can move a task to a different row. Carry selection and pending status by task ID. Restore the intersection with the current page for cross-page selection, or clear the count on pagination for page-scoped actions. A disabled checkbox communicates availability, while the submitted records still need to be checked against current state.

## Test the workflow end to end

1. Scan online and trace the PDA, back-office record, and external confirmation.
2. Lose the response after a successful save, resend the same ID, and confirm there is one operation.
3. Scan two boxes while offline and reconnect. Check order, quantities, and any conflicts.
4. Return to the detail page repeatedly while refreshing and sorting the PC table. Check action counts and record IDs.
5. Simulate a saved application record with an unknown external result and verify that the operator sees a traceable recovery state.

These cases give warehouse testers a concrete way to compare the handset, the office, and the external receipt.

[Framework7 View and page events](https://framework7.io/docs/view)
