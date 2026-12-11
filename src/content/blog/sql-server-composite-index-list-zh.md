---
lang: zh
title: "按查询形状设计 SQL Server 列表索引"
desc: "以受控文件列表为例，从等值过滤、范围排序和返回列推导一个复合索引。"
category: "数据与后端"
tech: ["SQL Server", "索引", "执行计划"]
archiveDate: 2023-06-13
---

受控文件列表经常按部门和状态查找，再按最近更新时间显示。先拿一条使用频率高、响应慢的查询来设计索引，比按照字段是否「常用」来猜容易验证。

## 把查询写完整，再排索引键

假设列表固定按两个等值条件过滤，更新时间相同的结果按文档 ID 排序。索引键先按筛选划分数据，再提供列表所需的排序。标题是展示字段，放在 INCLUDE 中可以减少需要它的查询回表。

```sql
CREATE INDEX IX_Documents_Department_Status_Updated
ON dbo.Documents (DepartmentId, Status, UpdatedAt DESC, DocumentId DESC)
INCLUDE (Title);
```

如果一个入口只按 Status 过滤，并不传 DepartmentId，这个索引未必能给它同样的收益。可选筛选很多时，先统计常见的组合和返回行数。状态更新频繁的表还要衡量索引维护的写入成本。

## 用真实参数看执行计划

以数据量差异明显的部门分别执行查询，比较逻辑读、是否出现显式排序、以及键查找次数。记录具体参数和行数。仅凭 Seek 或 Scan 的名称无法判断优化结果，例如返回大部分记录时，扫描可能就是较省的路径。

## 设一个撤回条件

实验前记下更新、插入和查询耗时。在测试环境建索引后重试原用例。若读取改善很小，却让批量更改状态明显变慢，就应缩窄索引或重新评估。上线后观察同一批指标，避免为一个截图作长期维护承诺。

[SQL Server index design guide](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-index-design-guide)
