// Named poses for a RIGHT-handed karate-ka. The body frame: x = player's right, y = up, z = BACK (the player faces -z).
// Legs are placed by feet(): each foot is given in the ROOT frame (x right of the way the body faces, z back, metres from the pelvis),
// as an ankle height above the floor (0.06 = foot flat) and a foot yaw, plus the pelvis height h. The rig bends the knees towards the toes.
// Arms are direction vectors (upper arm `ru`, forearm `rf`; left `lu`, `lf`). rc/lc = hand curl (1 = fist), rhr/lhr = forearm roll (+ palm down, - palm up).
// lean: + bends forward   twist: + turns the chest to the player's left   tilt: + leans to the player's right   hy: + turns the hips to the left

const D2R = Math.PI / 180;
const SOLE = 0.06;

// feet({ h, hy, R: {x,z,yaw,y,ky,k,p,r}, L: {...} })  y = ankle height (default 0.06), ky = knee direction offset, k/p/r = kick-foot follow / point / roll
export function feet({ h = 0.695, hy = 0, R, L }) {
  const c = Math.cos(hy * D2R), s = Math.sin(hy * D2R);
  const out = { hy };
  for (const [side, f] of [['r', R], ['l', L]]) {
    const x = f.x * c - f.z * s, z = f.x * s + f.z * c; // root frame -> pelvis frame
    out[side + 'ax'] = x; out[side + 'az'] = z; out[side + 'ay'] = (f.y ?? SOLE) - h;
    out[side + 'fy'] = (f.yaw || 0) - hy;
    out[side + 'ky'] = f.ky || 0;
    if (f.k !== undefined) { out[side + 'fk'] = f.k; out[side + 'fp'] = f.p || 0; out[side + 'fr'] = f.r || 0; }
  }
  return out;
}

// left-right mirror of a pose (left stance <-> right stance)
export function mirror(p) {
  const o = { ...p };
  const swap = (a, b, f) => {
    const va = p[a], vb = p[b];
    if (vb !== undefined) o[a] = f(vb); else delete o[a];
    if (va !== undefined) o[b] = f(va); else delete o[b];
  };
  const neg = (v) => -v, same = (v) => v;
  for (const k of ['ax', 'fy', 'ky', 'fr']) swap('r' + k, 'l' + k, neg);
  for (const k of ['ay', 'az', 'c', 'hr', 'fk', 'fp']) swap('r' + k, 'l' + k, same);
  for (const k of ['twist', 'tilt', 'hy']) if (p[k] !== undefined) o[k] = -p[k];
  const mv = (v) => [-v[0], v[1], v[2]];
  for (const [a, b] of [['ru', 'lu'], ['rf', 'lf']]) {
    delete o[a]; delete o[b];
    if (p[b]) o[a] = mv(p[b]);
    if (p[a]) o[b] = mv(p[a]);
  }
  return o;
}

const FIST = { rc: 1, lc: 1 };
const hikiteR = { ru: [0.0, -0.55, 0.83], rf: [-0.35, -0.3, -0.89], rhr: -90 };
const hikiteL = { lu: [0.0, -0.55, 0.83], lf: [0.35, -0.3, -0.89], lhr: -90 };
const punchR = { ru: [-0.1, -0.22, -0.97], rf: [-0.1, -0.22, -0.97], rhr: 90 };
const punchL = { lu: [0.1, -0.22, -0.97], lf: [0.1, -0.22, -0.97], lhr: 90 };
const guardArms = { lu: [-0.3, -0.75, -0.55], lf: [0.12, 0.4, -0.92], ru: [0.4, -0.8, -0.4], rf: [-0.3, 0.7, -0.7], rhr: 0, lhr: 0 };
const armsDown = { ru: [0.12, -1, 0.0], rf: [0.05, -1, -0.1], lu: [-0.12, -1, 0.0], lf: [-0.05, -1, -0.1], rc: 0.3, lc: 0.3 };
const armsHip = { ...hikiteR, ...hikiteL };

// stance foot sets (shoulder width of the kid is about 0.32 m)
const zenkL = feet({ h: 0.52, L: { x: -0.15, z: -0.3 }, R: { x: 0.15, z: 0.43, yaw: -15 } });
const kibaF = feet({ h: 0.5, R: { x: 0.32, z: 0, ky: -60 }, L: { x: -0.32, z: 0, ky: 60 } });
const kokuL = feet({ h: 0.52, hy: -40, L: { x: -0.03, z: -0.4, yaw: 0 }, R: { x: 0.06, z: 0.12, yaw: -85 } });
const hachiji = feet({ R: { x: 0.15, z: 0, yaw: -20 }, L: { x: -0.15, z: 0, yaw: 20 } });
const musubi = feet({ R: { x: 0.04, z: 0, yaw: -45 }, L: { x: -0.04, z: 0, yaw: 45 } });
const heisoku = feet({ R: { x: 0.045, z: 0 }, L: { x: -0.045, z: 0 } });
const kamaeFeet = feet({ h: 0.57, hy: -35, L: { x: -0.1, z: -0.36, yaw: 0 }, R: { x: 0.2, z: 0.3, yaw: -20 } });

const raw = {
  stand: { ...armsDown },
  relaxed: { ...armsDown, ...hachiji },
  musubi: { ...armsDown, ...musubi, rc: 0.8, lc: 0.8 },
  heisoku: { ...armsDown, ...heisoku, rc: 0.8, lc: 0.8 },
  hachiji: { ...hachiji, ...armsDown, rc: 1, lc: 1 },
  // READY (yoi): feet shoulder width, fists in front of the belt
  yoi: { ...hachiji, ru: [0.2, -0.8, -0.3], rf: [-0.4, -0.35, -0.85], lu: [-0.2, -0.8, -0.3], lf: [0.4, -0.35, -0.85], ...FIST, rhr: 0, lhr: 0, lean: 2 },
  // BOW (rei): from the waist about 30 degrees, back straight, hands down the thighs
  rei: { ...musubi, lean: 30, hp: -20, ru: [0.12, -1, -0.1], rf: [0.05, -1, -0.15], lu: [-0.12, -1, -0.1], lf: [-0.05, -1, -0.15], rc: 0.3, lc: 0.3 },
  // KNEELING (seiza)
  seiza: { ...feet({ h: 0.17, R: { x: 0.07, z: 0.3, yaw: 180 }, L: { x: -0.07, z: 0.3, yaw: 180 } }), ru: [0.2, -0.9, -0.2], rf: [-0.3, -0.7, -0.6], lu: [-0.2, -0.9, -0.2], lf: [0.3, -0.7, -0.6], rc: 0.4, lc: 0.4 },

  // FRONT STANCE (zenkutsu-dachi), left foot forward. Front knee over the toes, back leg straight, hips square.
  zenkL: { ...zenkL, ...FIST, ...armsHip, lean: 2 },
  zenkL_gyaku: { ...zenkL, ...FIST, ...punchR, ...hikiteL, lean: 3, twist: -4 },
  zenkL_oi: { ...zenkL, ...FIST, ...punchL, ...hikiteR, lean: 3, twist: 6 },
  zenkL_gedan: { ...zenkL, ...FIST, lu: [-0.3, -0.55, -0.78], lf: [-0.15, -0.9, -0.4], lhr: 90, ...hikiteR, twist: -6, lean: 3 },
  zenkL_gedanPrep: { ...zenkL, ...FIST, ru: [0.2, -0.3, -0.93], rf: [-0.7, -0.2, -0.68], rhr: 40, lu: [-0.3, -0.6, -0.7], lf: [0.5, 0.2, -0.85], lhr: 0, twist: 12, lean: 2 },
  zenkL_age: { ...zenkL, ...FIST, lu: [-0.2, 0.25, -0.95], lf: [0.15, 0.95, -0.2], lhr: 130, ...hikiteR, twist: 4, lean: 2 },
  zenkL_soto: { ...zenkL, ...FIST, lu: [-0.2, -0.55, -0.8], lf: [0.25, 0.9, -0.3], lhr: -20, ...hikiteR, twist: 4, lean: 2 },
  zenkL_uchi: { ...zenkL, ...FIST, lu: [-0.5, -0.45, -0.75], lf: [-0.15, 0.92, -0.35], lhr: 0, ...hikiteR, twist: 4, lean: 2 },

  // HORSE STANCE (kiba-dachi): feet two shoulder-widths apart, toes forward, knees out over the toes, back straight
  kiba: { ...kibaF, ...FIST, ...armsHip },
  kiba_punchR: { ...kibaF, ...FIST, ...punchR, ...hikiteL, twist: -6 },
  kiba_punchL: { ...kibaF, ...FIST, ...punchL, ...hikiteR, twist: 6 },

  // BACK STANCE (kokutsu-dachi), left foot forward: 70% of the weight on the back leg, back toes turned out
  kokuL: { ...kokuL, ...FIST, ...hikiteR, ...hikiteL, twist: 30 },
  kokuL_soto: { ...kokuL, rc: 0.2, lc: 0.2, ru: [0.3, -0.55, -0.75], rf: [-0.1, 0.5, -0.85], lu: [-0.2, -0.6, -0.75], lf: [0.5, -0.1, -0.85], twist: 28, rhr: 0, lhr: 0 },

  // FIGHTING STANCE (kamae) for kumite practice: light on the feet, hands up
  kamae: { ...kamaeFeet, ...FIST, ...guardArms, lean: 4, twist: 20 },
  kamaeUp: { ...feet({ h: 0.57, hy: -35, L: { x: -0.1, z: -0.36, yaw: 0, y: 0.09 }, R: { x: 0.2, z: 0.3, yaw: -20, y: 0.09 } }), ...FIST, ...guardArms, lean: 4, twist: 20 },
  kamaeStep: { ...feet({ h: 0.57, hy: -35, L: { x: -0.1, z: -0.26, yaw: 0, y: 0.1 }, R: { x: 0.2, z: 0.4, yaw: -20, y: 0.06 } }), ...FIST, ...guardArms, lean: 6, twist: 20 },

  // FRONT KICK (mae-geri), right leg. Left foot is the pivot. Knee up, snap out, snap back, set down.
  maeStart: { ...feet({ h: 0.66, L: { x: -0.1, z: 0 }, R: { x: 0.12, z: 0.06 } }), ...FIST, ...guardArms, lean: 3 },
  maeChamber: { ...feet({ h: 0.665, L: { x: -0.1, z: 0 }, R: { x: 0.1, z: -0.22, y: 0.33, k: 1, p: 0 } }), ...FIST, ...guardArms, lean: -2 },
  maeKick: { ...feet({ h: 0.665, L: { x: -0.1, z: 0 }, R: { x: 0.1, z: -0.6, y: 0.64, k: 1, p: -15 } }), ...FIST, lu: [-0.3, -0.75, -0.55], lf: [0.12, 0.4, -0.92], ru: [0.2, -0.8, 0.5], rf: [-0.3, -0.5, -0.8], rhr: -90, lean: -8 },

  // ROUNDHOUSE KICK (mawashi-geri), right leg: knee up and across, hips turn, snap the lower leg
  mawStart: { ...feet({ h: 0.66, hy: -35, L: { x: -0.1, z: 0.0, yaw: 25 }, R: { x: 0.14, z: 0.2, yaw: -20 } }), ...FIST, ...guardArms, lean: 3, twist: 20 },
  mawChamber: { ...feet({ h: 0.665, hy: -40, L: { x: -0.1, z: 0, yaw: 60 }, R: { x: 0.2, z: 0.0, y: 0.5, ky: 45, k: 1, p: 60 } }), ...FIST, ...guardArms, twist: 20, tilt: -4 },
  mawKick: { ...feet({ h: 0.665, hy: 5, L: { x: -0.1, z: 0, yaw: 100 }, R: { x: 0.18, z: -0.6, y: 0.62, k: 1, p: 70 } }), ...FIST, lu: [-0.6, -0.4, -0.65], lf: [-0.1, 0.5, -0.85], ru: [0.4, -0.8, 0.4], rf: [-0.2, -0.5, -0.8], rhr: -60, lean: -4, twist: -10, tilt: -14 },

  // SIDE KICK (yoko-geri), right leg, body sideways: knee up, then thrust out with the blade of the foot, heel first
  yokoStart: { ...feet({ h: 0.66, hy: -85, L: { x: -0.1, z: 0 }, R: { x: 0.14, z: 0.06 } }), ...FIST, ...guardArms, twist: 55 },
  yokoChamber: { ...feet({ h: 0.665, hy: -85, L: { x: -0.1, z: 0 }, R: { x: 0.12, z: -0.1, y: 0.42, ky: -10, k: 1, p: 0 } }), ...FIST, ...guardArms, twist: 55 },
  yokoKick: { ...feet({ h: 0.665, hy: -85, L: { x: -0.1, z: 0 }, R: { x: 0.62, z: 0, y: 0.56, k: 1, p: 0, r: 90 } }), ...FIST, lu: [-0.3, -0.6, -0.7], lf: [0.3, 0.4, -0.8], ru: [0.4, -0.5, 0.3], rf: [0.2, -0.3, -0.9], twist: 55, tilt: -22 },

  // PARTNER holding a kick shield (arms forward, shield at belt height) and focus mitts
  hold: { ...feet({ h: 0.5, L: { x: -0.14, z: -0.25 }, R: { x: 0.14, z: 0.3, yaw: -10 } }), ru: [0.3, -0.85, -0.45], rf: [-0.25, -0.3, -0.92], lu: [-0.3, -0.85, -0.45], lf: [0.25, -0.3, -0.92], rc: 0.4, lc: 0.4, lean: 4 },
  holdMitts: { ...feet({ h: 0.5, L: { x: -0.14, z: -0.25 }, R: { x: 0.14, z: 0.3, yaw: -10 } }), ru: [0.3, -0.7, -0.62], rf: [-0.3, 0.45, -0.85], lu: [-0.3, -0.7, -0.62], lf: [0.3, 0.45, -0.85], rc: 0.3, lc: 0.3, rhr: -60, lhr: -60, lean: 4 },

  // passing step: left foot is the standing foot under the hips, right foot swings through
  stepMid: { ...feet({ h: 0.6, L: { x: -0.15, z: 0 }, R: { x: 0.15, z: -0.05, y: 0.16 } }), ...FIST, ...armsHip, lean: 3 },

  // WARM-UP and fitness
  highKnee: { ...feet({ h: 0.69, L: { x: -0.1, z: 0 }, R: { x: 0.1, z: -0.2, y: 0.4 } }), ru: [0.3, -0.5, 0.8], rf: [0.05, 0.1, -1], lu: [-0.3, -0.5, -0.8], lf: [-0.05, 0.2, -1], lean: -2, rc: 0.6, lc: 0.6 },
  jackOpen: { ...feet({ h: 0.69, R: { x: 0.3, z: 0, yaw: -20 }, L: { x: -0.3, z: 0, yaw: 20 } }), lift: 0.1, ru: [0.7, 0.7, 0], rf: [0.5, 0.85, 0], lu: [-0.7, 0.7, 0], lf: [-0.5, 0.85, 0], rc: 0.2, lc: 0.2 },
  armsUp: { ru: [0.2, 1, 0], rf: [0.1, 1, 0], lu: [-0.2, 1, 0], lf: [-0.1, 1, 0], rc: 0.2, lc: 0.2 },
  armsSide: { ru: [1, 0.05, 0], rf: [1, 0.05, 0], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0], rc: 0.2, lc: 0.2, ...hachiji },
  armCircle: { ru: [0.2, 0.15, -1], rf: [0.2, 0.15, -1], lu: [-1, 0.1, 0], lf: [-1, 0.1, 0], rc: 0.2, lc: 0.2 },
  twistStretch: { ...feet({ R: { x: 0.18, z: 0 }, L: { x: -0.18, z: 0 } }), twist: 45, ru: [1, 0.05, 0], rf: [1, 0.05, 0.1], lu: [-1, 0.05, 0], lf: [-1, 0.05, 0], rc: 0.2, lc: 0.2 },
  lungeStretch: { ...feet({ h: 0.5, L: { x: -0.1, z: -0.5 }, R: { x: 0.1, z: 0.4, y: 0.1 } }), lean: 8, ru: [0.3, -0.5, -0.8], rf: [0.0, -0.9, -0.3], lu: [-0.3, -0.5, -0.8], lf: [0.0, -0.9, -0.3], rc: 0.3, lc: 0.3 },
  quadStretch: { ...feet({ L: { x: -0.1, z: 0 }, R: { x: 0.1, z: 0.3, y: 0.5, k: 1, p: 40 } }), ru: [0.3, -0.8, 0.3], rf: [-0.1, -0.2, 0.97], lu: [-0.8, 0.3, -0.5], lf: [-0.4, 0.5, -0.5], rc: 0.4, lc: 0.4 },
  sitReach: { ...feet({ h: 0.1, R: { x: 0.12, z: -0.62, k: 1, p: 0 }, L: { x: -0.12, z: -0.62, k: 1, p: 0 } }), lean: 55, ru: [0.12, -0.5, -0.8], rf: [0.05, -0.5, -0.85], lu: [-0.12, -0.5, -0.8], lf: [-0.05, -0.5, -0.85], rc: 0.3, lc: 0.3 },
  squat: { ...feet({ h: 0.38, R: { x: 0.2, z: 0, yaw: -25, ky: -25 }, L: { x: -0.2, z: 0, yaw: 25, ky: 25 } }), lean: 18, ru: [0.3, -0.5, -0.8], rf: [-0.3, 0.1, -0.95], lu: [-0.3, -0.5, -0.8], lf: [0.3, 0.1, -0.95], rc: 0.3, lc: 0.3 },
  celebrate: { lift: 0.1, ru: [0.4, 0.9, 0], rf: [0.2, 1, 0], lu: [-0.4, 0.9, 0], lf: [-0.2, 1, 0], rc: 1, lc: 1 },
  point: { ru: [0.15, -0.9, -0.1], rf: [0.05, -0.8, -0.5], lu: [-0.5, -0.1, -0.85], lf: [-0.3, 0.05, -0.95], rc: 0.3, lc: 0.1 },
  hands: { ru: [0.7, -0.6, 0.1], rf: [-0.5, -0.7, -0.3], lu: [-0.7, -0.6, 0.1], lf: [0.5, -0.7, -0.3], rc: 0.4, lc: 0.4 },
  reach: { ru: [0.3, 0.9, -0.3], rf: [0.2, 0.9, -0.4], lu: [-0.3, 0.9, -0.3], lf: [-0.2, 0.9, -0.4], rc: 0.1, lc: 0.1, lean: -4 },
  balance: { ...feet({ L: { x: -0.08, z: 0 }, R: { x: 0.08, z: -0.18, y: 0.4 } }), ru: [0.7, -0.5, 0.2], rf: [-0.6, -0.6, -0.1], lu: [-0.7, -0.5, 0.2], lf: [0.6, -0.6, -0.1], rc: 0.4, lc: 0.4 },
};

// the right-foot-forward versions of the left-foot-forward stances are mirrors
const OUT = { ...raw };
for (const [name, p] of Object.entries(raw)) {
  if (/^(zenk|koku)L/.test(name) || /^kiba_punchL$/.test(name)) OUT[name.replace('L', 'R')] = mirror(p);
}
OUT.kiba_punchR = mirror(raw.kiba_punchL);
for (const n of ['maeStart', 'maeChamber', 'maeKick', 'mawStart', 'mawChamber', 'mawKick', 'quadStretch', 'yokoStart', 'yokoChamber', 'yokoKick', 'kamae']) OUT[n + 'L'] = mirror(raw[n]);
export const POSES = OUT;
