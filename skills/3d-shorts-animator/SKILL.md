---
name: 3d-shorts-animator
description: Make vertical 3D-style animated videos with code (Remotion and three.js) for Reels, YouTube Shorts and X. Use when the user wants an animated story or explainer short, a "3D animation" for social media, or a sports or skill coaching animation such as a batting stroke, a badminton clear or a "can your kid do this?" quiz reel.
---

# 3D shorts animator

Turns a story or a coaching move into a 1080x1920 video. Everything is drawn by code, so characters
stay the same in every shot and no video-generation credits are needed.

## Pick the mode first

| Mode | What it looks like | Use for | Guide |
|---|---|---|---|
| **Story** | Flat, hand-drawn-style characters standing in a 3D set, with a moving camera and shadows (2.5D) | Folk tales, explainers, family stories | `references/story-mode.md` |
| **Sports** | A true 3D jointed figure that can be seen from any side | Technique, footwork, drills, quiz reels | `references/sports-mode.md` |

Say which one you are making. Do not call story mode fully 3D, and do not promise film-studio realism.

## Ask only what is missing

1. The story or the move, and who it is for.
2. Length (default 15 to 30 s for a reel; a story up to 3 minutes).
3. Voice: the user records it (default, give a timed script), or silent with captions.

## Steps

1. Check `node -v` (18 or newer). Copy `starter/` to a new working folder, then run `npm install`.
   Installing downloads packages and a headless browser, so tell the user first.
2. Write the script or move as data: a list of shots with start, length, camera and caption.
3. Show one still per shot (`npx remotion still ...`) and get agreement before the full render.
4. Render a half-size preview, look at frames from it, fix, then render full size.
5. Deliver the MP4, a timed read-aloud sheet if voice is to be added, a cover frame and a caption.

## Rules that make it watchable

- Movement in the first second: a face, an action or a question. No logo intro.
- One idea per shot, 2 to 5 s per shot, camera always moving a little.
- Change expressions in a single frame and hold them. Blink every few seconds.
- A move has anticipation, action and settle. Teach in real time, then slow motion.
- Captions large, inside the middle 80% of the height, at most two lines.
- Animation must depend only on the frame number: no `Math.random()`, no timers, no CSS animation.
- Nothing passes through anything: check feet on the floor and hands on objects.

## Rules that keep it safe

- Draw original characters. No copyrighted characters, studio styles by name, or copied music.
- Do not draw a recognisable real person or use a child's real name, school or face without the
  parent's clear decision to publish it.
- Treat a sports move as unchecked until someone who knows the sport has watched it. Say so.
- Keep credits for any third-party model, texture, font or sound (`references/libraries.md`).
- Never upload or schedule a video unless the user asks.

## Terms

Free to use, change and share, including for commercial videos. Libraries keep their own licences; see
`references/libraries.md`.
