---
draft: true
lang: en
title: "Approval time dashboards: define the metric before plotting"
desc: "From the quality project’s ECharts dashboard to a definition for duration, sample size, and open work."
category: "Data Visualization"
tech: ["ECharts", "Data Visualization", "Metrics"]
pubDate: 2026-12-11
---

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

Reference: [Apache ECharts datasets](https://echarts.apache.org/handbook/en/concepts/dataset/)
