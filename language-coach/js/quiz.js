// Builds multiple-choice quizzes. Three question types: hear it, see it, and find the word for a meaning.
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export function makeQuiz(targets, pool, count, canHear) {
  const picks = shuffle(targets).slice(0, count);
  const kinds = canHear ? ['hear', 'see', 'rev'] : ['see', 'rev'];
  return picks.map((it, i) => {
    const type = kinds[i % kinds.length];
    const same = pool.filter((x) => x.k !== it.k && x.e !== it.e && (type === 'rev' ? x.n !== it.n : true));
    const near = shuffle(same.filter((x) => x.kind === it.kind));
    const rest = shuffle(same.filter((x) => x.kind !== it.kind));
    const wrong = [];
    for (const c of [...near, ...rest]) { const key = type === 'rev' ? c.n : c.e; if (!wrong.some((w) => (type === 'rev' ? w.n : w.e) === key)) wrong.push(c); if (wrong.length === 3) break; }
    return { item: it, type, options: shuffle([it, ...wrong]) };
  });
}
