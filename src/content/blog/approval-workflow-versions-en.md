---
lang: en
title: "Which approval rules apply to an in-flight request?"
desc: "A design note on approval definitions and request state, prompted by the reimbursement workflow project."
category: "System Design"
tech: ["Workflows", "State Modeling", ".NET"]
pubDate: 2026-12-11
---

The reimbursement project describes branching on fields such as amount and cost center, with versioned workflows. When rules change, the system still needs to explain why an existing request took a particular path. Here is one way to model that.

## Pin a version on submission

Keep nodes and branch rules in a versioned definition. Attach the version ID to a workflow instance when its request is submitted. New submissions pick up the latest published rules. In-flight requests continue on their pinned version.

| Scenario | Version |
| --- | --- |
| A draft is submitted after a rules update | Version active at submission |
| An in-flight request advances | Pinned version |
| A batch of requests is explicitly migrated | Target version after recording the migration |

## Record decision inputs

If the amount matters, keep the evaluated amount and currency along with the matched branch or rule. Organization data can change after a decision. If reassignment is allowed, capture its reason as a separate action.

## Test across versions

Start a request on version one, then publish version two and submit an otherwise identical request. Verify both paths. Also decide explicitly whether resubmission after rejection continues the old instance or starts a new one.
