# Improvement list (from the critique of 2026-12-31)

A friend tried Guitar and Basketball and said they were not useful. This list comes from opening them
fresh on a phone-sized screen, plus what the build notes admit. Items marked **done** are in the repo.

## Done (quick wins)

1. **Plan shows at once, not a blank page.** Each coach's `index.html` now shows "Loading the plan…" and
   "Loading the 3D lesson…" until the scripts run. The loading note is removed when the 3D starts.
2. **"Start here" card on the This week tab.** One big button starts a 15-minute session.
3. **Shorter sessions.** The 15-minute session is a warm-up (4 min), one main skill (8 min) and a
   cool-down (3 min). It does not tick the full session as done. Applies to all 13 coaches.
   Note: the timer header still says "Session 1A · block 1 of 3" for the quick run. Change the label later.
4. **Warm-ups repeat** until Next is pressed (merged earlier, PR #56).

The 15-minute card is wired into all 13 coaches, including the four music coaches.

Checks: all 13 smoke tests pass on a clean profile (sports and martial arts 23/0 each, Guitar 37/0,
Drums 39/0, Keyboard 42/0, Tabla 44/0). In Chrome, badminton's 15-minute start opens at 4:00 with 3 blocks.

## Not done yet (planned)

5. **Open every coach on a key-move lesson, not an overview.** Done for 12 coaches: first-time visitors (no level chosen)
   open on Clear (badminton), Dribbling (basketball), Jab (boxing), Straight drive (cricket), Dribbling (football),
   Reverse punch (karate), Straight punch (kung fu), Middle punch (taekwondo), Forehand (tennis), Strumming (guitar),
   Finger numbers (keyboard), One good stroke (drums) and Na (tabla).
   Checked in the browser: basketball opens on Dribbling. Badminton clear now opens closer on the player (distance 5.8 to 3.6) and
   Cricket straight drive closer on the batter (5 to 3.4). Both checked in Chrome; smoke tests 23/0 each.
6. **Guitar: chord diagrams.** Done for the seven chords taught (Em, Am, D, A, E, C, G) from the lesson shapes:
   a fretboard with x (not played), o (open) and finger numbers, shown under the caption on chord steps.
   Song sheets: done for nine tunes (Learn tab, "Song sheets"): lyrics with chord names, the tune as note names, a strum guide, a tip and a print button. Tests: node tests/songs.mjs.
7. **Guitar: hand fix.** Partly done: the floating "T" thumb badge, which made it look as if the thumb was on the fretboard, now shows only in the fretting-hand lesson. The fingertips already land on the strings. The forearm is now slimmer (about 5 cm across, was 6-7 cm) and the pick is a little bigger, checked in Chrome. The rest of the hand detail is item 13.
   Original note:  In the C-chord step the fretting hand floats off the neck, the numbered badges
   hover above the strings, and the thumb badge shows on the wrong side of the neck. Fix the rig's hand
   pose and keep the thumb behind the neck.
8. **Guitar: tab strip and sound.** Done: on a chord step the strip now shows the chord as tab (0 open, x not played),
   and the first tap anywhere turns sound on unless the player muted it.
9. **Guitar: microphone tuner.** Done (Gear and care tab). YIN pitch detection on the device, tested on synthetic notes (node tests/pitch.mjs) and end to end in Chrome with a synthetic tone. Not yet tried with a real guitar or a noisy room.
10. **Keyboard: stool poses.** Checked in a real browser: they read clearly (too low shows knees up and arms reaching; too high shows feet in the air with a label). The earlier note came from small headless renders. No change needed.
    Original note:  "Too low" and "too high" look alike. Parent point and thumbs-up barely
    show from the parent camera.
11. **Drums: done.** Foot taps are in the sync test (138 pedal strokes, all within 0 ms of the note). The small-room camera stays inside the room. The blank view came from a real bug, not the test server: the lighting pipeline was created at 1x1 pixels and never resized, so every drum lesson drew nothing. It now sizes itself when created. Checked in Chrome: the pad lesson shows the child on the stool with the pad on the table. Drums smoke 39/0; audio test 73 PASS, 0 FAIL.
    Original note: **Drums: foot taps are not in the sync test.** Measure them too. Some camera angles clip scenery,
    such as the bed in the small-room pad lesson.
12. **Tabla: parent hand poses.** Checked in a real browser: clap (hands apart then together), wave (one raised hand) and the kneel (sitting on heels) all read clearly. The half-lotus pose is defined but no lesson uses it. No change needed.
13. **Hand and finger detail.** The hands are simple blocks and the finger curl is crude in most coaches.
14. **Mobile layout.** Checked at 390 px wide for Guitar, Keyboard, Drums, Tabla, Badminton and Basketball: no sideways scroll. Not checked: every tab on every coach.
    Original note:  Phone widths were not checked for Guitar, Keyboard, Tabla or Guitar's sound panel.
15. **Real-device checks: partly done.** Checked in a 390 px-wide frame for all 13 coaches: no sideways scroll, and each 3D stage has a sized canvas (the drum bug from item 11 would have shown here). Still needs a real phone: audio timing and speed, and touch behaviour, cannot be checked on a desktop.
16. **Real content review: needs a teacher (not done).** A teacher or coach should review the drill lists (108 guitar, 100 tabla,
    92 keyboard, 89 drums) and the tabla stroke choices, which differ between schools.
17. **Ask the friend: needs you to send it (not done).** Three questions: what did you expect, where did you stop, would you use it
    with a child?
18. **Stop adding new tools for now.** Polish two or three flagship tools instead: Language Coach,
    Guitar and one sport.

## Language Coach
- Listen-and-check on a real phone for Tamil and Kannada (voices vary).
- Native-speaker review of the word lists.

## Notes from checking the openers (2026-12-31)
- A forced close-up camera on the opener was tried and reverted: it did not take effect in badminton and cricket and gave a gray screen in football. The right fix is to shorten the camera distance in each opener lesson's own `cam`.
- Badminton (clear) and cricket (straight drive) open on wide shots with a small child; the others were not re-checked. Headless Chrome renders some football lessons as sky, so judge openers in a real browser.
- Football and karate showed a permanent "Loading the 3D lesson…" banner (a bug from the quick wins); fixed.

## Status after the last round
- Done this round: the drum blank-view fix (item 11), closer opening shots for Badminton clear and Cricket straight drive (item 4), a check of all 21 drum lessons (item 5), and a slimmer forearm and bigger pick for the guitar (item 7).
- Open: polish the flagship tools (item 18) and hand and finger detail across coaches (item 13). Both are large design jobs that need a decision on scope.
- Cleanup: about 22 old worktrees remain under /Users/mahadev/Desktop/Claude/. Their branches have commits that are not ancestors of main (squash merges), so they were not removed automatically.

## Hand detail (item 13): badminton grip
- Done: the racket hand now wraps its four fingers and thumb round the handle, built in the racket's own frame so it follows the racket. Before, the fingers curled in the palm's plane and the handle ran through the palm. Checked in Chrome from the side: the hand now reads as a handshake grip with the thumb on top. Badminton smoke 23/0; content check passes.
- Tennis: the same racket-grip wrap is now in place, checked in Chrome (thumb on top, fingers round the handle). Tennis smoke and content checks run in the PR.
- Still open: any other coach that holds a racket or bat (check which ones), and general finger detail for the other hands. The non-racket hands (basketball, football, kung fu) are unchanged.
