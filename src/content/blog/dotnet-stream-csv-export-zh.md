---
lang: zh
title: "用 .NET 流式导出 CSV，控制大报表的内存占用"
desc: "逐行读取报表数据，统一转义字段，并处理下载中断和不完整文件。"
category: "后端工程"
tech: [".NET", "CSV", "异步流"]
archiveDate: 2024-01-16
---

审批报表的数据量增长后，把整表读进 List，再拼成一个大的字符串，会同时占用查询结果和导出缓冲区的内存。用异步枚举分批获取行，再让 StreamWriter 按行输出，更适合用户只需要下载一次的报表。

## 顺序稳定，字段按 CSV 规则转义

数据库查询应带上确定的次序，且只读取报表列。剪裁列也影响数据库传输量。示例把所有值用双引号包起来，并将内部双引号写成两个，这样备注里出现逗号、换行或引号仍是同一个字段。

```csharp
static string Quote(string value) =>
    "\"" + value.Replace("\"", "\"\"") + "\"";

await using var writer = new StreamWriter(
    response.Body, new UTF8Encoding(false), bufferSize: 8192, leaveOpen: true);
writer.NewLine = "\r\n";
await writer.WriteLineAsync("No,Title".AsMemory(), cancellationToken);
await foreach (var row in rows.WithCancellation(cancellationToken))
{
    var line = string.Join(",", Quote(row.No), Quote(row.Title ?? ""));
    await writer.WriteLineAsync(line.AsMemory(), cancellationToken);
}
await writer.FlushAsync(cancellationToken);
```

在开始写响应前设置下载文件名、编码和内容类型。对于 Excel 一类工具打开的文件，提醒应用另外处理电子表格可能当作公式的用户输入；CSV 双引号是字段转义，控制不了电子表格如何解释该值。编码也应按实际消费端约定，有些客户端需要 UTF-8 BOM。

## 精确处理错误边界

响应已经开写后，若数据库断开，无法再把同一个下载改成规范的 JSON 错误。应记录中断、结束流，界面给出重新下载入口。对于必须确认完整性、可重试且跨很长时间的导出，可以后台生成临时文件，完成后再给可下载链接。

测试小文件和多页数据，用常见表格工具打开含逗号、引号与中文的值，核对列数。再压测用户中途取消和大文件并发，关注数据库连接占用、应用峰值内存和请求取消是否真正向下传递。

[RFC 4180](https://www.rfc-editor.org/rfc/rfc4180)
