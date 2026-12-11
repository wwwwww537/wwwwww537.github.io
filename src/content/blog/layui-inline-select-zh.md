---
draft: true
lang: zh
title: 'Layui 表格里的下拉框：用行 ID 保存编辑结果'
desc: '从 OneNote 的行内下拉框条目出发，整理 Layui 单元格模板、change 事件与重绘后的状态同步。'
category: '业务界面'
tech: ['Layui', 'JavaScript', 'Data Tables', '表单', '事件委托']
pubDate: 2026-12-11
---

OneNote 的 Layui 分区有个条目叫「layui 表格中加入下拉选择框」。下面把这个题目整理成一个独立示例。每行只有两个允许的状态，使用原生下拉框，并把保存动作和单元格重绘分开。

## 模板只负责渲染当前值

让列的 `templet` 根据行数据输出控件。这个例子的选项是固定的，动态 ID 先编码再放进属性。`lay-ignore` 让 Layui 保留原生控件。若项目需要 Layui 样式的下拉框，可使用同一套数据流程，按版本文档设置表单渲染和选择事件。

```js
function statusCell(row) {
  const labels = { pending: '待处理', done: '已完成' };
  const options = Object.entries(labels).map(([value, label]) =>
    `<option value="${value}"${row.status === value ? ' selected' : ''}>${label}</option>`
  );

  return `<select lay-ignore aria-label="处理状态"
    data-row-id="${encodeURIComponent(String(row.id))}">
    ${options.join('')}
  </select>`;
}
```

## 保存靠稳定的标识

在不会被替换的表格容器上监听 `change`。从 `select.dataset.rowId` 取得 ID 并解码，再用它提交状态变更。重载表格以服务端状态为准，同时避免用当前行位置作为记录标识。否则分页或排序后，行号可能会指向不同的记录。

保存期间可以暂时禁用当前控件。失败时恢复原值并显示消息。若会发出连续请求，至少保证前一次较慢的响应不会覆盖后一次已保存的选择。

## 检查非鼠标操作

用 Tab 和方向键编辑一行，接着换页再回来检查保存结果。也要验证失败恢复、重复点击和只读行。表格的整行点击如用于导航，应跳过下拉框这一类原生控件。

参考：[Layui Table](https://layui.dev/docs/2/table/) · [Layui Form](https://layui.dev/docs/2/form/)
