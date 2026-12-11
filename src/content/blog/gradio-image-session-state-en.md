---
lang: en
title: "Discard stale Gradio results with a session revision"
desc: "An EMIAS and Gradio retrospective on session boundaries, late results, and repeatable interface tests."
category: "Research Tools"
tech: ["Python", "Gradio", "State Management", "Interaction Design"]
archiveDate: 2026-01-18
---

Increment a session revision when the image, model, or annotations change. Check it on response so an older request cannot update the current image.

The public [EMIAS demo](/en/projects/emias-en/) supports image uploads, model selection, and annotations such as scribbles, clicks, and boxes. Those actions run at different speeds. An image switch or an annotation can appear immediately, while a prediction returns later. If a request is still queued when someone uploads a new image, the old result can arrive while the new image is visible.

This retrospective draws on the demo and a [January 2026 annotation-tool training entry](/en/updates/#evt_006). The state and code here are design examples.

## Give each kind of state a scope

Keep the current image and prompts in the session. Shared model resources can live at the application level. Use an image ID that changes on a new upload, even when the filename stays the same. Store coordinates relative to the source image or an explicitly defined canvas. Convert to view coordinates when rendering so a browser resize does not change what a point refers to.

On an image switch, clear the previous prompts and result. On a model switch, retain prompts if they remain compatible and invalidate the displayed result. Record the image, model, and operation revision when starting work. Before displaying an answer, check that those inputs are still current.

## Test result matching independently of the model

This small predicate illustrates a result check. The UI should read the latest session version after the response arrives before updating its visible output. Connecting prediction output directly to the display can skip that decision.

```python
def matches_current_result(result, current):
    keys = ("image_id", "model_id", "revision")
    return all(result[key] == current[key] for key in keys)
```

Increment the revision on edits, resets, or input changes. Comparing image and model alone misses cases such as removing a point and drawing another on the same image. Think about failures too. A superseded error can be logged, while a failure from the active request is relevant to the person using the interface.

## Simulate response timing before using a real model

Use two fake requests. Delay the first by two seconds and the second by a few hundred milliseconds. Start a request on image A, then switch to image B and run again. Confirm that A’s late result does not replace B’s. On one image, switch models, undo an annotation, and submit again, then verify that only the current revision is displayed. Finally, upload different images in two independent browser sessions and ensure that editing or clearing one does not affect the other.

These tests make it possible to debug the interaction independently of model performance. When connecting a real model, preserve clear states for loading, failure, retry, and superseded responses.

[Gradio state in Blocks](https://www.gradio.app/guides/state-in-blocks)
