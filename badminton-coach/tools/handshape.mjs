// The bones of the hand, in metres: where each finger starts (its knuckle), the length of its three parts (about 1 : 0.65 : 0.5) and how thick it is along the way.
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function digit(k, b, d, n, len, R, more = {}) { // R: [root, middle of 1, joint 1, middle of 2, joint 2, pad]
  d = norm(d); const q = n.map((x, i) => x - d[i] * (n[0] * d[0] + n[1] * d[1] + n[2] * d[2])); n = norm(q); const h = cross(d, n), [a, c, e] = len, L = a + c + e;
  return { k, b, d, n, h, len, r: [[0, R[0]], [a * 0.56, R[1]], [a, R[2]], [a + c * 0.52, R[3]], [a + c, R[4]], [L - e * 0.45, R[5]], [L, R[5] * 0.96]], tip: R[5] * 1.05, pad: 0.16, nail: [R[5] * 0.7, e * 0.56], ...more };
}
const fan = (deg) => [Math.sin(deg * Math.PI / 180), Math.cos(deg * Math.PI / 180), 0];
const FINGERS = [
  digit('i', [-0.0268, 0.0745, 0.002], fan(-12), [0, 0, 1], [0.0350, 0.0230, 0.0192], [0.0108, 0.0099, 0.0103, 0.0092, 0.0093, 0.0084]),
  digit('m', [-0.0088, 0.0775, 0.0035], fan(-3), [0, 0, 1], [0.0380, 0.0252, 0.0200], [0.0108, 0.0100, 0.0104, 0.0094, 0.0094, 0.0085]),
  digit('r', [0.0092, 0.0740, 0.0025], fan(7), [0, 0, 1], [0.0352, 0.0234, 0.0194], [0.0104, 0.0096, 0.0100, 0.0090, 0.0090, 0.0082]),
  digit('l', [0.0258, 0.0675, 0.0], fan(18), [0, 0, 1], [0.0285, 0.0185, 0.0170], [0.0096, 0.0088, 0.0091, 0.0082, 0.0082, 0.0075]),
];
const THUMB = digit('t', [-0.0155, 0.016, -0.0085], [-0.66, 0.70, -0.27], [-0.55, -0.25, 0.8], [0.0370, 0.0275, 0.0230], [0.0150, 0.0142, 0.0118, 0.0110, 0.0112, 0.0100], { back: 0, pad: 0.2, nail: [0.0073, 0.0126] });
const BONES = ['arm', 'armh', 'palm', ...['i', 'm', 'r', 'l'].flatMap((k) => ['a', 'b', 'c'].flatMap((j) => [k + j + 'h', k + j])), 't0h', 't0', 't1h', 't1', 't2h', 't2'];
export const SHAPE = { FINGERS, THUMB, BONES };
