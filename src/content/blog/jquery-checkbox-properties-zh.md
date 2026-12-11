---
draft: true
lang: zh
title: 'jQuery 复选框的三个状态：选中、默认选中和禁用'
desc: '从 OneNote 里用 .prop() 禁用 Layui 复选框的片段出发，整理表单状态读写和重绘时的注意事项。'
category: '前端基础'
tech: ['jQuery', 'JavaScript', 'DOM', '表单']
pubDate: 2026-12-11
---

OneNote 的「Layui table 复选框禁止勾选」里有两步。先用 `.prop('disabled', true)` 禁用原生输入框，再给相邻的装饰元素加样式。这里容易混淆两件事：输入框当前是否可操作，以及框架绘制出来的样子。

## 读当前状态用 .prop()

用户点了一次复选框以后，`checked` 属性反映此刻的选择，`defaultChecked` 反映表单重置时的默认值。HTML 里的 `checked` 特性用于提供这个默认值。若要取消勾选，应写 `.prop('checked', false)`；给 HTML 写入 `checked="false"` 依然表示这个布尔特性存在。

```js
const $checkbox = $('#batch-select');

const wasSelected = $checkbox.prop('checked');
$checkbox.prop({ checked: false, disabled: true });

console.log({ wasSelected, defaultChecked: $checkbox.prop('defaultChecked') });
```

## 原生控件和框架外观要一致

禁用首先应落实到原生输入框。只给外观加灰色样式，键盘操作或脚本仍有机会改变输入框。原笔记用 `.next()` 找装饰节点，这依赖当时的 Layui DOM 结构。组件重新渲染后，按所用版本支持的方式刷新控件，避免把相邻元素当作长期契约。

如果要在批量处理中收集选择，先决定如何处理“选中后又被禁用”的记录。直接构建普通表单时，浏览器不会提交禁用控件。手工读取 DOM 或框架选择结果时，应明确排除这些记录。

## 验证表单重置

准备一个初始选中的复选框，手动取消后分别读取 `checked` 和 `defaultChecked`。再用 `form.reset()` 验证默认选择能否恢复。最后通过鼠标和键盘尝试操作禁用项，同时检查提交结果。

参考：[jQuery .prop()](https://api.jquery.com/prop/)
