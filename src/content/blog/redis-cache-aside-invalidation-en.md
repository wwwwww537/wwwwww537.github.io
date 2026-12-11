---
lang: en
title: "Redis cache-aside: commit data before invalidating its key"
desc: "A read-heavy dictionary example covering invalidation order, TTL, and stale fills under concurrency."
category: "Backend Engineering"
tech: ["Redis", "Caching", "Consistency"]
archiveDate: 2025-03-10
---

Department settings and lookup dictionaries often change infrequently and are read repeatedly. A cache-aside read checks Redis, loads from the database on a miss, and fills the cache with a TTL. The write path determines how quickly readers see a change.

## Commit before deleting the stale key

Commit the database transaction, then delete the cached key. Deleting first allows a reader to refill the cache with the old value while the transaction is still open. Treat invalidation as retryable and observable. Keep a TTL so a lost invalidation does not leave old data indefinitely.

If multiple applications share Redis, include tenant and data kind in the key. If the cached value has already been filtered by permissions, scope the key to that audience or cache the shared dictionary and apply authorization separately.

## Account for stale fills

A reader can obtain the old data, then fill Redis after a writer commits and invalidates it. A short TTL bounds that window where the business tolerates stale data. For reads requiring immediate visibility, read from the source on the critical path or use a version check that rejects earlier cache fills.

Popular keys expiring together can also overload the database. Jitter TTLs modestly and consider combining identical in-process misses. Keep the database fallback usable with bounded cache timeouts.

## Check failure behavior

Test normal invalidation, failed deletion, and an unavailable cache. Reproduce a stale fill with two requests and confirm the tolerated window. Observe cache hit rate, load-through count, invalidation retries, and database latency together.

[Microsoft Azure Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside)
