---
lang: en
title: "Give retryable writes an HTTP idempotency contract"
desc: "Handle request replay, key reuse with a different payload, and uncertainty about an external write."
category: "System Design"
tech: ["HTTP", "Idempotency", "Retries"]
archiveDate: 2025-09-08
---

Uploads, expense submissions, and work orders can time out after the server has already acted. An idempotency key lets the client retry or ask about the same intended operation.

## Define scope and behavior

Generate a random key once for each business intent. Replays reuse it with the same business fields. Scope the key on the server by tenant, action, and caller as appropriate, and store a fingerprint of the normalized request. A changed request receives a new key.

| Stored record | Response |
| --- | --- |
| Same key and payload, complete | Return the saved result |
| Same key and payload, in progress | Report progress and a way to check again |
| Same key with changed business fields | Return a conflict and request a new key |

Check authorization on every attempt. A unique database constraint can protect against two callers claiming the same operation concurrently. If the business write and result share a database, write the result and replay record in the same transaction.

## Reconcile uncertain external outcomes

An app-level key cannot tell whether a downstream system committed after a timeout. Propagate the operation identifier when the downstream API supports it or reconcile using its business reference. Keep the result pending while it is unknown. Sending a blind second write can duplicate the action.

## Test three failure modes

Send two simultaneous requests with the same key, drop a successful response before a retry, and reuse a key with a changed amount. Verify one effect, a consistent replay, and a conflict, respectively. Document how long results remain available and what happens after cleanup.

[Stripe idempotent requests](https://docs.stripe.com/api/idempotent_requests)
