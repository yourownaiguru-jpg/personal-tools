# Photo Background Remover

Remove or replace the background of a photo of a person. Free, no login, no ads. It runs entirely in the browser: the photo is never uploaded.

## What it does

- Choose or drop a JPG, PNG or WebP photo (up to 40 MB). Phone photos are turned the right way up.
- Finds the person on your device and cuts out the background.
- Backgrounds: transparent, white, black, any colour (picker and a few swatches), blurred original, or one of three simple gradients.
- Edge controls: soft edge, smooth edges, and grow or shrink the edge to fix a halo or a clipped outline.
- Touch-up brush: Keep paints back parts that were cut by mistake, Erase removes leftover background. Brush size and undo.
- Save as PNG (transparent or with the background) or JPG (needs a background). Size: original, 2048 px or 1080 px on the longest side. Files get a generic name and carry no camera or location details.
- Works on a phone.

## Privacy

- Static page: `index.html`, `app.js` and the `vendor/` folder. No build step, no server, no third-party requests.
- The page sets a Content Security Policy that blocks any request to another site.
- The photo is held in memory only. No cookies, local storage, IndexedDB, cache or service worker. "Clear photo" and leaving the page discard it.
- No AI service is called. The model runs in the browser (MediaPipe Tasks Vision, WebAssembly, CPU).

## Limits

- It is a selfie and person model, not a general object cutter. It will not cut out a plain object or an animal. A product held in a hand may be partly cut off; use the Keep brush.
- Hair strands, fingers, glasses, and clothes that match the background can be rough. Use the edge sliders and the brush.
- The model sees a reduced copy of the photo (up to 1024 px). The edge is then refined and applied to the full photo, so very fine detail is approximate.
- On phones, photos larger than 4096 px (6000 px on computers) are reduced to avoid running out of memory, so "Original size" means that capped size.
- The brush needs a finger, pen or mouse. There is no zoom in the editor.
- HEIC photos are not read by most browsers. Share as JPG first.
- Tested in desktop Chrome and a phone-sized Chrome window. Safari and Firefox were not tested.

## Files

| File | What it is |
|---|---|
| `index.html`, `app.js` | The tool |
| `vendor/vision_bundle.mjs`, `vendor/wasm/` | MediaPipe Tasks Vision 0.10.14 (Apache-2.0) |
| `vendor/selfie_segmenter.tflite` | MediaPipe Selfie Segmentation model, about 250 KB |

## THIRD_PARTY

- MediaPipe Tasks Vision (`vision_bundle.mjs`, `vision_wasm_internal.js`, `vision_wasm_internal.wasm`), copyright Google LLC, Apache License 2.0. Source: the `@mediapipe/tasks-vision` npm package.
- Selfie Segmenter model (`selfie_segmenter.tflite`), from Google's MediaPipe model storage (`image_segmenter/selfie_segmenter`), released by Google under Apache License 2.0 as described on its model card.
