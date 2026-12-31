# Language Coach

A free, private, two-year plan to learn **Hindi, Kannada, Tamil, French or German**, with spoken audio.

- 104 weeks, three short sessions a week (about 15 minutes each): learn and listen, listen and repeat, then a quiz.
- Beginner (A1, weeks 1-40), Elementary (A2, weeks 41-80), Intermediate start (B1, weeks 81-104). Check-up quizzes at weeks 26, 52, 78 and 104.
- Per language: 26 units, 312 words, about 104 phrases and 130 lines of conversation. Hindi, Kannada and Tamil start with the vowel sounds and letters, then every word is shown in the native script with an English-letter guide. French and German are respelled so you can say them as you read.
- Audio uses the voices already on the device (Web Speech API). Nothing is downloaded or uploaded, and online voices are off unless you allow them in Settings. 🔊 normal speed, 🐢 slow, auto "listen and repeat", role-play a conversation as speaker A or B, hear-and-pick quizzes.
- Spaced review: words you miss come back in Review.
- Progress is saved only in this browser (`language-coach.v1`). No login, no cookies, no tracking, strict CSP.

## Honest limits
- It teaches a careful beginner foundation (about 300 words per language), not fluency. Pair it with real conversation.
- Voices differ by device. Some phones and computers have no Kannada or Tamil voice until one is installed (Settings explains how).
- The word lists were written with care but have not been reviewed by a native speaker for every regional variation. Please check unusual words with one.

## Tests
- `node tests/validate.mjs`: 26 units per language, 12 words, 4-6 phrases and 5-6 dialogue lines per unit, correct script for each language, no stray text.
- `smoke.html` (run in a browser, or `--dump-dom` in headless Chrome): drives the real app across all five languages. Audio itself cannot be tested headless.
