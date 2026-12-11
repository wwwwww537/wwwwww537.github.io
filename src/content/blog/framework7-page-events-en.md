---
lang: en
title: "Bind and clean up Framework7 page events"
desc: 'Notes on managing listener lifetimes in Framework7 views and deciding when to refresh data.'
category: 'Mobile Web'
tech: ['Framework7', 'JavaScript']
archiveDate: 2021-04-01
---

Bind page-owned listeners on pageInit and release them on pageBeforeRemove. Re-entering a page should leave each click connected to one handler.

In OneNote, I kept separate entries for Framework7’s `on`, `once`, `off`, and `emit` methods and for refreshing the current page. Together they raise a practical question. What should own a listener when the router recreates a page?

## Bind after page initialization

A Framework7 view can keep multiple pages in the DOM. Scoping selectors to `page.el` limits the listener to the current page. Event delegation handles multiple buttons on the same page, and an `AbortController` lets the page remove its DOM listeners together.

In this example, the page root has `data-name="work-items"` and its refresh button has `data-refresh`. A custom event hands the request off to the page’s data layer.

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

## Keep the two event systems clear

`app.on` and `app.off` manage Framework7 events. To detach one callback, keep its function reference and call `app.off(eventName, handler)`. Omitting the second argument removes every listener for that event. Use `once` for a notification that should only be consumed once.

The example’s `addEventListener` registers a DOM listener. The controller lets the page release those listeners when it is removed.

## Refresh data or recreate a page

My older note records `view.router.refreshPage()`. Check the router API against the version pinned by the project. If a button only needs to reload a list, trigger a data request from the current page and keep the route and page state intact.

To verify the behavior, visit the detail view and return several times, then check that one click sends one request. If the router caches the page, also check whether returning to the cached page should refresh its data.

References: [Framework7 Events](https://framework7.io/docs/events) · [Framework7 View](https://framework7.io/docs/view)
