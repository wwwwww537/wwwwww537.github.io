---
lang: zh
title: "用 SQL Server rowversion 拦住过期审批"
desc: "给审批步骤加并发令牌，在服务端区分重复请求和已经被别人处理的步骤。"
category: "后端工程"
tech: ["SQL Server", "EF Core", "并发"]
archiveDate: 2024-12-03
---

同一条待办可能被财务人员和代办人员同时打开。两人都看到「待审批」，先提交的动作已经推进了流程，后提交的页面却还拿着旧状态。在 SQL Server 上，可以用 `rowversion` 让后台识别这次编辑基于过期快照。

## 把读取到的版本带回请求

实体的 `Version` 配置成并发令牌。读取时将字节数组编码成 Base64 交给客户端。提交动作时对输入进行格式校验，再把客户端版本设置为 EF 的原始值。此处先加载实体是为了检查当前授权、动作资格和是否已有结果。

```csharp
db.Entry(step).Property(x => x.Version).OriginalValue = clientVersion;
step.Status = ApprovalStatus.Approved;
await db.SaveChangesAsync(cancellationToken);
```

模型可用 `builder.Property(x => x.Version).IsRowVersion()` 做映射。SQL Server 更新该行后会改变 `rowversion`。它只是用于比较的二进制版本，每次加载重新识别授权，客户端也不能自行给出审批结论。

## 冲突发生后重新读取

捕获 `DbUpdateConcurrencyException` 后，读取新状态并让客户端刷新，例如返回 HTTP 409。若同一个操作 ID 已经成功，优先返回那次动作的既有结果；如果是别人先走完了当前节点，便提示当前审批已经推进。审批日志应与状态更新在同一个事务中提交。

## 用两个独立上下文复现

两个 EF 上下文先读取同一条待办，让 A 保存，再让 B 使用原版本尝试更新。检查 B 收到冲突，数据库只产生一次状态流转和相应日志。还可测试目标在保存前被删除时的反馈。

[EF Core concurrency](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)
