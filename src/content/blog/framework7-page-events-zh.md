---
lang: zh
title: "Framework7 页面事件的绑定与清理"
desc: '整理 Framework7 的事件注册和页面刷新笔记，用页面生命周期管理移动端界面里的事件监听。'
category: '移动端 Web'
tech: ['Framework7', 'JavaScript']
archiveDate: 2021-04-01
---

在 pageInit 注册页面自己的监听，在 pageBeforeRemove 清理。页面返回和重建时，一次点击才能稳定触发一次操作。

在旧的 OneNote 里，我分别记了 Framework7 的 `on`、`once`、`off`、`emit` 和刷新当前页面的调用。把这两页放在一起看，更实用的问题是，页面被重新创建以后，之前注册的事件应该由谁清理？

## 在页面初始化后绑定

Framework7 的视图可以同时持有多个页面。通过 `page.el` 查找按钮，可以把操作限定在当前页面内。同一个页面里的多个按钮可以用事件委托处理，页面移除时用同一个 `AbortController` 清理监听。

下面用一个演示页面说明。页面根元素带有 `data-name="work-items"`，刷新按钮带有 `data-refresh`。示例通过自定义事件把数据刷新交给页面的数据层。

```js
const listenersByPage = new WeakMap();

app.on('pageInit', (page) => {
  const root = page.el;
  if (root.dataset.name !== 'work-items' || listenersByPage.has(root)) return;

  const controller = new AbortController();
  listenersByPage.set(root, controller);

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !event.target.closest('[data-refresh]')) return;
    root.dispatchEvent(new CustomEvent('work-items:refresh'));
  }, { signal: controller.signal });
});

app.on('pageBeforeRemove', (page) => {
  listenersByPage.get(page.el)?.abort();
  listenersByPage.delete(page.el);
});
```

## 区分应用事件和 DOM 事件

`app.on` 和 `app.off` 管理的是 Framework7 的事件。需要解绑某个回调时，保留原函数引用，调用 `app.off(eventName, handler)`。只有确实希望移除该事件下所有回调时，才省略第二个参数。`once` 很适合只消费一次的通知。

示例里的 `addEventListener` 则注册在页面节点上，属于 DOM 事件。可以按页面收集绑定，在页面移除时统一清理。

## 刷新数据和重建页面

原笔记记录了 `view.router.refreshPage()`。接手旧项目时，先按项目锁定的 Framework7 版本确认这个 API。业务上只需要重新加载列表时，可以让刷新按钮触发数据请求并更新列表，把路由和页面状态留在原处。

验证时从列表进入详情、返回，再重复几次。一次点击应只触发一次请求。如果页面使用缓存，还要单独验证返回缓存页面时是否需要更新数据。

参考：[Framework7 Events](https://framework7.io/docs/events) · [Framework7 View](https://framework7.io/docs/view)
