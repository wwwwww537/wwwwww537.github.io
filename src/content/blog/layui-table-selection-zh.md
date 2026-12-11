---
lang: zh
title: "用稳定 ID 管理 Layui 表格选择"
desc: '从一段按行号禁用复选框的笔记出发，梳理分页、排序和批量操作中如何管理表格选择。'
category: '业务界面'
tech: ['Layui', 'JavaScript', 'Data Tables']
archiveDate: 2022-04-18
---

把选择状态绑定到记录 ID。排序、翻页和重绘之后还能找回正确的记录。不可操作的记录在组装提交参数时再筛一遍。

旧笔记里，禁用 Layui 表格复选框的做法是找到行节点，按 `data-index` 定位，再修改对应输入框的状态。只看当前渲染结果，这种做法很直接。用户切换排序或者重新加载数据时，原来第三行的位置可能已经换成了另一条记录。

## 用记录 ID 表达业务规则

把选择和禁用规则写在业务数据里，例如每条记录包含稳定的 `id` 和 `selectable` 字段。组件渲染时根据 `selectable` 决定复选框状态。发起批量操作时，仍然从所选记录中排除不可操作的 ID。

下面使用 Layui 的 `table.checkStatus(id)` 读取当前表格实例的选择。表格初始化时需要配置同一个实例 ID。示例用于只提交当前已选行的操作。

```js
function getSelectedIds(table, tableId) {
  const { data } = table.checkStatus(tableId);
  return [...new Set(
    data.filter((row) => row.selectable).map((row) => row.id)
  )];
}
```

## 明确选择在分页后如何保留

如果产品定义为“选择本页”，切页后清空选择，并让按钮文案和计数反映当前页。如果定义为“跨页选择”，让应用用 `Set` 保存记录 ID。切页时把这一页已有的选中 ID 应用到新渲染的表格，重置查询时明确何时清空集合。

批量操作提交 ID 后，接口仍应按当前记录状态复核。同一条记录可能是在用户勾选之后才变成不可操作的。

## 验证排序、分页和全选

准备三条演示记录，其中一条不可选。勾选两条中任意一条，切换排序或刷新，再核对已选 ID。检查全选时禁用项是否仍被排除，以及切换分页后的计数是否符合交互约定。

参考：[Layui Table 文档](https://layui.dev/docs/2/table/)
