---
lang: en
title: "Define approval-duration metrics for an ECharts dashboard"
desc: "From the quality project’s ECharts dashboard to a definition for duration, sample size, and open work."
category: "Data Visualization"
tech: ["ECharts", "Data Visualization", "Metrics"]
archiveDate: 2023-10-16
---

Report duration with units, sample size, and a reporting window. The example groups completed visits by exit time and counts open work separately.

The quality management project describes an ECharts dashboard for average time spent at approval steps. A useful chart makes the population behind each bar visible.

## Time one visit to a step

In this example, duration runs from entry to exit. Group records into reporting periods according to completion time. If a request returns to the same step, count it as a second visit. For total time per request at each step, aggregate by request first.

| Step | Completed visits | Pending | Mean duration |
| --- | ---: | ---: | ---: |
| Review | 12 | 3 | 2.4 hours |
| Approval | 5 | 2 | 4.1 hours |

These are sample figures. Open visits have no exit time yet, so report the pending count and elapsed wait separately. When there are no completed visits, show the mean as unavailable.

## Include the sample size in the tooltip

Label the axis in hours and include sample size alongside mean duration. If a few long-running cases pull the mean upward, add a median or percentile and state the reporting period, time zone, and inclusion rules.
## Add a percentile for long-running work

A few long visits can pull the mean up. P90 represents the duration at or below which roughly 90 percent of completed visits fell. SQL Server interpolates between observations for PERCENTILE_CONT, so the result may not be the duration of an individual visit.

```sql
SELECT DISTINCT StepName,
    PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY DurationMinutes)
        OVER (PARTITION BY StepName) AS P90Minutes
FROM #CompletedVisits;
```

Populate CompletedVisits using the active time filter before computing percentiles. ECharts can use the step name as the category and show mean and P90 as separate series. Small samples make the percentile sensitive to individual requests, so show the sample count beside it.

[Apache ECharts datasets](https://echarts.apache.org/handbook/en/concepts/dataset/) · [SQL Server PERCENTILE_CONT](https://learn.microsoft.com/en-us/sql/t-sql/functions/percentile-cont-transact-sql)
