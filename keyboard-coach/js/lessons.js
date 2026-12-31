// All 3D lessons. Format notes are at the top of lessons-a.js.
import { LESSONS_A } from './lessons-a.js';
import { LESSONS_B } from './lessons-b.js';
export const LESSONS = [...LESSONS_A, ...LESSONS_B];
export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
