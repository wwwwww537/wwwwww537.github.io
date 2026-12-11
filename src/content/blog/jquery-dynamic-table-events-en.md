---
lang: en
title: "Fix post-render table buttons with jQuery event delegation"
desc: 'A delegated-event example prompted by OneNote entries on table row clicks and repeated event binding.'
category: 'Front-end Fundamentals'
tech: ['jQuery', 'JavaScript', 'DOM', 'Event Delegation', 'Data Tables']
archiveDate: 2021-08-05
---

Delegate events from a container that survives the redraw. Use a namespace for setup and teardown so newly rendered buttons work without individual bindings.

My OneNote table entries include clicking a row to select it. A quick note also mentions repeated binding. This standalone example combines those concerns in a table that replaces its rows when the user filters or changes pages. A newly rendered action button should respond once per click.

## Delegate from a stable container

The `panel` wraps the table and survives a row refresh. Delegate the click from that panel so a new button can reach the same handler through event bubbling. Giving the action an explicit button also leaves checkboxes and selects free to handle their own interactions.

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

The `.orders` namespace limits setup and cleanup to this module’s events. If a render also replaces the panel, delegate from a longer-lived element or call the cleanup function when the component unmounts.

## Keep row and control actions independent

If clicking the row opens details, have the row handler skip controls such as buttons, links, checkboxes, and labels. When the table provides its own selection event, let that path own the selection state. Toggling from two callbacks can leave the checkbox back where it started.

Filter or paginate repeatedly and test the inline button, checkbox, and its label. Each should trigger exactly one action. Keep actionable elements as native buttons or links so they work from the keyboard.

References: [jQuery .on()](https://api.jquery.com/on/) · [jQuery .off()](https://api.jquery.com/off/)
