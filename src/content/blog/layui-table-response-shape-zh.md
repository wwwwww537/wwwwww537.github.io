---
lang: zh
title: "用 parseData 修正 Layui 表格的响应结构"
desc: '结合 OneNote 中的表格取数和 LAY_TABLE_INDEX 报错条目，整理响应适配以及分页总数的验证方法。'
category: '业务界面'
tech: ['Layui', 'JavaScript', 'Data Tables', '接口联调']
archiveDate: 2022-09-12
---

在 parseData 统一转换接口响应并检查 data 里的每一项。分页总数与行数组分别校验，错误值就不会传进表格的内部行处理。

OneNote 里有「获取表格数据」和一条报错 `Cannot create property 'LAY_TABLE_INDEX' on number '200'`。错误本身能说明组件处理的值是数字 `200`，但不足以确定这个数字是业务状态码、总数，还是接口确实返回了一组数字。排查时先对照真实响应和表格实例实际接收到的数组。

## 在 parseData 里集中适配

假设一个演示接口返回 `{ status, message, result: { total, items } }`。把这一层结构转换成 Layui 表格使用的 `code`、`msg`、`count` 和 `data`。下面的适配器约定成功状态是 `200`，且每行必须是对象。替换成项目接口时，按其实际字段和成功码调整。

```js
function parseOrders(response) {
  const { status, message, result } = response ?? {};
  if (status !== 200) {
    return { code: 1, msg: message || '请求失败', count: 0, data: [] };
  }

  const { items, total } = result ?? {};
  const hasRecordRows = Array.isArray(items) &&
    items.every(row => row !== null && typeof row === 'object' && !Array.isArray(row));

  if (!hasRecordRows || !Number.isInteger(total) || total < 0 || total < items.length) {
    return { code: 1, msg: '列表响应格式有误', count: 0, data: [] };
  }

  return { code: 0, msg: '', count: total, data: items };
}
```

将这个函数设置为 `table.render` 的 `parseData` 选项。如果接口有意返回简单值，比如一组工位编号，可以显式映射成 `{ stationId }` 行对象，以便列定义和行事件访问具名字段。

## 分开验证列表和分页

`data` 是当前页的记录，`count` 是本次筛选条件下的总数。当网络返回成功而列表报错时，查看 `Array.isArray(data)` 和第一项的类型。空页、总数为零和接口失败也要分别验证，避免把格式错误显示成正常空数据。

参考：[Layui Table 数据解析](https://layui.dev/docs/2/table/)
