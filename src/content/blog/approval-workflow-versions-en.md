---
lang: en
title: "Pin approval rule versions for in-flight expenses"
desc: "A reimbursement retrospective on versioned routing, audit history, and tests for resubmission and competing approvals."
category: "System Design"
tech: [".NET", "SAPUI5", "Workflows", "State Modeling"]
archiveDate: 2024-08-21
---

Pin the workflow definition when a request is submitted and record the evaluated branch in its history. A later rule change can then take effect without making old decisions ambiguous.

The [reimbursement project](/en/projects/reimbursement-en/) supports different approval routes for travel and office expenses, with branches based on fields such as amount, cost center, and requester role. An interesting case comes after a rule update. Old requests are still moving, finance needs to explain an earlier decision, and the administrator is already looking at a newer configuration.

This is a retrospective based on the project. Amounts, version numbers, and states below are illustrative.

## Separate definitions, instances, and actions

A definition contains nodes, transitions, conditions, and a version. The request contains amounts, attachments, and business data. A running instance links them and stores the bound definition version and current step. Submissions, approvals, returns, and reassignments can each produce an action recording who did what, when, and how the step changed.

A SAPUI5 detail screen can use this model to separate upcoming actions from history. The server still checks eligibility against the instance’s current state when an action arrives. The screen can use the order of returned events to explain the history.

## Preserve the reason for an earlier route

Suppose an example rule changes from requiring finance review above 5,000 to requiring it at 3,000 or above. An expense for 4,000 submitted under the old rules took a different path from an equivalent new request. Keeping the pinned version, amount, currency, and matched condition makes the previous decision explainable.

| Operation | Rule version |
| --- | --- |
| Submit a draft after a rules update | Version active at submission |
| Advance an in-flight request | Bound definition version |
| Change an amount and resubmit after rejection | Resume or create a linked instance according to policy |
| Explicitly migrate a group of requests | Record the reason, source and target versions, and step mapping |

People and reporting structures can change while a definition stays the same. A history entry can keep the assignee or role used at the time. If an administrator reassigns the work, make that a separately recorded action.

## Treat retry and concurrency as distinct cases

A slow mobile response can lead someone to approve twice. The screen can disable the button while a request runs, but the backend needs an operation ID or task-state guard to make retry safe. Two eligible approvers acting at the same time are a different issue. Check the current step and instance revision and return the latest state when a competing action made a request stale.

Consider committing the action record together with the state update. Notifications can be sent or retried afterward. Separate timestamps make it easier to see whether a delay came from approval or notification delivery.

## Run a small set of realistic cases

Use one 4,000 request on the old rules and one on the new rules, then a request exactly at the threshold. Test rejection and resubmission, action availability after reassignment, repeated submission of one approval, and competing approvals. Check that the action history, current step, inbox, and notifications all agree on the result.
