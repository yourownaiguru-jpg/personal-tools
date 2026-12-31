// Teaching steps. Each step has a name, what to do, the algorithm (standard notation), the end result a child can
// check by eye, and a sign to look for. Algorithms are standard beginner methods; the model in cube.js checks
// their notation and their identities (see tests/cube.test.mjs). Read the steps with a child, not to them.

export const LESSONS = {
  '2x2': {
    title: '2×2 cube (three steps)',
    intro: 'Only the R, U and F turns are needed. Hold the cube so the white face is on top, and move the turns with your child.',
    steps: [
      {
        id: 'c1', name: 'Step 1: the white corners',
        todo: 'Find a white corner. Turn the top (U) until a corner with white on top sits at the front-right. Hold it there and do the sexy move until the white corner is in the bottom-right-front spot.',
        alg: "R U R' U'", repeat: 'Repeat up to 6 times, turning the top between repeats.',
        end: 'All four white corners are on the top face, with their side colours matched to the centres beside them.',
        sign: 'You see a white square on each corner of the top face.',
      },
      {
        id: 'c2', name: 'Step 2: make the top face all one colour',
        todo: 'Look at the top face: some yellow faces up (the bottom colour now shows on top). Hold the cube so the yellow pattern looks like a Sune shape and play the Sune. Turn the top to bring the next pattern to the front and repeat.',
        alg: "R U R' U R U2 R'", repeat: 'Up to 4 times, turning the top between repeats.',
        end: 'The whole top face is one colour.',
        sign: 'Every corner on the top faces up.',
      },
      {
        id: 'c3', name: 'Step 3: put the corners in place',
        todo: 'Turn the top until the corners match their side colours. If only two match, hold them at the back and use the T-perm (you already know it). If none match, do the T-perm once from any position.',
        alg: "R U R' U' R' F R2 U' R' U' R U R' F'", repeat: 'Repeat, turning the top between repeats, until the cube is solved.',
        end: 'The cube is solved: each side is one colour.',
        sign: 'All six faces show one colour each.',
      },
    ],
  },
  '3x3': {
    title: '3×3 cube (beginner method)',
    intro: 'Seven milestones. Solve each one fully before the next. Check the sign at the end of each step before moving on.',
    steps: [
      {
        id: 'w1', name: 'Milestone 1: the white cross',
        todo: 'Find the four white edge pieces. Move each one to the top with its white facing up, next to the matching centre colour. No algorithm: move the edges with the top and front turns.',
        alg: '', repeat: 'Use the top and front turns only.',
        end: 'A white plus-sign on the top face, with each arm matching the centre beside it.',
        sign: 'The white cross is complete and every side edge matches its centre.',
      },
      {
        id: 'w2', name: 'Milestone 2: the white corners',
        todo: 'Hold a white corner under its matching spot on the bottom layer, at the front-right. Turn the front-right so the corner moves to the right position, then do the corner insert.',
        alg: "R' D' R D", repeat: 'Up to 3 times for each corner.',
        end: 'The top layer is complete: four white corners and the white cross.',
        sign: 'The whole top face is white and the sides of the top layer match.',
      },
      {
        id: 'w3', name: 'Milestone 3: the middle layer edges',
        todo: 'Find a middle-layer edge that is not yet in place. Move it to the front, with its front colour matching the centre. Then use the right insert (to the right) or the left insert (to the left).',
        alg: "U R U' R' U' F' U F", altAlg: "U' L' U L U F U' F'", repeat: 'Repeat for each edge, turning the top between each one.',
        end: 'The first two layers are complete.',
        sign: 'The top two layers are solved; only the yellow bottom is left.',
      },
      {
        id: 'y1', name: 'Milestone 4: the yellow cross',
        todo: 'Hold the cube with the yellow on top. Look at the yellow pattern: a dot, a line or an L. Play the cross algorithm until the cross is complete.',
        alg: "F R U R' U' F'", repeat: 'Repeat until the yellow cross shows. For an L, hold the L at the back-left.',
        end: 'A yellow cross on the top face.',
        sign: 'Four yellow edges form a cross, even if the corners are not yellow yet.',
      },
      {
        id: 'y2', name: 'Milestone 5: the yellow corners facing up',
        todo: 'Look at the yellow corners on the top. If one corner is yellow and the rest are not, hold it at the front-right and play the Sune. If none is yellow, play the Sune once from any side.',
        alg: "R U R' U R U2 R'", repeat: 'Hold the cube so the yellow pattern matches, and repeat up to 4 times.',
        end: 'The whole top face is yellow.',
        sign: 'Yellow on every top square, with the side colours matching.',
      },
      {
        id: 'y3', name: 'Milestone 6: the yellow corners in place',
        todo: 'Turn the top until at least one corner sits in its right place. Hold it at the back and play the T-perm.',
        alg: "R U R' U' R' F R2 U' R' U' R U R' F'", repeat: 'Repeat until the corners match, turning the top between repeats.',
        end: 'The corners are in place, but the edges may still need the next step.',
        sign: 'Each top corner matches the colours of the sides beside it.',
      },
      {
        id: 'y4', name: 'Milestone 7: the yellow edges',
        todo: 'Turn the top until at least one edge sits in its right place. Hold it at the back and play the U-perm: all the top edges move round.',
        alg: "R U' R U R U R U' R' U' R2", repeat: 'Repeat, turning the top between repeats, until the cube is solved.',
        end: 'The cube is solved.',
        sign: 'All six faces show one colour each.',
      },
    ],
  },
  '4x4': {
    title: '4×4 cube (stages)',
    intro: 'The 4×4 is solved in stages: centres, then edges, then the same steps as the 3×3. The turns and the 3D view work now. The 4×4 algorithms are not in this tool yet: each one will be checked on the model before it is added.',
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
        todo: 'Once the centres and pairs are done, the cube behaves like a 3×3. Use the 3×3 milestones to finish.',
        alg: '', repeat: 'Switch to the 3×3 lessons.',
        end: 'The 4×4 is solved.',
        sign: 'All six faces show one colour each.',
      },
    ],
  },
};
