// Where the tabla sits and how to find a point on a drum head. Pure maths, no three.js.
// Where the tabla sits, in metres, in the kid's root frame (x right, y up from the mat, z back; the kid faces -z).
// dayan = the right-hand drum (small, high pitch); bayan = the left-hand drum (large, bass).
export const TABLA = {
  D: { c: [0.15, 0.27, -0.33], r: 0.072, syahi: 0.029, kinarIn: 0.057, off: [0, 0] },
  B: { c: [-0.19, 0.27, -0.33], r: 0.105, syahi: 0.033, kinarIn: 0.084, off: [0.008, -0.026] }, // the black patch sits away from the player: the wide bare side near the player is where the heel of the left hand rests,
};

// a point on a drum head: part 'syahi' | 'maidan' | 'kinar' | 'centre' | 'edge'; a = angle in degrees seen from above, 0 = away from the player, positive = to the player's right
export function headPoint(drum, part, a = 0, lift = 0) {
  const d = TABLA[drum];
  const ang = a * Math.PI / 180;
  let r = 0, cx = d.c[0], cz = d.c[2];
  const sx = cx + d.off[0], sz = cz + d.off[1];
  switch (part) {
    case 'syahi': return [sx + Math.sin(ang) * d.syahi * 0.0, d.c[1] + lift, sz];                    // the middle of the black patch
    case 'syahiedge': r = d.syahi * 0.85; return [sx + Math.sin(ang) * r, d.c[1] + lift, sz - Math.cos(ang) * r];
    case 'border': r = d.syahi + 0.002; return [sx + Math.sin(ang) * r, d.c[1] + lift, sz - Math.cos(ang) * r]; // just where the syahi meets the maidan
    case 'far': return [cx + 0.006, d.c[1] + lift, sz - d.syahi - 0.0125];       // bayan: the narrow strip of maidan beyond the syahi
    case 'maidan': r = (d.syahi + d.kinarIn) / 2 + 0.003; break;
    case 'kinar': r = (d.kinarIn + d.r) / 2 - 0.001; break;
    case 'edge': r = d.r - 0.004; break;
    case 'centre': return [cx, d.c[1] + lift, cz];
    default: throw new Error('unknown part ' + part);
  }
  return [cx + Math.sin(ang) * r, d.c[1] + lift, cz - Math.cos(ang) * r];
}

