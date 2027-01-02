# Sports mode (true 3D)

A figure made of jointed parts (hips, spine, head, upper and lower arms and legs) moves between key
poses. Because it is real 3D, the same move can be shown from the front, side or behind.

## Define a move

A move is a list of keys: time in seconds plus joint angles. Ease between keys. Typical keys:
ready, load (anticipation), contact, follow-through, recover. Keep planted feet still.

## Reel template: "Can your kid do this?" (12 to 15 s)

| Time | Screen |
|---|---|
| 0 to 2 s | The move at full speed, with the question on screen |
| 2 to 5 s | 3, 2, 1 |
| 5 to 11 s | Slow motion from the side, with the answer and the key body part highlighted |
| 11 to 15 s | Once more at full speed, "Try it 5 times", where the lesson lives |

## Reusing the Personal Tools coaches

The coaches at https://github.com/yourownaiguru-jpg/personal-tools have richer rigs and reviewed
camera angles (`<sport>-coach/js/rig.js`, `viewer.js`, `lessons.js`). `viewer.setTime(t)` draws any
instant, so a page can step through time and save each frame as an image. See
`<sport>-coach/tests/reps.html` for a working example of loading a lesson and seeking.

The coach lessons have not all been checked by a sports coach. Have the move checked before posting.
