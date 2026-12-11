---
lang: en
title: "Gradio image tools: decide what to reset when inputs change"
desc: "Session-state boundaries for tools with images, models, and interactive annotations, inspired by EMIAS."
category: "Research Tools"
tech: ["Python", "Gradio", "State Management"]
pubDate: 2026-12-11
---

The public EMIAS demo lets a user switch images and models, and add annotation prompts. What should the interface clear when a user uploads a different image?

## Associate results with their inputs

The session can track the current image ID, model ID, and request sequence. Annotation points and edits belong to the current image. Results depend on the image, model, and prompts, so capture those inputs when the request starts.

| Action | Interface response |
| --- | --- |
| Upload another image | Clear prior annotations, edit history, and output |
| Change model on the same image | Keep compatible prompts and invalidate the old output |
| An old request completes late | Apply results only when they match the current inputs |

These are examples of UI state decisions. A delayed fake request is sufficient to test how the interface responds to changing images before a result arrives.

## Keep session data scoped to the session

Gradio State can carry session data between callbacks. The application can manage shared model resources separately. Test with two browser sessions uploading different images and switching options. Their annotations and outputs should stay separate. Specify storage and its lifetime for any data that needs to persist across sessions.

Reference: [Gradio state in Blocks](https://www.gradio.app/guides/state-in-blocks)
