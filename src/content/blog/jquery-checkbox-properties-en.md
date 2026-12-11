---
draft: true
lang: en
title: 'jQuery checkboxes: checked, default checked, and disabled'
desc: 'Notes on live form state and styled controls, starting from a OneNote snippet that disables a Layui checkbox with .prop().'
category: 'Front-end Fundamentals'
tech: ['jQuery', 'JavaScript', 'DOM', 'Forms']
pubDate: 2026-12-11
---

My OneNote entry on disabling Layui table checkboxes first sets `.prop('disabled', true)` on the native input, then styles the adjacent decorative element. These steps control different things: whether the checkbox can be used and how the framework draws it.

## Read live state with .prop()

After a click, `checked` gives the current selection. `defaultChecked` reflects the selection the form will restore on reset. The HTML `checked` attribute supplies that default. To clear a live selection, use `.prop('checked', false)`. Writing `checked="false"` in HTML leaves the boolean attribute present.

```js
const $checkbox = $('#batch-select');

const wasSelected = $checkbox.prop('checked');
$checkbox.prop({ checked: false, disabled: true });

console.log({ wasSelected, defaultChecked: $checkbox.prop('defaultChecked') });
```

## Keep appearance and native state in sync

Disable the native input first. A gray style alone leaves the underlying input available to keyboard interaction or scripts. The old snippet used `.next()` to find the decoration, which depended on that Layui version’s DOM layout. After rendering, refresh the styled control through the framework’s supported API.

Decide what to do with a record that was selected before it was disabled. The browser omits disabled controls from a normal form submission. When collecting rows through JavaScript or the table API, explicitly account for disabled records.

## Check reset and submission

Start with a checkbox that is checked by default. Uncheck it and compare `checked` with `defaultChecked`, then call `form.reset()`. Disable it and check mouse input, keyboard input, and whether the form submits its value.

Reference: [jQuery .prop()](https://api.jquery.com/prop/)
