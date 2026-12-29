# Third-party files in `vendor/`

| File | Source | Licence |
|---|---|---|
| `vision_bundle.mjs`, `wasm/vision_wasm_internal.js`, `wasm/vision_wasm_internal.wasm` | `@mediapipe/tasks-vision` 0.10.14 (Google), copied unchanged from the npm package | Apache-2.0 |
| `blaze_face_short_range.tflite` | MediaPipe BlazeFace short-range face detector (float16), from Google's MediaPipe model storage | Apache-2.0 |

They are bundled so the page makes no outside request and works with a strict Content-Security-Policy.
