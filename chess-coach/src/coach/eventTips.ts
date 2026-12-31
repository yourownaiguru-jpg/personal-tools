// Tips for playing an event against opponents in a rating band. General chess guidance for children and
// parents preparing for a tournament. They describe what players in each band usually do; they are not
// measured from any games and do not depend on this app's engine.

export interface EventBand {
  id: string
  label: string        // the band as shown to the user
  min: number          // inclusive
  max: number          // inclusive
  typical: string      // what opponents in this band usually do
  plan: string[]       // what to aim for in your own game
  watchOut: string[]   // traps that cost points in this band
  beforeGame: string   // one thing to prepare
}

export const EVENT_BANDS: EventBand[] = [
  {
    id: 'u800', label: 'Under 800', min: 0, max: 800,
    typical: 'Pieces get left hanging, both sides move fast, and checkmates in one or two moves are often missed.',
    plan: [
      'Before every move ask: what can my opponent capture, and what does my move leave unprotected?',
      'Look for checks and captures first. Many games are won by a free piece.',
      'Castle early and keep the king safe, then bring the rooks to the centre.',
    ],
    watchOut: [
      'Moving the same piece twice in the opening while others stay at home.',
      'Forgetting a threat from a piece on the other side of the board, such as a bishop or rook on an open file.',
    ],
    beforeGame: 'Practise the Chess Practice puzzles on hanging pieces and mate in one.',
  },
  {
    id: 'b801', label: '801 to 1200', min: 801, max: 1200,
    typical: 'Players know the basic rules and openings, and they usually see one-move tactics. Mistakes come in the middlegame.',
    plan: [
      'Develop all your pieces before attacking, and aim for the centre with pawns and knights.',
      'Check each move for forks, pins and skewers. Two-move tactics often decide the game.',
      'Trade pieces when you are ahead, and keep the extra piece or pawn protected.',
    ],
    watchOut: [
      'Attacking too early with the queen. It gets chased by minor pieces and loses time.',
      'Pawn moves that weaken the king, such as moving the pawns in front of a castled king.',
    ],
    beforeGame: 'Learn three basic opening lines for White and Black, and the first five moves of each.',
  },
  {
    id: 'b1201', label: '1201 to 1500', min: 1201, max: 1500,
    typical: 'Openings are known, tactics are often spotted, and the game is decided by plans in the middlegame and by endgames.',
    plan: [
      'Pick a simple plan from the position: a weak pawn to attack, an open file for a rook, or a good square for a knight.',
      'Count the pieces attacking and defending every square before a capture.',
      'In endgames, activate the king early and push a passed pawn if you have one.',
    ],
    watchOut: [
      'Tactics that look good but lose to a counter-attack. Check the opponent\'s reply to your forcing move.',
      'Rushing a plan without first checking that your own king is safe.',
    ],
    beforeGame: 'Practise two-move combinations and basic endgames: king and pawn, and rook and pawn.',
  },
  {
    id: 'b1501', label: '1501 to 1800', min: 1501, max: 1800,
    typical: 'Players are consistent, avoid simple blunders, and win with better pawn structure, piece activity and small advantages.',
    plan: [
      'Keep the pieces coordinated: each piece should defend another or support a plan.',
      'Improve your worst piece before you start an attack.',
      'When you are equal, avoid unnecessary risk and wait for the opponent to create a weakness.',
    ],
    watchOut: [
      'Missing the opponent\'s strongest reply in a quiet position. Ask: what would I play if I were them?',
      'Time trouble. Decide early which positions need long thought and which can be played quickly.',
    ],
    beforeGame: 'Study pawn structures from your openings and the plans that go with them.',
  },
  {
    id: 'b1801', label: '1801 to 2000', min: 1801, max: 2000,
    typical: 'Openings are prepared, positions are understood well, and small inaccuracies are punished. Games are often long.',
    plan: [
      'Choose an opening you know well and play the main line, not a surprise you have not studied.',
      'Look for improvements on known moves, and calculate forcing lines carefully.',
      'Manage the clock: keep a steady pace and save time for critical moments.',
    ],
    watchOut: [
      'Prepared lines the opponent knows better. Have a plan B from the position you know.',
      'Shallow calculation in sharp positions. Check every check, capture and threat.',
    ],
    beforeGame: 'Review your own last three games and the openings your opponents are likely to use.',
  },
]

/** The band for a rating, or undefined if the rating is outside 0 to 2000 (the bands cover that range). */
export function bandFor(rating: number): EventBand | undefined {
  return EVENT_BANDS.find(b => rating >= b.min && rating <= b.max)
}
