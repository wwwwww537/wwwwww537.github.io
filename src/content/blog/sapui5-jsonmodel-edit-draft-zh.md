---
lang: zh
title: "用 SAPUI5 JSONModel 隔离表单草稿"
desc: "从报销编辑场景区分详情快照、输入草稿和服务端保存结果。"
category: "界面工程"
tech: ["SAPUI5", "JSONModel", "表单"]
archiveDate: 2024-04-09
---

报销详情里点「编辑」后，直接把所有输入绑定到详情使用的对象，会让还没保存的数据变成列表和详情眼中的「当前值」。取消也比较麻烦。可以用一个命名为 draft 的 JSONModel 管理当前对话框的输入，等接口返回后再刷新详情。

## 用可提交字段建立草稿

打开编辑器时，从详情挑出当前允许修改的字段，克隆嵌套数组与对象，保留单号和用于并发判断的版本标识。下面的控制器片段中 JSONModel 来自 `sap/ui/model/json/JSONModel`。

```js
const draft = {
  id: expense.id,
  version: expense.version,
  summary: expense.summary,
  lines: expense.lines.map(line => ({
    id: line.id, amount: line.amount, purpose: line.purpose
  }))
};
this.getView().setModel(new JSONModel(draft), "draft");
```

输入可以绑定到 `draft>/summary`，行编辑绑定到 `draft>/lines` 的相应上下文。若还存在联系人等更深一层对象，要继续复制允许编辑的字段。只用对象展开做浅拷贝时，嵌套内容仍可能与原数据共享引用。

## 保存只提交需要的字段

保存时明确组装请求，把业务标识、版本、用户修改的字段传给服务端。失败保留草稿，便于用户修正。遇到版本冲突时可以先加载最新详情并让用户选择如何处理。保存成功后用服务端结果刷新详情；关闭草稿时只清除这次编辑的状态。

## 核对取消、重开和并发冲突

打开编辑器修改一条费用行后点取消，返回列表确认没有发生任何值变化。下次打开应从最新详情生成草稿。再测试过程中切换到另一条报销单，保证没有把上一条草稿或本地错误提示带过去。最后用两个会话同时修改，确认旧版本请求得到可理解的冲突提示。

[OpenUI5 JSONModel source](https://github.com/SAP/openui5/blob/master/src/sap.ui.core/src/sap/ui/model/json/JSONModel.js)
