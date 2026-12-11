---
lang: zh
title: "用 jQuery 事件委托修复表格重绘后按钮失效"
desc: '从 OneNote 里的表格行点击和事件重复绑定条目出发，用事件委托管理会被替换的行节点。'
category: '前端基础'
tech: ['jQuery', 'JavaScript', 'DOM', '事件委托', 'Data Tables']
archiveDate: 2021-08-05
---

把监听放在重绘时仍然存在的容器上，再用事件命名空间管理安装和卸载。新渲染的按钮无需逐个重新绑定。

OneNote 的表格条目中同时出现了行点击与复选框选择，另有一条快速笔记记录了重复绑定问题。下面用一个独立的演示表格，把这两类现象放进同一个可复现的例子。筛选或翻页会替换行节点，操作按钮仍然需要响应，而且每次点击只应触发一次业务动作。

## 把监听挂在稳定的容器上

下面的 `panel` 包住表格，筛选时只替换其内部的行。把监听交给 `panel`，新渲染的按钮会通过冒泡触发同一个回调。这里点击的是明确的操作按钮，复选框和下拉框可以照常使用。

```js
function bindOrderActions(panel, openOrder) {
  const $panel = $(panel);

  $panel.off('click.orders', '[data-open-order]');
  $panel.on('click.orders', '[data-open-order]', function () {
    openOrder(this.dataset.openOrder);
  });

  return () => $panel.off('click.orders', '[data-open-order]');
}
```

用事件命名空间 `.orders`，是为了让初始化和销毁只管理本模块的监听。若外层容器本身也会被替换，需要把委托上移到更稳定的容器，或在组件卸载时调用清理函数。

## 避免整行操作与控件争抢点击

如果整行点击用于进入详情，可以在行处理器里跳过按钮、链接、输入控件和关联的 `label`。表格组件已经提供行选择事件时，让该事件负责更新选择状态，避免在行和复选框两个回调里各切换一次。

测试时连续筛选或翻页三次，分别点击行内按钮、复选框和标签，核对每种动作只执行一次。对键盘用户而言，真正执行操作的元素保留为 `button` 或链接。

参考：[jQuery .on()](https://api.jquery.com/on/) · [jQuery .off()](https://api.jquery.com/off/)
