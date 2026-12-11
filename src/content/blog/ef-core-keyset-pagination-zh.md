---
lang: zh
title: "用时间和 ID 实现 EF Core 游标分页"
desc: "用复合游标继续读取单据列表，处理同时间戳、途中插入与末页判断。"
category: "数据与后端"
tech: ["EF Core", "分页", "SQL Server"]
archiveDate: 2023-05-03
---

按更新时间排列的列表用 Skip/Take 翻页时，前面插入或删除数据可能移动行位置。需要连续浏览时，可以携带上一页最后一行的排序键，下一页继续寻找比它更旧的记录。

## 时间和 ID 一起决定次序

以下示例用两个键做降序排序。上一页最后一行为 `lastAt` 和 `lastId`。当时间相等时，只有更小的 ID 属于下一页。

```csharp
var page = await query
    .Where(row => row.UpdatedAt < lastAt ||
        (row.UpdatedAt == lastAt && row.Id < lastId))
    .OrderByDescending(row => row.UpdatedAt)
    .ThenByDescending(row => row.Id)
    .Take(pageSize + 1)
    .ToListAsync(cancellationToken);
```

首屏不用 Where 中的游标条件。多取一条可判断还有没有下一页，返回给客户端的游标应来自这一页最后一条实际展示的记录。把筛选条件与游标绑在同一个列表状态，切换部门或状态就重置。查询仍要应用权限过滤。

## 想清楚列表的稳定性

游标适合上一页、下一页式浏览。若必须跳到任意页，偏移分页可能仍合适。另一个边界是现有记录的 UpdatedAt 改变后会重新排序；如果业务要求跨页看到完全相同的快照，要用固定时间窗或快照策略，不能依赖游标自然提供。

验证时准备多条相同时间戳的数据，读取第一页后新增更近记录，再翻到底。检查重复、遗漏、末页和切换筛选条件后的结果。

[EF Core keyset pagination](https://learn.microsoft.com/en-us/ef/core/querying/pagination)
