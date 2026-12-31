// Event preparation by opponent rating band. Each band has several topics; each topic has why it matters,
// what to look for in your own game, typical mistakes, and worked examples taken from Chess Practice (checked
// with Stockfish). Topics link back to the Chess Practice day that trains them. This is general coaching
// guidance; it describes what players in each band usually do and is not measured from games.

export interface PrepTopic {
  id: string
  title: string
  why: string[]           // why it matters at this level
  lookFor: string[]       // what to check on every move
  mistakes: string[]      // what costs points at this level
  examples: { puzzle?: string; game?: string; note: string }[]   // puzzle or game ids from prepareExamples.ts, with a plain-words note
  practiceDay: number     // Chess Practice day to train it
  concepts: string[]      // names to look up
}

export interface PrepBand {
  id: string
  label: string
  min: number
  max: number
  intro: string
  beforeGame: string[]    // a short checklist for the day
  topics: PrepTopic[]
}

export const PREP_BANDS: PrepBand[] = [
  {
    id: 'u800', label: 'Under 800', min: 0, max: 800,
    intro: 'Games at this level are decided by pieces left hanging and by missed one- and two-move tactics. Being careful beats being clever.',
    beforeGame: ['Warm up with 10 hanging-piece puzzles from Day 1.', 'Agree with yourself: check every capture and every check.', 'Play calmly; do not hurry the first ten moves.'],
    topics: [
      {
        id: 'hanging', title: 'Free pieces and hanging pieces',
        why: ['Most games at this level are won by a piece that nobody was guarding.', 'Losing a piece for nothing is the most common reason to lose.'],
        lookFor: ['Which of my pieces is attacked, and is it defended?', 'Which of the opponent\'s pieces is attacked and undefended?', 'After my move, what can the opponent capture?', 'Is my move a capture that is then recaptured by a pawn or piece I did not see?'],
        mistakes: ['Moving a piece without checking what it leaves behind.', 'Taking a guarded piece when you lose more after the recapture.'],
        examples: [
          { puzzle: 'D1S1', note: 'Black\'s bishop on c6 is not protected. Your knight takes it for free.' },
          { puzzle: 'D1C1', note: 'A bishop guarded by a pawn can still be taken, because the pawn recapture is worth less than the bishop.' },
        ],
        practiceDay: 1, concepts: ['Hanging piece', 'Guarded and attacked squares'],
      },
      {
        id: 'mate1', title: 'Checkmate in one move',
        why: ['A missed checkmate in one is the most painful mistake at this level.', 'Checking for mate first saves games.'],
        lookFor: ['Does any move give check that the king cannot escape from?', 'Is my queen or rook able to reach the square next to the king?', 'Before a quiet move, check whether the opponent has mate in one against you.'],
        mistakes: ['Checking only the obvious checks and missing the queen move to a square next to the king.', 'Stalemating the opponent (no legal move, but not in check), which is a draw.'],
        examples: [
          { puzzle: '3.1a', note: 'The queen move to g7 is checkmate.' },
          { puzzle: '9.6a', note: 'A back-rank checkmate with the rook.' },
        ],
        practiceDay: 2, concepts: ['Back-rank mate', 'Stalemate'],
      },
      {
        id: 'forks', title: 'Forks: one piece attacks two',
        why: ['A fork wins a piece when the two attacked pieces cannot both be saved.', 'Knights and pawns are the usual forkers at this level.'],
        lookFor: ['Can a knight or pawn land on a square that attacks two pieces at once?', 'Can the check and the attack be combined?', 'Are my own pieces placed so that the opponent can fork them?'],
        mistakes: ['Moving a piece next to two enemy pieces without checking the knight jumps.', 'Forgetting that the king must move out of check, so the forking piece wins the other one.'],
        examples: [
          { puzzle: '4.4a', note: 'The rook checks the king and attacks the bishop; the king must move and the bishop is lost.' },
          { puzzle: '11.8a', note: 'A pawn push forks two black pieces at once.' },
        ],
        practiceDay: 3, concepts: ['Fork', 'Knight fork'],
      },
      {
        id: 'pins', title: 'Pins and skewers',
        why: ['A pinned piece cannot move without losing a more valuable piece behind it.', 'A skewer is the same idea with the valuable piece in front.'],
        lookFor: ['Is any opponent piece in line with its king or queen?', 'Can I attack the pinned piece one more time than it is defended?', 'Is one of my pieces pinned?'],
        mistakes: ['Trying to win a pinned piece that is still defended enough.', 'Moving my own pinned piece when that loses the piece behind it.'],
        examples: [
          { puzzle: '5.1a', note: 'The black knight is pinned to its king. A pawn attack wins it.' },
          { puzzle: 'D4X1', note: 'The king and rook are on the same row; a rook check skewers them.' },
        ],
        practiceDay: 4, concepts: ['Pin', 'Skewer'],
      },
    ],
  },
  {
    id: 'b801', label: '801 to 1200', min: 801, max: 1200,
    intro: 'Players know the rules and the basic openings. Games are decided by two-move tactics, discovered attacks and pawn promotion.',
    beforeGame: ['Choose one opening you know well and its first five moves.', 'Before each capture, count attackers and defenders.', 'Look for checks, captures and threats in that order.'],
    topics: [
      {
        id: 'mate2', title: 'Two-move checkmates',
        why: ['Two-move mates appear often when a king is short of squares.', 'Finding them quickly saves time on the clock.'],
        lookFor: ['Which checks drive the king to a bad square?', 'Can a rook or queen sacrifice open a path for mate?', 'Is the king boxed in by its own pieces?'],
        mistakes: ['Giving check without checking the king\'s reply.', 'Trading the queen when a mating attack is available.'],
        examples: [
          { puzzle: '3.1b', note: 'Bring the king up first, then the queen gives mate in two.' },
          { puzzle: '9.2b', note: 'A rook check forces the queen to recapture; the second rook delivers mate.' },
        ],
        practiceDay: 2, concepts: ['Mate in two', 'Back-rank mate'],
      },
      {
        id: 'discovered', title: 'Discovered attacks and checks',
        why: ['Moving a piece can uncover an attack from another piece behind it.', 'These often win material because the opponent is busy with the check.'],
        lookFor: ['Is one of my pieces standing between my rook or bishop and an enemy piece?', 'If that piece moves with a threat of its own, what does the uncovered piece attack?', 'Can the opponent block the uncovered attack, and does that block lose something else?'],
        mistakes: ['Forgetting the uncovered attack when the opponent blocks it.', 'Moving a piece that was blocking an opponent\'s attack on my own king.'],
        examples: [
          { puzzle: '6.2a', note: 'A discovered check from the bishop wins the black rook.' },
          { puzzle: '6.3a', note: 'A knight move gives a discovered checkmate.' },
        ],
        practiceDay: 6, concepts: ['Discovered attack', 'Discovered check'],
      },
      {
        id: 'promotion', title: 'Pawn promotion',
        why: ['A passed pawn that reaches the last rank becomes a queen, which wins most games.', 'Knowing the race counts stops you from losing a pawn that would have promoted.'],
        lookFor: ['Is one of my pawns past all enemy pawns on its file?', 'Can I promote with check or with a capture?', 'Count the moves to promotion for both sides.'],
        mistakes: ['Pushing a pawn that is then captured because the enemy king is closer.', 'Promoting to a queen when a knight would give mate or win more.'],
        examples: [
          { puzzle: '13.5a', note: 'Both pawns promote; the order of the moves decides who ends with the queen.' },
          { puzzle: '13.7a', note: 'The pawn promotes to a queen with checkmate.' },
        ],
        practiceDay: 5, concepts: ['Passed pawn', 'Promotion'],
      },
      {
        id: 'opening', title: 'Opening: develop, centre, king safety',
        why: ['Early attacks on f7 or f2 can win the game if the king is not protected.', 'Pieces that stay at home cannot help in the middlegame.'],
        lookFor: ['Have I moved my pieces out and castled?', 'Is f7 or f2 defended after my move?', 'Has the opponent left a weak square near the king?'],
        mistakes: ['Moving the same piece twice in the opening while others stay at home.', 'Moving the pawns in front of my own castled king.'],
        examples: [
          { puzzle: '11.5a', note: 'Black forgot to protect f7. The queen takes on f7 with checkmate.' },
          { puzzle: '11.7a', note: 'A knight checkmate after White grabbed too many pawns and rooks.' },
        ],
        practiceDay: 5, concepts: ['Development', 'Castling'],
      },
    ],
  },
  {
    id: 'b1201', label: '1201 to 1500', min: 1201, max: 1500,
    intro: 'Tactics are usually seen, so the difference is in planning, endgames and not allowing the opponent\'s counter-tactics.',
    beforeGame: ['Pick one plan for the middlegame (an open file, a weak pawn or a good square).', 'Before a forcing move, check the opponent\'s best reply.', 'Know the basic king and pawn endgames.'],
    topics: [
      {
        id: 'overload', title: 'Overloaded defenders and double attacks',
        why: ['A defender that guards two things cannot guard both when it is attacked.', 'These are the usual winning tactics at this level.'],
        lookFor: ['Which enemy piece is defending two things at once?', 'Can I attack the defender so one of its duties is lost?', 'After a capture, can the opponent recapture with the same piece?'],
        mistakes: ['Capturing into a recapture without counting the exchanges.', 'Forgetting that the opponent can add a defender in between.'],
        examples: [
          { puzzle: '6.6b', note: 'Two rooks on the d-file. Count attackers and defenders, then exchange to win.' },
          { puzzle: '6.1b', note: 'Your knight is hiding the rook. A knight move wins material.' },
        ],
        practiceDay: 6, concepts: ['Overloading', 'Attackers and defenders'],
      },
      {
        id: 'endgame', title: 'King and pawn endgames: opposition and king activity',
        why: ['In endgames the king is a fighting piece and should move early.', 'Opposition decides whether a pawn can be won or a draw saved.'],
        lookFor: ['Can my king reach the pawn or stop the enemy king?', 'Who has the opposition (kings facing each other with one square between)?', 'Is the pawn race counted correctly?'],
        mistakes: ['Pushing the pawn when the king should first take the opposition.', 'Moving the king away from the pawn it is meant to protect.'],
        examples: [
          { puzzle: '14.2b', note: 'Black must take the opposition with the king first to save the game.' },
          { puzzle: '14.1b', note: 'Both kings race to win the other side\'s pawns. Find the fastest route.' },
        ],
        practiceDay: 6, concepts: ['Opposition', 'King and pawn endgame'],
      },
      {
        id: 'race', title: 'Pawn races',
        why: ['When both sides have a passed pawn, the one that promotes first wins.', 'Checks and captures can change the race in one move.'],
        lookFor: ['How many moves does each pawn need to promote?', 'Can my pawn promote with check, which gains a tempo?', 'Can my king catch the enemy pawn?'],
        mistakes: ['Counting only my own promotion and forgetting the opponent\'s pawn.', 'Stopping a passed pawn with the wrong piece.'],
        examples: [
          { puzzle: '13.5b', note: 'It is a pawn race. The sequence of pushes decides who promotes first and checks.' },
          { puzzle: '13.3b', note: 'Win the race with the a-pawn; the right push order matters.' },
        ],
        practiceDay: 5, concepts: ['Passed pawn', 'Pawn race'],
      },
      {
        id: 'deflect', title: 'Deflection and removing a defender',
        why: ['Removing the piece that guards a key square lets the attack through.', 'Sacrifices that drag a defender away are common at this level.'],
        lookFor: ['Which piece is the only defender of an important square?', 'Can I force it to capture or move away?', 'After the sacrifice, what does my other piece attack?'],
        mistakes: ['Sacrificing without checking whether the attack is strong enough.', 'Forgetting that the defender can capture the attacker instead.'],
        examples: [
          { puzzle: '7.4a', note: 'Deflect the rook on b8 with a rook move so the b-pawn\'s path clears.' },
          { puzzle: '7.2a', note: 'A bishop sacrifice on h7 pulls the king away from the rook on f8.' },
        ],
        practiceDay: 6, concepts: ['Deflection', 'Removing the defender'],
      },
    ],
  },
  {
    id: 'b1501', label: '1501 to 1800', min: 1501, max: 1800,
    intro: 'Players are consistent and avoid simple blunders. Games are won by attacks with several pieces, sacrifices with a clear purpose, and drawing defences.',
    beforeGame: ['Choose openings where you know the plans, not only the first moves.', 'Before each sacrifice, write down what you get and what you need to be sure of.', 'In time trouble, play the forcing moves you have checked.'],
    topics: [
      {
        id: 'doublecheck', title: 'Double check and sacrifice mating attacks',
        why: ['A double check cannot be answered by a capture or a block, only by a king move.', 'Sacrifices at this level must lead to a clear mate or a won endgame.'],
        lookFor: ['Can one move give check from two pieces at once?', 'Which king squares are covered after the check?', 'Is the sacrifice followed by a check I can always make?'],
        mistakes: ['Sacrificing without checking the king\'s escape squares.', 'Missing that the opponent can block the check with a piece.'],
        examples: [
          { puzzle: '6.4a', note: 'A double check: the king cannot block or capture, so the mate is forced.' },
          { puzzle: '6.4b', note: 'Start with a double check, then mate in three with a queen sacrifice.' },
          { game: 'opera-qb8', note: 'Morphy in 1858: the queen sacrifice Qb8+ forces the knight to take, and the rook mates on d8.' },
        ],
        practiceDay: 6, concepts: ['Double check', 'Mating attack'],
      },
      {
        id: 'battery', title: 'Batteries and the long diagonal',
        why: ['Two pieces on the same line add their power; the front one can be sacrificed to open the way.', 'The long diagonal is often the route to mate.'],
        lookFor: ['Are my queen and rook (or bishop) lined up on a file, rank or diagonal?', 'Can I give up the front piece to open the line?', 'Which squares near the king does the battery attack?'],
        mistakes: ['Putting the queen in front of the rook where it can be captured for free.', 'Giving up the front piece when the line is not then open.'],
        examples: [
          { puzzle: '6.7a', note: 'The queen and bishop are a battery on the diagonal; the queen takes on h7 with mate.' },
          { puzzle: '6.7b', note: 'The bishop takes on f6 along the long diagonal; the queen then mates in two.' },
          { game: 'immortal-qf6', note: 'Anderssen in 1851: the queen sacrifice Qf6+ is taken, and the bishop on d6 mates on e7 along the diagonal.' },
        ],
        practiceDay: 6, concepts: ['Battery', 'Long diagonal'],
      },
      {
        id: 'onlymove', title: 'Finding the only defence',
        why: ['Under attack, one move often holds the position and the others lose.', 'Finding it under time pressure is a skill of its own.'],
        lookFor: ['What is the opponent threatening next move?', 'Which move blocks, captures or moves the attacked piece to safety?', 'Does the defence leave a new weakness?'],
        mistakes: ['Choosing a natural move that does not stop the threat.', 'Stopping one threat and allowing a second one.'],
        examples: [
          { puzzle: '2.3b', note: 'Black threatens checkmate on h2. Find the only defence.' },
          { puzzle: '2.6a', note: 'A pawn move stops the threat of checkmate on g2.' },
        ],
        practiceDay: 2, concepts: ['Defence', 'Threat'],
      },
      {
        id: 'perpetual', title: 'Drawing with perpetual check',
        why: ['When you are worse, a repeated check can force a draw.', 'Knowing it saves half-points in tournaments.'],
        lookFor: ['Is there a check that the opponent must answer every time?', 'Can I repeat the same checks without the king escaping?', 'Is the opponent able to escape the checks?'],
        mistakes: ['Missing a perpetual that is available.', 'Starting a perpetual the opponent can escape from.'],
        examples: [
          { puzzle: '2.8b', note: 'Repeated checks with the queen force a draw by repetition.' },
          { puzzle: '2.7b', note: 'A rook check sequence saves a draw when you are losing.' },
        ],
        practiceDay: 2, concepts: ['Perpetual check', 'Draw by repetition'],
      },
    ],
  },
  {
    id: 'b1801', label: '1801 to 2000', min: 1801, max: 2000,
    intro: 'Openings are prepared and small inaccuracies are punished. Games last longer. Winning needs prophylaxis, deep calculation and precise conversion of extra material.',
    beforeGame: ['Review your last three games for the moment you lost your plan.', 'Know the main line and one alternative in your openings.', 'Before every forcing line, calculate to the end.'],
    topics: [
      {
        id: 'prophylaxis', title: 'Prophylaxis: stopping the opponent\'s plan',
        why: ['The best move often stops the opponent\'s idea before it starts.', 'Strong players ask what the opponent wants to do next.'],
        lookFor: ['What is the opponent threatening in two moves?', 'Which move stops that plan and still improves my position?', 'Is my king safe from a discovered or forking check?'],
        mistakes: ['Ignoring the opponent\'s threat because my own attack looks faster.', 'Making a waiting move that leaves the threat unanswered.'],
        examples: [
          { puzzle: '4.8b', note: 'Castling stops the knight check that would fork the king and rook.' },
          { puzzle: '6.5a', note: 'Castling takes the king away from the discovered check on the e-file.' },
        ],
        practiceDay: 4, concepts: ['Prophylaxis', 'Fork'],
      },
      {
        id: 'cutline', title: 'Cutting the defender\'s line',
        why: ['A piece defends through a line: block that line and the piece no longer defends.', 'This wins material when the defender is the only guard.'],
        lookFor: ['Which of my moves blocks or exchanges the line between a defender and its target?', 'Does a check gain the tempo for the exchange?', 'After the exchange, is the target still attacked, or does the opponent have a new defender?'],
        mistakes: ['Exchanging the wrong piece so that the line is still open.', 'Forgetting to recapture when the opponent has a second defender.'],
        examples: [
          { puzzle: '8.3a', note: 'A knight check removes the queen that guards g7 along the 7th rank.' },
          { puzzle: '8.1c', note: 'The bishop sacrifices itself on h7, clearing the rook\'s line to the queen.' },
        ],
        practiceDay: 6, concepts: ['Removing the defender', 'Line'],
      },
      {
        id: 'uncover', title: 'Deflection and uncovering with check',
        why: ['A piece that moves uncovers an attack from another piece, and a check gains tempo.', 'Strong players see these two moves ahead.'],
        lookFor: ['Which of my pieces stands in front of a more powerful piece?', 'Can the front piece give check or capture something while moving away?', 'Which square does the uncovered piece attack, and is it a piece worth winning?'],
        mistakes: ['Uncovering an attack that the opponent answers with a stronger counter-attack.', 'Missing that the sacrifice must also deflect the defender.'],
        examples: [
          { puzzle: '12.3b', note: 'The bishop gives check and uncovers the rook\'s attack on the queen.' },
          { puzzle: '12.1b', note: 'A knight move, then the bishop takes on a8 along the long diagonal.' },
        ],
        practiceDay: 6, concepts: ['Discovered attack', 'Deflection'],
      },
      {
        id: 'convert', title: 'Converting an extra pawn in the endgame',
        why: ['An extra pawn is only useful if it is converted, which means promoting it or trading into a won position.', 'Activity of the king is the usual key.'],
        lookFor: ['Can my king reach the weak pawns?', 'Which pawn can I safely promote, and which one should I trade?', 'Is the opponent\'s king too far from its own pawns?'],
        mistakes: ['Trading into a drawn endgame with fewer pawns.', 'Forgetting to check the pawn race before pushing.'],
        examples: [
          { puzzle: '13.2b', note: 'The king walks to the doubled pawns and wins them one by one.' },
          { puzzle: '14.1a', note: 'The king walks to eat the black pawn; the route matters.' },
        ],
        practiceDay: 6, concepts: ['King activity', 'Converting an advantage'],
      },
      {
        id: 'finish', title: 'Finishing: the last moves of a won attack',
        why: ['Strong players recognise a finishing pattern long before the mate is on the board.', 'Rooks on the 7th or 2nd rank with the king stuck on the back rank are a common finish.'],
        lookFor: ['Is the enemy king boxed in on the first or eighth rank?', 'Can a rook reach the second or seventh rank with check?', 'Do the enemy pieces cover the escape squares, or do they block them?'],
        mistakes: ['Taking material when a mating attack is already winning.', 'Missing a rook check on the back rank after a queen trade.'],
        examples: [
          { game: 'byrne-rc2', note: 'Fischer in 1956: his rook check on c2 mates the king on c1 after a long fight.' },
          { puzzle: '10.2a', note: 'Morphy\'s mate in one: the bishop checkmates on e5.' },
        ],
        practiceDay: 2, concepts: ['Back-rank mate', 'Mating net'],
      },
    ],
  },
]

export function prepBandFor(rating: number): PrepBand | undefined {
  return PREP_BANDS.find(b => rating >= b.min && rating <= b.max)
}
