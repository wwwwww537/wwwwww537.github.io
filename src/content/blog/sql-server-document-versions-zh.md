---
lang: zh
title: "SQL Server 文件版本：怎么约束「只有一份生效」"
desc: "从质量文件管理里的发布与废止出发，记录如何给文件版本建模。"
category: "数据与后端"
tech: ["SQL Server", "数据建模", "事务"]
pubDate: 2026-12-11
---

质量文件管理系统有起草、审核、发布和废止几个阶段。这篇从项目里已经公开的流程出发，用一个演示表说明怎样约束「同一份文件最多一个生效版本」。

## 分开保存文件和版本

用 DocumentId 表示同一份文件，用 VersionId 区分每次修订。在版本上记录发布状态，保留已废止的历史行。审核记录引用 VersionId，历史审核只会关联当时看过的版本。

## 用索引守住数据约束

例子中用 Published 表示生效。筛选唯一索引只对这个状态的行生效，草稿与历史版本可以同时存在。

```sql
CREATE UNIQUE INDEX UX_DocumentVersion_OnePublished
ON dbo.DocumentVersion (DocumentId)
WHERE Status = 'Published';
```

发布时，在同一事务里先废止旧版，再将通过审核的草稿切到 Published。若两人同时发布，调用方应处理唯一约束或并发冲突，并重新读取当前状态。这个索引约束的是「最多一份」，发布前没有生效版本也符合约束。

## 验证流程中的边界

用同一个 DocumentId 创建两个草稿，确认二者可以同时保存。分别验证首次发布、换版和事务回滚。最后用两个并发请求尝试发布，检查最终生效版本和审核记录。

参考：[SQL Server 筛选索引](https://learn.microsoft.com/sql/relational-databases/indexes/create-filtered-indexes)
