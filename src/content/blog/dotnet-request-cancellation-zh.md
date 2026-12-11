---
lang: zh
title: "ASP.NET Core 把请求取消传到查询层"
desc: "以报销列表为例，把 RequestAborted 传给数据库查询，并区分中断、超时和已提交的业务动作。"
category: "后端工程"
tech: ["ASP.NET Core", "EF Core", "异步"]
archiveDate: 2025-11-05
---

用户切换筛选或离开报销列表时，浏览器可能已经放弃上一次请求。应用层如果继续跑数据库查询，新旧请求会同时占用连接。ASP.NET Core 提供的 `RequestAborted` 可以沿调用链传到真正执行 I/O 的地方。

## 在终结调用传入取消令牌

这个读取示例只取当前用户的近期单据，日期相同时由 ID 决定顺序。令牌传给 `ToListAsync`，由 EF Core 和数据库驱动协作处理。若中间有服务层，服务方法也接收并转发对应的令牌。

```csharp
var rows = await db.Expenses.AsNoTracking()
    .Where(item => item.OwnerId == ownerId)
    .OrderByDescending(item => item.SubmittedAt)
    .ThenByDescending(item => item.Id)
    .Take(50)
    .ToListAsync(HttpContext.RequestAborted);
```

`Select` 和 `Where` 只搭出查询；实际执行时才有取消动作。调用外部 HTTP 服务同理，需要把令牌传给 `SendAsync` 或对应的异步方法。内部超时可以用关联令牌实现，同时在日志区分客户端断开与服务预算耗尽。

## 取消读取与取消业务动作要分开

查询被取消时无需再渲染结果。审批提交则有持久化边界：如果事务已经提交，客户端断开不意味着撤销。再次打开页面应读取已保存的审批状态。已经受理、需要在后台继续的任务，也应由队列或应用关闭令牌管理生命周期。

## 验证中断路径

在测试环境给查询增加可取消的延迟，发出请求后立即取消，确认异步路径收到取消信号。再让另一次请求完整完成，确认中断记录没有被计入普通 500。数据库驱动的取消有时并非即时生效，用连接池和查询耗时观察实际改善。

[ASP.NET Core HttpContext](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/use-http-context?view=aspnetcore-10.0)
