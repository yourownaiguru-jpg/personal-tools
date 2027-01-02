// Loads the real three.js (vendor/three.min.js) in Node with just enough of a browser around it to build the 3D scene without drawing:
// a fake 2D canvas for the text badges, and window / requestAnimationFrame for code that expects them. No WebGL is created.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
globalThis.THREE = require('../vendor/three.min.js');

const ctx2d = () => new Proxy({ measureText: (s) => ({ width: String(s).length * 30 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) },
  { get: (o, k) => (k in o ? o[k] : () => {}), set: () => true });
const canvas = () => ({ width: 1, height: 1, style: {}, getContext: () => ctx2d(), addEventListener() {}, setAttribute() {} });
globalThis.document ??= { createElement: (tag) => (tag === 'canvas' ? canvas() : { style: {}, appendChild() {}, setAttribute() {} }), createElementNS: () => canvas() };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, innerWidth: 1200, innerHeight: 900, devicePixelRatio: 1 };
globalThis.requestAnimationFrame ??= () => 0;
