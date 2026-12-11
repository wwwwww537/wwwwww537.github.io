---
lang: en
title: "Debug Layui Layer stacking and layout shifts"
desc: 'OneNote topics on a shaky popup and opening it in a parent page, expanded into a checklist for iframes, scrolling, and focus.'
category: 'Application UI'
tech: ['Layui', 'Layer', 'iframe', 'CSS', 'Accessibility']
archiveDate: 2022-10-19
---

Identify which document owns the dialog before debugging stacking. Then inspect scroll locking and async content for layout shifts.

My Layui notes include a shaky Layer popup and a popup displayed in the parent window. One concerns layout and the other concerns which document owns the dialog. Consider a shell with navigation and tabs, with a business table inside an iframe.

## Give the dialog to the document that owns the UI

An edit scoped to the table can stay in the iframe. A modal that needs to cover the navigation and tabs belongs to the shell, which should also own opening, closing, and restoring focus. When the same application controls both documents, define a clear interface between them. If the origins differ and communicate via `postMessage`, verify message origin, source window, and fields on receipt, and specify a target origin when sending.

A mask and its stacking order are bounded by their document. Increasing a child document’s `z-index` cannot cover navigation outside the iframe. Pick the owner first, then inspect stacking within that document.

## Tell a layout shift from an animation

Compare background width, the scrollbar, and dialog dimensions before and after opening. If the whole background shifts sideways, check whether scroll locking reserves scrollbar space. If the dialog alone changes size after it appears, check whether images, fonts, or async content resize it. The original entry records the symptom; these are diagnostic checks.

```css
/* Apply this only to the actual scroll container. */
.page-scroll {
  overflow-y: auto;
  scrollbar-gutter: stable;
}
```

Reserve space for async content and temporarily disable transitions in developer tools to distinguish layout movement from motion.

## Restore focus on close

Remember the trigger, move initial focus into the dialog, and restore focus when it closes. Test Escape, Tab, narrow viewports, scrollable pages, and repeated opening. When the shell owns the dialog, check that it can return focus to the original control inside the iframe.

References: [Layui Layer](https://layui.dev/docs/2/layer/) · [MDN scrollbar-gutter](https://developer.mozilla.org/en-US/docs/Web/CSS/scrollbar-gutter)
