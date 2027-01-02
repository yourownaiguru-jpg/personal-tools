# Story mode (2.5D)

Characters are drawn on a 2D canvas with code, used as textures on flat planes, and placed in a
three.js scene with a floor, sky, props, lights and a perspective camera. Remotion renders it frame
by frame.

## Project layout

| File | Holds |
|---|---|
| `script.ts` | Lines per shot: speaker, words, length in frames |
| `shots.ts` | Per shot: camera path, who stands where, pose and face over time |
| `cast.ts` | One drawing function per character, taking a pose and a face |
| `sets.ts` | Places, built from simple 3D shapes and canvas textures |
| `anim.ts` | Easing, anticipation-action-settle, blink and idle helpers |

Keep one file per film for script and shots, and share cast and sets between films.

## Characters

- A face is a named preset (calm, happy, doubt, scold, wide-eyed...), not a blend.
- Pose is a few joints: head tilt, each arm, body lean, squash.
- Give every character one silhouette feature (a bun, glasses, a crown).
- For shadows from a flat plane, set `alphaTest` and a matching `customDepthMaterial`.

## Story shape (about 2 minutes)

Hook question or problem, then 3 attempts or steps that grow, a surprise, a warm ending, one-line
moral. Give children sound words to shout.

## Rendering

`npx remotion render src/index.tsx Story out/story.mp4 --crf=19`. If frames come out black, change
`Config.setChromiumOpenGlRenderer` in `remotion.config.ts` from `angle` to `swangle`.
Run at most two renders at once on a laptop.
