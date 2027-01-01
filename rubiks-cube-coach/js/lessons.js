// Teaching steps. Each step has a name, what to do, the algorithm (standard notation), the end result a child can
// check by eye, and a sign to look for. Algorithms are standard beginner methods. tests/cube.test.mjs checks the
// notation; tests/solve.test.mjs follows the wording below (how to hold the cube, which case gets which move, how many
// repeats) on hundreds of random cubes and checks every step reaches its end result. Change the two together.
// Read the steps with a child, not to them.

export const LESSONS = {
  '2x2': {
    title: '2×2 cube (three steps)',
    intro: 'Only the R, U and F turns are needed. The white layer is built on the bottom, then the top is finished. Move the turns with your child.',
    steps: [
      {
        id: 'c1', name: 'Step 1: the white corners',
        todo: 'Hold the cube with white on the bottom. Find a white corner in the top layer. Turn the top (U) until it sits right above the bottom-front-right spot where it belongs: for the first corner any spot is fine; after that, its side colours must match the white corners already placed. Repeat the move until the corner drops in with white facing down. If a white corner is in the bottom layer in the wrong spot, hold it at the bottom-front-right and do the move once to lift it out.',
        alg: "R U R' U'", repeat: 'Up to 5 times for each corner. Turn the whole cube (white still on the bottom) to work on the next spot.',
        end: 'All four white corners are on the bottom face, and the side colours of neighbouring corners match.',
        sign: 'The bottom face is all white and each side of the bottom layer is one colour.',
      },
      {
        id: 'c2', name: 'Step 2: make the top face all one colour',
        todo: 'Keep white on the bottom. Count the top corners showing yellow on top. If exactly one does, turn the top until it is at the front-left. If none or two do, turn the top until the front-left corner shows its yellow on the LEFT side. Then play the Sune. Look again and repeat.',
        alg: "R U R' U R U2 R'", repeat: 'Up to 3 times.',
        end: 'The whole top face is yellow.',
        sign: 'All four top corners show yellow on top.',
      },
      {
        id: 'c3', name: 'Step 3: put the corners in place',
        todo: 'Turn the top and see if that solves the cube. If not, turn the top until two neighbouring top corners match the bottom layer below them, hold the cube so those two are on the LEFT, and play the T-perm. If no turn gives two matching neighbours, play the T-perm once from any side and look again.',
        alg: "R U R' U' R' F R2 U' R' U' R U R' F'", repeat: 'At most twice, then turn the top to finish.',
        end: 'The cube is solved: each side is one colour.',
        sign: 'All six faces show one colour each.',
      },
    ],
  },
  '3x3': {
    title: '3×3 cube (beginner method)',
    intro: 'Seven milestones. Solve each one fully before the next. White starts on top; after milestone 2 you turn the cube over so yellow is on top for the rest. Check the sign at the end of each step before moving on.',
    steps: [
      {
        id: 'w1', name: 'Milestone 1: the white cross',
        todo: 'Make a daisy first. Hold the cube with YELLOW on top. Bring the four white edges up around the yellow centre, white facing up: (1) a white edge in the middle layer: turn the top until the spot above it is free, then turn the side beside its white sticker so the white comes up; (2) a white edge on the bottom with white facing down: free the spot above it, then turn that side twice; (3) a white edge facing sideways on the top or bottom: free the spot above it, turn that side once, and it is now in the middle layer. Then, for each white petal: turn the top until its other colour matches the centre below it, and turn that side twice. Finally turn the cube over so white is on top.',
        alg: '', repeat: 'No algorithm: single turns only. Free the spot above before every turn, so you never knock a petal off.',
        end: 'A white plus-sign on the top face, with each arm matching the centre beside it.',
        sign: 'The white cross is complete and every side edge matches its centre.',
      },
      {
        id: 'w2', name: 'Milestone 2: the white corners',
        todo: 'Keep white on top. Find a white corner in the bottom layer. Turn the bottom (D) until the corner sits right under the spot where it belongs (its two side colours match the two centres there). Turn the whole cube so that spot is at the top-front-right, then repeat the corner insert until the corner is in with white on top. If a white corner is in the top layer in the wrong spot or twisted, hold it at the top-front-right and do the insert once to bring it down.',
        alg: "R' D' R D", repeat: 'Up to 5 times for each corner.',
        end: 'The top layer is complete: four white corners and the white cross.',
        sign: 'The whole top face is white and the sides of the top layer match.',
      },
      {
        id: 'w3', name: 'Milestone 3: the middle layer edges',
        todo: 'Turn the cube over: white on the bottom, yellow on top. Find a top edge with no yellow on it. Turn the top until its front colour matches the centre in front of it. If its top colour matches the right centre, play the right insert; if it matches the left centre, play the left insert. If every top edge has yellow but a middle edge is wrong, hold that spot at the front-right and play the right insert once to bring the edge up.',
        alg: "U R U' R' U' F' U F", altAlg: "U' L' U L U F U' F'", repeat: 'Once for each of the four edges.',
        end: 'The first two layers are complete.',
        sign: 'The bottom two layers are solved; only the yellow top is left.',
      },
      {
        id: 'y1', name: 'Milestone 4: the yellow cross',
        todo: 'Keep yellow on top. Look at the yellow edges on the top (ignore the corners): a dot, an L or a line. Dot: play the cross algorithm from any side. L: turn the top so the L points to the back and the left, then play it. Line: turn the top so the line goes left to right, then play it.',
        alg: "F R U R' U' F'", repeat: 'At most 3 times: a dot becomes an L, an L becomes a line, a line becomes the cross.',
        end: 'A yellow cross on the top face.',
        sign: 'Four yellow edges form a cross, even if the corners are not yellow yet.',
      },
      {
        id: 'y2', name: 'Milestone 5: the yellow corners facing up',
        todo: 'Count the top corners showing yellow on top. If exactly one does, turn the top until it is at the front-left. If none or two do, turn the top until the front-left corner shows its yellow on the LEFT side. Play the Sune, then look again.',
        alg: "R U R' U R U2 R'", repeat: 'Up to 3 times.',
        end: 'The whole top face is yellow.',
        sign: 'Yellow on every top square. The side colours may not match yet; that is the next two steps.',
      },
      {
        id: 'y3', name: 'Milestone 6: the yellow corners in place',
        todo: 'A corner is in place when its two side colours match the centres beside it. Turn the top (or the whole cube, yellow still on top) until two neighbouring corners are in place, hold them on the LEFT, and play the T-perm. If no turn gives two neighbours in place (the wrong corners are opposite each other), play the T-perm once from any side and look again.',
        alg: "R U R' U' R' F R2 U' R' U' R U R' F'", repeat: 'At most twice. The T-perm moves some top edges too; the next step fixes them.',
        end: 'The corners are in place, but the edges may still need the next step.',
        sign: 'Each top corner matches the colours of the sides beside it.',
      },
      {
        id: 'y4', name: 'Milestone 7: the yellow edges',
        todo: 'Turn the top until the corners match the sides again. If one top edge is also in place, turn the whole cube so that edge is at the back and play the U-perm: the other three edges move round. If no edge is in place, play the U-perm once from any side, then find the solved edge and go again.',
        alg: "R U' R U R U R U' R' U' R2", repeat: 'At most 3 times, turning the top at the end.',
        end: 'The cube is solved.',
        sign: 'All six faces show one colour each.',
      },
    ],
  },
  '4x4': {
    title: '4×4 cube (stages)',
    intro: 'The 4×4 is solved in stages: centres, then edges, then the same steps as the 3×3, plus two parity fixes that only the 4×4 needs. The centres and edge pairing are done with single turns; the two parity algorithms are checked on the cube model.',
    steps: [
      {
        id: 'f1', name: 'Stage 1: the centres',
        todo: 'Make each big centre square one colour. Use the wide turns (r, u, f and so on) to move the centre pieces round the middle.',
        alg: '', repeat: 'Turn the outer layers to bring a missing colour to the face.',
        end: 'Each of the six centre blocks shows one colour.',
        sign: 'Every face has a 2×2 block of one colour in its middle.',
      },
      {
        id: 'f2', name: 'Stage 2: the edges',
        todo: 'Pair up the edge pieces so each edge is two stickers of the same two colours.',
        alg: '', repeat: 'Work one edge at a time.',
        end: 'Every edge is a matching pair.',
        sign: 'All twelve edges are matching pairs.',
      },
      {
        id: 'f3', name: 'Stage 3: finish as a 3×3',
        todo: 'Once the centres and pairs are done, the cube behaves like a 3×3. Use the 3×3 milestones to finish. Two 4×4-only surprises (called parity) can show up on the way; the next two stages fix them.',
        alg: '', repeat: 'Switch to the 3×3 lessons.',
        end: 'The 4×4 is solved, or one of the two parity cases below shows up.',
        sign: 'All six faces show one colour each.',
      },
      {
        id: 'f4', name: 'Stage 4: one edge flipped (at the yellow cross)',
        todo: 'If exactly one top edge stays flipped the wrong way and no cross algorithm fixes it, that is edge-flip parity. Hold that edge at the front of the top (yellow on top) and play this long algorithm. Lowercase r and l turn the two right or two left layers together. Then carry on with the yellow cross.',
        alg: "r2 B2 U2 l U2 r' U2 r U2 F2 r F2 l' B2 r2", repeat: 'Once. It keeps the bottom three layers; the top gets mixed, which the 3×3 steps then solve.',
        end: 'The top edges can now make a yellow cross.',
        sign: 'The cross algorithm works again.',
      },
      {
        id: 'f5', name: 'Stage 5: two edges swapped (at the very end)',
        todo: 'If at the end two top edges need to swap and nothing else will do it, that is swap parity. Hold the cube so those two edges are on the left and the right of the top and play this. "r2 R2" turns only the inner right slice twice. Then finish with the last two 3×3 milestones.',
        alg: "r2 R2 U2 r2 R2 u2 r2 R2 u2", repeat: 'Once, then use the T-perm and U-perm steps to finish.',
        end: 'The top can be finished with the 3×3 steps.',
        sign: 'All six faces show one colour each.',
      },
    ],
  },
};
