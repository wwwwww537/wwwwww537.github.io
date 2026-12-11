---
lang: zh
title: "ECharts 审批耗时看板的统计口径"
desc: "从质量文件项目的 ECharts 看板出发，整理平均耗时、样本量和未完成记录的处理。"
category: "数据可视化"
tech: ["ECharts", "数据可视化", "指标口径"]
archiveDate: 2023-10-16
---

审批耗时看板应同时给出单位、样本数和统计区间。下文用完成时间归组，并让仍在等待的任务单独计数。

质量文件项目的公开说明写到用 ECharts 观察各个审批节点的平均停留时长。图表容易配置，比较难的是让读图的人清楚每根柱子算了什么。

## 用节点的一次进入和离开计时

演示口径取一次进入时间到离开时间，按完成时间分进统计周期。某个工单退回后再次进入节点，会形成第二条节点记录。若业务想衡量每张单据在该节点的累计等待，则先按单据汇总，再计算统计值。

| 节点 | 已完成停留次数 | 待处理数 | 平均耗时 |
| --- | ---: | ---: | ---: |
| 审核 | 12 | 3 | 2.4 小时 |
| 批准 | 5 | 2 | 4.1 小时 |

上表是演示数据。未完成记录没有离开时间，可单独显示待处理数和当前已等待时长。没有完成样本的均值可以显示为「暂无数据」。

## 让提示框带上样本量

纵轴标明小时，提示框同时显示平均耗时与样本数。样本较少时可以保留实际数字，并在读图时说明。若少数长尾单据拉高了均值，可以加中位数或分位数，但要说明统计周期、时区和取舍。
## 用分位数看复杂单据

平均耗时容易被少数长尾单据拉高。图表可增加 P90，表示大约九成已完成的停留时长在这个值或以下。SQL Server 的 PERCENTILE_CONT 会在两个样本位置之间插值，因此 P90 可能不是某一条的实际时长。

```sql
SELECT DISTINCT StepName,
    PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY DurationMinutes)
        OVER (PARTITION BY StepName) AS P90Minutes
FROM #CompletedVisits;
```

先按选定统计期把已完成记录放进 CompletedVisits，再算分位数，避免把历史数据混入本期指标。ECharts 用节点名作为维度，均值、P90 作两组系列。小样本的分位数敏感，可以照常展示样本量并解释场景。

[Apache ECharts 数据集](https://echarts.apache.org/handbook/en/concepts/dataset/) · [SQL Server PERCENTILE_CONT](https://learn.microsoft.com/en-us/sql/t-sql/functions/percentile-cont-transact-sql)
