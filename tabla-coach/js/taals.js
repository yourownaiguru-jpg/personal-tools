// Taals (rhythm cycles) and the bols (syllables). Pure data, no three.js. Written in a common beginner form; schools differ a little.
// mark: tali (clap) 'X' on the first beat (sam) and numbers on the other claps, '0' = khali (wave), '' = just count.
// bols: one token per beat; a group "(Ti Ra Ki Ta)" is one beat split into equal parts.

export const DEVA = {
  Dha: 'धा', Dhin: 'धिन', Dhi: 'धि', Na: 'ना', Ta: 'ता', Tin: 'तिन', Tun: 'तून', Tu: 'तू', Te: 'ते', Ti: 'ति', Ge: 'गे', Ghe: 'घे',
  Ke: 'के', Ka: 'का', Kat: 'कत', Ra: 'रा', Ki: 'कि', Re: 'रे', '-': '–',
};
export const devaOf = (b) => DEVA[b] || b;

export const TAALS = {
  keherwa: { id: 'keherwa', name: 'Keherwa', deva: 'कहरवा', beats: 8, vib: [4, 4], mark: ['X', '', '', '', '0', '', '', ''], bols: 'Dha Ge Na Ti Na Ka Dhi Na',
    note: 'The friendly first taal: 8 beats in two halves of 4. Used in light music, bhajans and film songs.' },
  dadra: { id: 'dadra', name: 'Dadra', deva: 'दादरा', beats: 6, vib: [3, 3], mark: ['X', '', '', '0', '', ''], bols: 'Dha Dhi Na Dha Tu Na',
    note: 'A swaying 6-beat taal in two halves of 3. Think of a lullaby rock: ONE-two-three, FOUR-five-six.' },
  teentaal: { id: 'teentaal', name: 'Teentaal', deva: 'तीनताल', beats: 16, vib: [4, 4, 4, 4], mark: ['X', '', '', '', '2', '', '', '', '0', '', '', '', '3', '', '', ''],
    bols: 'Dha Dhin Dhin Dha Dha Dhin Dhin Dha Dha Tin Tin Ta Ta Dhin Dhin Dha', note: 'The most common taal of classical tabla: 16 beats in four sets of 4. Clap, clap, wave, clap.' },
  jhaptaal: { id: 'jhaptaal', name: 'Jhaptaal', deva: 'झपताल', beats: 10, vib: [2, 3, 2, 3], mark: ['X', '', '2', '', '', '0', '', '3', '', ''],
    bols: 'Dhi Na Dhi Dhi Na Ti Na Dhi Dhi Na', note: 'A 10-beat taal split 2 + 3 + 2 + 3. The uneven groups give it a lovely lilt.' },
  ektaal: { id: 'ektaal', name: 'Ektaal', deva: 'एकताल', beats: 12, vib: [2, 2, 2, 2, 2, 2], mark: ['X', '', '0', '', '2', '', '0', '', '3', '', '4', ''],
    bols: 'Dhin Dhin (Dha Ge) (Ti Ra Ki Ta) Tu Na Kat Ta (Dha Ge) (Ti Ra Ki Ta) Dhi Na', note: 'A 12-beat taal in six sets of 2, often used for slow, grand pieces. Markings vary between schools.' },
};

// "Dha (Ti Ra Ki Ta) -" -> [{ beat: 0, parts: ['Dha'] }, { beat: 1, parts: ['Ti','Ra','Ki','Ta'] }, { beat: 2, parts: ['-'] }]
export function parseBols(str) {
  const toks = str.match(/\([^)]*\)|\S+/g) || [];
  return toks.map((t, i) => ({ beat: i, parts: t.startsWith('(') ? t.slice(1, -1).trim().split(/\s+/) : [t] }));
}
export function flatBols(str) { return parseBols(str).flatMap((b) => b.parts); }
export const taalBeats = (id) => parseBols(TAALS[id].bols);

// which hand(s) play a bol: R = dayan (right hand, small drum), L = bayan (left hand, big drum)
// (the Ta that ends Ti Ra Ki Ta is a closed one: see strokesOf)
export const BOLS = {
  Na: [['R', 'Na']], Ta: [['R', 'Na']], Tin: [['R', 'Tin']], Tun: [['R', 'Tun']], Tu: [['R', 'Tun']], Te: [['R', 'Te']], Ti: [['R', 'Te']], Re: [['R', 'Re']], Ra: [['R', 'Re']],
  Ge: [['L', 'Ge']], Ghe: [['L', 'Ge']], Ke: [['L', 'Ke']], Ka: [['L', 'Ke']], Kat: [['L', 'Ke']], Ki: [['L', 'Ke']],
  Dha: [['R', 'Na'], ['L', 'Ge']], Dhin: [['R', 'Tin'], ['L', 'Ge']], Dhi: [['R', 'Tin'], ['L', 'Ge']],
};
// the strokes of part j of a beat: after Ki, Ta is the closed tap of tirakita, anywhere else it is the ringing Na
export const strokesOf = (parts, j) => (parts[j] === 'Ta' && parts[j - 1] === 'Ki' ? BOLS.Te : BOLS[parts[j]]);
// the sound of each bol (what the synth plays): voices per hand
export const VOICE = { Na: 'na', Tin: 'tin', Tun: 'tun', Te: 'te', Re: 'te', Ge: 'ge', Ke: 'ke' };
