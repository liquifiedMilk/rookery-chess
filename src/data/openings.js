export const OPENINGS = [
  {
    id: 'bird',
    name: "Bird's Opening",
    avianTitle: "Heron's Wing",
    eco: 'A02–A03',
    side: 'w',
    firstMoveLabel: '1. f4',
    summary:
      'Seize control of the e5 square from move one, fianchetto your dark-squared bishop on b2, and launch rapid kingside rook-and-queen storms in 3+0 blitz.',
    blitzEdge:
      '800–1200 opponents rarely study 1. f4. You get familiar Stonewall and Dutch-Reversed structures while their clock ticks down.',
    goldenRules: [
      'Guard the e1–h4 diagonal: avoid pushing g4 early before Nf3 and e3/d3 are in place.',
      'Aim for e5 control with Nf3 + b3 + Bb2 before throwing f4-f5 or Qe1–h4.',
      'Against From’s Gambit (1...e5), either accept calmly and play g3 + d4 or decline with 3. Nf3 dxe5 4. e4.',
    ],
    keySquares: ['e5', 'b2', 'g3', 'h4'],
    lines: [
      {
        id: 'bird-classical',
        name: 'Classical Fianchetto Setup',
        level: '800–1000',
        tagline: 'Twin control of e5 with Nf3, b3, Bb2, and Ne5 outpost.',
        moves: [
          {
            san: 'f4',
            comment: 'Bird’s Opening! White stakes an immediate claim on e5 and clears the f-file for future kingside pressure.',
            arrows: [{ from: 'f4', to: 'e5', color: 'amber' }],
            blitzTip: 'Play 1. f4 instantly in 3+0 to take opponents out of 1. e4 / 1. d4 autopilot.',
          },
          {
            san: 'd5',
            comment: 'Black responds classically by occupying the d5 center square.',
          },
          {
            san: 'Nf3',
            comment: 'Develops with tempo toward e5 and blocks any sneaky ...Qh4+ checks.',
            arrows: [{ from: 'f3', to: 'e5', color: 'teal' }],
          },
          {
            san: 'Nf6',
            comment: 'Black fights back for e4 and e5.',
          },
          {
            san: 'e3',
            comment: 'Reinforces d4/f4 and opens the diagonal for the light-squared bishop.',
          },
          {
            san: 'g6',
            comment: 'Black prepares a kingside fianchetto to contest the long dark diagonal.',
          },
          {
            san: 'b3',
            comment: 'Prepares Bb2 so your bishop forms a devastating battery aimed straight at Black’s kingside.',
            arrows: [{ from: 'c1', to: 'b2', color: 'amber' }, { from: 'b2', to: 'g7', color: 'teal' }],
          },
          {
            san: 'Bg7',
            comment: 'Black completes the fianchetto.',
          },
          {
            san: 'Bb2',
            comment: 'The Heron takes flight! Both e5 and the long diagonal belong to White.',
            arrows: [{ from: 'b2', to: 'e5', color: 'amber' }],
          },
          {
            san: 'O-O',
            comment: 'Black castles into the sights of your b2-bishop.',
          },
          {
            san: 'Be2',
            comment: 'Calmly prepares castling; sometimes Bb5 is also strong if Black played ...Nc6.',
          },
          {
            san: 'c5',
            comment: 'Black challenges the center with ...c5.',
          },
          {
            san: 'O-O',
            comment: 'King tucked safely away, rook eyeing the half-open f-file.',
          },
          {
            san: 'Nc6',
            comment: 'Black adds pressure to d4 and e5.',
          },
          {
            san: 'Ne5',
            comment: 'Planting the knight on your signature e5 outpost. Follow up with d3, Bf3, or Qe1–h4.',
            arrows: [{ from: 'e5', to: 'g6', color: 'terra' }, { from: 'e5', to: 'c6', color: 'amber' }],
            blitzTip: 'Once your knight lands on e5, 1000-rated defenders often blunder a tactic on f7 or c6.',
          },
        ],
      },
      {
        id: 'bird-from-safe',
        name: "Safe Anti-From's Gambit (3. Nf3)",
        level: '800–1050',
        tagline: 'Sidestep risky From’s Gambit traps and reach a cozy open game.',
        moves: [
          {
            san: 'f4',
            comment: 'Standard Bird Opening.',
          },
          {
            san: 'e5',
            comment: 'From’s Gambit! Black offers a pawn to open the e1–h4 diagonal against White’s king.',
            arrows: [{ from: 'd8', to: 'h4', color: 'terra' }],
          },
          {
            san: 'fxe5',
            comment: 'Take the free pawn first—Black must spend time winning it back.',
          },
          {
            san: 'd6',
            comment: 'Black attacks e5, hoping for 3. exd6 Bxd6 and sneaky mating threats.',
          },
          {
            san: 'Nf3',
            comment: 'Smart blitz shortcut! Instead of clinging to the pawn or walking into ...Qh4+ traps, develop a knight.',
            arrows: [{ from: 'f3', to: 'h4', color: 'teal' }],
            blitzTip: 'Playing 3. Nf3 eliminates 90% of From’s Gambit traps in under a second.',
          },
          {
            san: 'dxe5',
            comment: 'Black regains the pawn; notice 4. Nxe5? would blunder to 4...Qh4+!',
          },
          {
            san: 'e4',
            comment: 'Decline the poisoned e5 pawn and claim the center! You have a great King’s Gambit structure with zero risk.',
            arrows: [{ from: 'e4', to: 'd5', color: 'amber' }],
          },
          {
            san: 'Bc5',
            comment: 'Black targets f2.',
          },
          {
            san: 'Bc4',
            comment: 'Develops actively against f7.',
            arrows: [{ from: 'c4', to: 'f7', color: 'teal' }],
          },
          {
            san: 'Nf6',
            comment: 'Black develops and attacks e4.',
          },
          {
            san: 'Qe2',
            comment: 'Defends e4 cleanly while preparing d3 and Be3 to trade off Black’s strong bishop.',
          },
          {
            san: 'O-O',
            comment: 'Black castles.',
          },
          {
            san: 'd3',
            comment: 'Solidifies e4 and prepares Be3 + Nc3 + O-O-O or O-O with a healthy game.',
          },
        ],
      },
      {
        id: 'bird-from-accept',
        name: "Punishing From's Gambit (g3 + Nh4)",
        level: '1000–1200',
        tagline: 'Keep the extra gambit pawn and neutralize Black’s kingside storm.',
        moves: [
          {
            san: 'f4',
            comment: 'Bird’s Opening.',
          },
          {
            san: 'e5',
            comment: 'From’s Gambit.',
          },
          {
            san: 'fxe5',
            comment: 'Accept the pawn.',
          },
          {
            san: 'd6',
            comment: 'Black prepares ...Bxd6.',
          },
          {
            san: 'exd6',
            comment: 'Accept the second capture—White stays a full pawn up.',
          },
          {
            san: 'Bxd6',
            comment: 'Threatens ...Qh4+ followed by ...Bxg3+!',
            arrows: [{ from: 'd8', to: 'h4', color: 'terra' }, { from: 'd6', to: 'g3', color: 'terra' }],
          },
          {
            san: 'Nf3',
            comment: 'Mandatory! Covers h4 immediately.',
            arrows: [{ from: 'f3', to: 'h4', color: 'teal' }],
          },
          {
            san: 'g5',
            comment: 'Black plays Lasker’s aggressive push, threatening ...g4 to kick your knight off f3!',
            arrows: [{ from: 'g5', to: 'g4', color: 'terra' }],
          },
          {
            san: 'g3',
            comment: 'Golden prophylactic move: gives your knight a safe retreat and blunts the d6-bishop!',
            arrows: [{ from: 'f3', to: 'h4', color: 'amber' }],
            blitzTip: 'When you see 4...g5, immediately play 5. g3 so 5...g4 meets 6. Nh4.',
          },
          {
            san: 'g4',
            comment: 'Black tries to chase the knight anyway.',
          },
          {
            san: 'Nh4',
            comment: 'Safe and sound! Your extra pawn remains intact and h4 blocks ...Qh4+.',
          },
          {
            san: 'Ne7',
            comment: 'Black aims for ...Ng6 to trade the h4-knight.',
          },
          {
            san: 'd4',
            comment: 'Seize the center while your kingside is sealed; White stands clearly better.',
            arrows: [{ from: 'd4', to: 'e5', color: 'teal' }],
          },
        ],
      },
      {
        id: 'bird-stonewall',
        name: 'Reversed Stonewall Attack',
        level: '850–1100',
        tagline: 'Build a rock-solid d4-e3-f4 triangle and storm the kingside.',
        moves: [
          {
            san: 'f4',
            comment: 'Bird’s Opening.',
          },
          {
            san: 'd5',
            comment: 'Black occupies d5.',
          },
          {
            san: 'e3',
            comment: 'Builds the dark-square pawn chain first.',
          },
          {
            san: 'c5',
            comment: 'Black expands on the queenside.',
          },
          {
            san: 'Nf3',
            comment: 'Develops toward e5.',
          },
          {
            san: 'Nc6',
            comment: 'Black develops the knight.',
          },
          {
            san: 'd4',
            comment: 'Lock in the Stonewall structure! Now e5 belongs to White.',
            arrows: [{ from: 'd4', to: 'e5', color: 'amber' }, { from: 'f4', to: 'e5', color: 'amber' }],
          },
          {
            san: 'e6',
            comment: 'Black reinforces d5.',
          },
          {
            san: 'c3',
            comment: 'Completes the impenetrable d4/c3/e3/f4 Stonewall fortress.',
          },
          {
            san: 'Nf6',
            comment: 'Black develops.',
          },
          {
            san: 'Bd3',
            comment: 'Points straight at h7! Always place this bishop on d3 in the Stonewall.',
            arrows: [{ from: 'd3', to: 'h7', color: 'terra' }],
          },
          {
            san: 'Bd6',
            comment: 'Black mirrors your bishop.',
          },
          {
            san: 'O-O',
            comment: 'Castles swiftly.',
          },
          {
            san: 'O-O',
            comment: 'Black castles into your attack.',
          },
          {
            san: 'Ne5',
            comment: 'The Stonewall springboard: bring Rf3–h3 and Qh5 next for an unstoppable blitz mating net.',
            arrows: [{ from: 'f1', to: 'f3', color: 'teal' }, { from: 'd1', to: 'h5', color: 'amber' }],
          },
        ],
      },
      {
        id: 'bird-b3-pin',
        name: 'Bird-Larsen Hybrid Pin (1...c5)',
        level: '950–1200',
        tagline: 'Combine 1. f4 with b3/Bb2 and Bb5 against the Sicilian-style 1...c5.',
        moves: [
          {
            san: 'f4',
            comment: 'Bird’s Opening.',
          },
          {
            san: 'c5',
            comment: 'Black fights for d4, inviting a Sicilian-reversed battle.',
          },
          {
            san: 'Nf3',
            comment: 'Develops and guards d4.',
          },
          {
            san: 'Nc6',
            comment: 'Black develops.',
          },
          {
            san: 'b3',
            comment: 'Transition into the Bird-Larsen hybrid—the b2-bishop becomes a monster.',
            arrows: [{ from: 'c1', to: 'b2', color: 'amber' }],
          },
          {
            san: 'd5',
            comment: 'Black grabs space.',
          },
          {
            san: 'Bb2',
            comment: 'Locks onto the long diagonal.',
          },
          {
            san: 'Nf6',
            comment: 'Black develops.',
          },
          {
            san: 'e3',
            comment: 'Opens the path for Bb5.',
          },
          {
            san: 'e6',
            comment: 'Black prepares ...Be7.',
          },
          {
            san: 'Bb5',
            comment: 'Pin the c6-knight! By threatening Bxc6+ and Ne5, you double Black’s pawns or own e5.',
            arrows: [{ from: 'b5', to: 'c6', color: 'terra' }, { from: 'f3', to: 'e5', color: 'teal' }],
          },
          {
            san: 'Bd7',
            comment: 'Black breaks the pin.',
          },
          {
            san: 'O-O',
            comment: 'Safe king, clear plan: Bxc6 Bxc6, Ne5, and d3.',
          },
        ],
      },
      {
        id: 'bird-bg4-bishop',
        name: 'Handling Early ...Bg4 Pin',
        level: '850–1050',
        tagline: 'Refute the annoying 2...Bg4 pin cleanly without weakening your king.',
        moves: [
          {
            san: 'f4',
            comment: 'Bird’s Opening.',
          },
          {
            san: 'd5',
            comment: 'Black plays ...d5.',
          },
          {
            san: 'Nf3',
            comment: 'Standard knight development.',
          },
          {
            san: 'Bg4',
            comment: 'Very common at 900 Elo: Black pins your f3-knight early.',
            arrows: [{ from: 'g4', to: 'f3', color: 'terra' }],
          },
          {
            san: 'e3',
            comment: 'Calmly open the f1-bishop instead of panicking with Ne5 or g4.',
          },
          {
            san: 'e6',
            comment: 'Black locks in the center.',
          },
          {
            san: 'h3',
            comment: 'Ask the bishop the question now that e3 covers g4/d2 ideas.',
            arrows: [{ from: 'h3', to: 'g4', color: 'amber' }],
          },
          {
            san: 'Bxf3',
            comment: 'Most 900 players trade here, handing you the two-bishop advantage.',
          },
          {
            san: 'Qxf3',
            comment: 'Recapture with the Queen—zero doubled pawns, quick b3 + Bb2 coming up!',
            arrows: [{ from: 'f3', to: 'b7', color: 'teal' }],
          },
          {
            san: 'Nf6',
            comment: 'Black develops.',
          },
          {
            san: 'b3',
            comment: 'Your dark-squared bishop will own the open a1–h8 diagonal.',
          },
          {
            san: 'Be7',
            comment: 'Black prepares to castle.',
          },
          {
            san: 'Bb2',
            comment: 'Smooth development with the bishop pair and attacking chances on g7.',
          },
        ],
      },
    ],
  },
  {
    id: 'nimzo-larsen',
    name: 'Nimzo-Larsen Attack',
    avianTitle: "Kingfisher's Diagonal",
    eco: 'A01',
    side: 'w',
    firstMoveLabel: '1. b3',
    summary:
      'Hypermodern diagonal chess: place your bishop on b2 to snipe across the board while dodging memorized mainlines.',
    blitzEdge:
      'Premovable first two moves (1. b3, 2. Bb2) save 10–15 seconds on the 3+0 clock and bait opponents into overpushing their center.',
    goldenRules: [
      'Your b2-bishop is your crown jewel: aim it at e5, f6, and g7.',
      'Against 1...e5, pin Black’s e5 defender with Bb5 or undermine it with f4 and Nf3.',
      'Do not ignore ...Qh4+ when f2 is softened—keep e2 or g3/Qe2 ready.',
    ],
    keySquares: ['b2', 'e5', 'g7', 'c4'],
    lines: [
      {
        id: 'nimzo-modern-na3',
        name: 'Modern Restraint (Nc4 Attack)',
        level: '900–1150',
        tagline: 'Neutralize 1...e5 with Bb5 and route Nb1–a3–c4 to hunt Black’s bishop.',
        moves: [
          {
            san: 'b3',
            comment: 'Nimzo-Larsen Attack! Invites Black to build a big center that you will slice apart from afar.',
            arrows: [{ from: 'c1', to: 'b2', color: 'amber' }],
          },
          {
            san: 'e5',
            comment: 'Black’s most popular blitz reply, grabbing e5.',
          },
          {
            san: 'Bb2',
            comment: 'Immediately hits e5 and forces Black to defend it.',
            arrows: [{ from: 'b2', to: 'e5', color: 'terra' }],
          },
          {
            san: 'Nc6',
            comment: 'Natural defense of e5.',
          },
          {
            san: 'e3',
            comment: 'Quiet and flexible—prepares Bb5 without committing the d-pawn yet.',
          },
          {
            san: 'Nf6',
            comment: 'Black develops the kingside knight.',
          },
          {
            san: 'Bb5',
            comment: 'Indirectly attacks e5 by threatening Bxc6 and Bxe5!',
            arrows: [{ from: 'b5', to: 'c6', color: 'amber' }, { from: 'b2', to: 'e5', color: 'teal' }],
          },
          {
            san: 'Bd6',
            comment: 'Black defends e5 awkwardly by blocking their own d-pawn.',
          },
          {
            san: 'Na3',
            comment: 'Classic Larsen maneuver! The knight heads to c4 to eliminate Black’s dark-squared bishop.',
            arrows: [{ from: 'a3', to: 'c4', color: 'amber' }],
            blitzTip: 'Memorize Na3–c4 whenever Black plays ...Bd6!',
          },
          {
            san: 'O-O',
            comment: 'Black castles.',
          },
          {
            san: 'Nc4',
            comment: 'Hits d6 and e5 at once.',
            arrows: [{ from: 'c4', to: 'd6', color: 'terra' }, { from: 'c4', to: 'e5', color: 'teal' }],
          },
          {
            san: 'Re8',
            comment: 'Black defends e5 with the rook.',
          },
          {
            san: 'Ne2',
            comment: 'Avoids any ...Bg4 pin on f3 and prepares Ng3 or d4/f4 with an edge.',
          },
        ],
      },
      {
        id: 'nimzo-bird-hybrid',
        name: 'Larsen-Bird f4 Pressure',
        level: '850–1050',
        tagline: 'Pair Bb2 + Bb5 + f4 for rapid kingside open-file pressure.',
        moves: [
          {
            san: 'b3',
            comment: 'Nimzo-Larsen Attack.',
          },
          {
            san: 'e5',
            comment: 'Black takes e5.',
          },
          {
            san: 'Bb2',
            comment: 'Fianchetto the Kingfisher bishop.',
          },
          {
            san: 'Nc6',
            comment: 'Defends e5.',
          },
          {
            san: 'e3',
            comment: 'Prepares Bb5 and f4.',
          },
          {
            san: 'd6',
            comment: 'Solid defense, opening the c8-bishop.',
          },
          {
            san: 'Bb5',
            comment: 'Pins c6 and puts pressure on Black’s queenside.',
            arrows: [{ from: 'b5', to: 'e8', color: 'amber' }],
          },
          {
            san: 'Nf6',
            comment: 'Black develops.',
          },
          {
            san: 'f4',
            comment: 'Strike e5! Since Black already moved ...d6, ...Qh4+ does not win the game cleanly.',
            arrows: [{ from: 'f4', to: 'e5', color: 'terra' }],
          },
          {
            san: 'exf4',
            comment: 'Black trades on f4.',
          },
          {
            san: 'exf4',
            comment: 'White gets a fluid e-file, zero weaknesses, and strong bishops.',
          },
          {
            san: 'Be7',
            comment: 'Black prepares to castle.',
          },
          {
            san: 'Nf3',
            comment: 'Develops smoothly before castling.',
          },
          {
            san: 'O-O',
            comment: 'Black castles.',
          },
          {
            san: 'O-O',
            comment: 'White castles with great diagonal and f-file harmony.',
          },
        ],
      },
      {
        id: 'nimzo-qh4-defense',
        name: 'Defusing the ...Qh4+ Check',
        level: '950–1150',
        tagline: 'Never get caught by 5...Qh4+ after playing f4—neutralize it with Qe2!',
        moves: [
          {
            san: 'b3',
            comment: 'Nimzo-Larsen Attack.',
          },
          {
            san: 'e5',
            comment: 'Black plays ...e5.',
          },
          {
            san: 'Bb2',
            comment: 'Targets e5.',
          },
          {
            san: 'd6',
            comment: 'Defends e5 calmly.',
          },
          {
            san: 'e3',
            comment: 'Prepares Bb5.',
          },
          {
            san: 'Nc6',
            comment: 'Develops.',
          },
          {
            san: 'Bb5',
            comment: 'Pins the c6-knight against Black’s king.',
          },
          {
            san: 'Bd7',
            comment: 'Black unpins with the bishop.',
          },
          {
            san: 'f4',
            comment: 'Attacks e5.',
          },
          {
            san: 'exf4',
            comment: 'Black captures, inviting a queen check.',
          },
          {
            san: 'exf4',
            comment: 'Recapture toward the center.',
          },
          {
            san: 'Qh4+',
            comment: 'Many blitz players throw in ...Qh4+ hoping you blunder g3 and drop h1!',
            arrows: [{ from: 'h4', to: 'e1', color: 'terra' }],
          },
          {
            san: 'g3',
            comment: 'Because the e5 pawn is gone, Black has no ...Qe4+ fork on h1—g3 kicks the queen cleanly!',
          },
          {
            san: 'Qe7+',
            comment: 'Black retreats with check.',
          },
          {
            san: 'Qe2',
            comment: 'Force the queen trade or seize the e-file with easy development.',
            arrows: [{ from: 'e2', to: 'e7', color: 'teal' }],
          },
        ],
      },
      {
        id: 'nimzo-classical-d5',
        name: 'Classical vs 1...d5',
        level: '800–1000',
        tagline: 'Control e5 and undermine Black’s d5 outpost with c4 or f4.',
        moves: [
          {
            san: 'b3',
            comment: 'Nimzo-Larsen Attack.',
          },
          {
            san: 'd5',
            comment: 'Black takes d5 instead of e5.',
          },
          {
            san: 'Bb2',
            comment: 'Controls e5 and g7 immediately.',
            arrows: [{ from: 'b2', to: 'g7', color: 'teal' }],
          },
          {
            san: 'Nf6',
            comment: 'Black guards d5 and e4.',
          },
          {
            san: 'e3',
            comment: 'Solid support; keeps d4, f4, and Bb5 options open.',
          },
          {
            san: 'c5',
            comment: 'Black claims Queen’s Gambit space.',
          },
          {
            san: 'Nf3',
            comment: 'Locks down e5.',
          },
          {
            san: 'Nc6',
            comment: 'Develops naturally.',
          },
          {
            san: 'Bb5',
            comment: 'Pin the c6-knight and fight for e5! You’re playing a Queen’s Indian Reversed a full tempo up.',
            arrows: [{ from: 'b5', to: 'c6', color: 'amber' }],
          },
          {
            san: 'Bd7',
            comment: 'Black unpins the c6-knight with the bishop.',
          },
          {
            san: 'O-O',
            comment: 'King safety first.',
          },
          {
            san: 'e6',
            comment: 'Black prepares ...Be7.',
          },
          {
            san: 'd3',
            comment: 'Prepares Nbd2, Ne5, and f4 for a crushing kingside attack.',
          },
        ],
      },
      {
        id: 'nimzo-vs-f5-smash',
        name: 'Smashing Overextended ...f5',
        level: '950–1200',
        tagline: 'When Black tries to shut out your bishop with ...f5, rip open the center with d4!',
        moves: [
          {
            san: 'b3',
            comment: 'Nimzo-Larsen Attack.',
          },
          {
            san: 'e5',
            comment: 'Black plays ...e5.',
          },
          {
            san: 'Bb2',
            comment: 'Attacks e5.',
          },
          {
            san: 'Nc6',
            comment: 'Defends e5.',
          },
          {
            san: 'e3',
            comment: 'Flexible preparation.',
          },
          {
            san: 'f5',
            comment: 'Aggressive blitz try by Black—trying to wall off the b2-bishop, but it weakens e5 and e8–h5.',
            arrows: [{ from: 'f5', to: 'e4', color: 'terra' }],
          },
          {
            san: 'Bb5',
            comment: 'Pin c6 so e5 loses protection.',
            arrows: [{ from: 'b5', to: 'c6', color: 'amber' }],
          },
          {
            san: 'd6',
            comment: 'Black defends e5 with a pawn.',
          },
          {
            san: 'd4',
            comment: 'Strike the center immediately! Black’s dark squares around the king are wide open.',
            arrows: [{ from: 'd4', to: 'e5', color: 'terra' }],
            blitzTip: 'Against ...f5 + ...d6, 5. d4 breaks open the pin on c6.',
          },
          {
            san: 'exd4',
            comment: 'Black releases tension.',
          },
          {
            san: 'Qxd4',
            comment: 'Centralize the queen! Notice Black cannot play ...Nxd4 without dropping the queen on d8? Wait—on d4 the queen eyes g7 and supports O-O-O!',
            arrows: [{ from: 'd4', to: 'g7', color: 'amber' }, { from: 'b2', to: 'g7', color: 'teal' }],
          },
          {
            san: 'Nf6',
            comment: 'Blocks g7 and develops.',
          },
          {
            san: 'Nc3',
            comment: 'Develops toward d5 and prepares queenside castling.',
          },
          {
            san: 'Be7',
            comment: 'Prepares to castle.',
          },
          {
            san: 'O-O-O',
            comment: 'Rooks enter the d-file; White enjoys huge tactical pressure.',
          },
        ],
      },
      {
        id: 'nimzo-bxf6-wreck',
        name: 'Doubling Pawns vs 1...Nf6',
        level: '900–1150',
        tagline: 'Wreck Black’s kingside pawn structure on move 3 whenever they allow Bxf6!',
        moves: [
          {
            san: 'b3',
            comment: 'Nimzo-Larsen Attack.',
          },
          {
            san: 'Nf6',
            comment: 'Hypermodern knight reply.',
          },
          {
            san: 'Bb2',
            comment: 'Points directly through f6 at Black’s future kingside.',
            arrows: [{ from: 'b2', to: 'f6', color: 'amber' }],
          },
          {
            san: 'g6',
            comment: 'Black prepares ...Bg7, leaving the f6-knight undefended by a pawn!',
          },
          {
            san: 'Bxf6',
            comment: 'Snap it off! Black is forced to shatter their kingside pawn structure with ...exf6.',
            arrows: [{ from: 'b2', to: 'f6', color: 'terra' }],
            blitzTip: 'In 3+0 blitz, doubled f-pawns make Black’s king vulnerable for the entire game.',
          },
          {
            san: 'exf6',
            comment: 'Forced recapture (otherwise Black loses a piece).',
          },
          {
            san: 'c4',
            comment: 'Claim space on d5 so Black can never easily play ...d5 to free their position.',
            arrows: [{ from: 'c4', to: 'd5', color: 'teal' }],
          },
          {
            san: 'Bg7',
            comment: 'Black finishes fianchetto.',
          },
          {
            san: 'Nc3',
            comment: 'Control d5 firmly.',
          },
          {
            san: 'O-O',
            comment: 'Black castles.',
          },
          {
            san: 'g3',
            comment: 'Meet Black’s bishop cleanly with Bg2, e3, Nge2, and d4—huge positional edge.',
          },
        ],
      },
    ],
  },
  {
    id: 'alekhine',
    name: "Alekhine's Defense",
    avianTitle: 'Peregrine Swoop',
    eco: 'B02–B05',
    side: 'b',
    firstMoveLabel: '1. e4 Nf6',
    summary:
      'Bait White’s pawns forward with 1...Nf6, dance around the center, and swoop down to dismantle their overextended pawn chain.',
    blitzEdge:
      'Forces 1. e4 players out of the Italian, Ruy Lopez, and Vienna immediately. 800–1200 opponents routinely push too many pawns and lose one on move 7–10.',
    goldenRules: [
      'When White pushes 2. e5, retreat confidently to d5—then attack White’s center with ...d6 and ...c5.',
      'Target the d4 and e5 squares with ...Bg4 (pinning f3), ...Nc6, and ...g6/...Bg7.',
      'Never panic when chased: every pawn White pushes leaves squares and pawns behind it.',
    ],
    keySquares: ['d5', 'e5', 'd4', 'c5'],
    lines: [
      {
        id: 'alekhine-modern',
        name: 'Modern Variation (4...Bg4 Pin)',
        level: '900–1150',
        tagline: 'Use 4...Bg4 to pressure d4 and trade into dynamic counterplay.',
        moves: [
          {
            san: 'e4',
            comment: 'White opens with the King’s Pawn.',
          },
          {
            san: 'Nf6',
            comment: 'Alekhine’s Defense! Attacks e4 immediately and dares White to chase the knight.',
            arrows: [{ from: 'f6', to: 'e4', color: 'amber' }],
          },
          {
            san: 'e5',
            comment: 'The most principled and common response—White grabs space.',
          },
          {
            san: 'Nd5',
            comment: 'The Peregrine perches firmly in the center; c5 and d4 are easy targets later.',
          },
          {
            san: 'd4',
            comment: 'White builds the classical center.',
          },
          {
            san: 'd6',
            comment: 'Immediately chip away at White’s e5 spearhead!',
            arrows: [{ from: 'd6', to: 'e5', color: 'terra' }],
          },
          {
            san: 'Nf3',
            comment: 'White defends d4 and e5.',
          },
          {
            san: 'Bg4',
            comment: 'Pin the f3-knight! If White isn’t careful, ...Nc6 + ...dxe5 wins d4.',
            arrows: [{ from: 'g4', to: 'f3', color: 'amber' }, { from: 'g4', to: 'd1', color: 'teal' }],
            blitzTip: '4...Bg4 puts maximum practical pressure on White’s center in 3+0 blitz.',
          },
          {
            san: 'Be2',
            comment: 'Breaks the pin quietly.',
          },
          {
            san: 'e6',
            comment: 'Opens the f8-bishop and solidifies d5.',
          },
          {
            san: 'O-O',
            comment: 'White castles.',
          },
          {
            san: 'Be7',
            comment: 'Prepares to castle cleanly.',
          },
          {
            san: 'c4',
            comment: 'White finally kicks the d5-knight.',
          },
          {
            san: 'Nb6',
            comment: 'From b6, the knight eyes c4! Next play ...O-O, ...Nc6, or ...dxe5.',
            arrows: [{ from: 'b6', to: 'c4', color: 'teal' }],
          },
        ],
      },
      {
        id: 'alekhine-four-pawns',
        name: 'Cracking the Four Pawns Attack',
        level: '1000–1200',
        tagline: 'Turn White’s greedy 4-pawn wall (c4-d4-e5-f4) into an easy target.',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'Nf6',
            comment: 'Alekhine’s Defense.',
          },
          {
            san: 'e5',
            comment: 'Chases the knight.',
          },
          {
            san: 'Nd5',
            comment: 'Centralizes the knight.',
          },
          {
            san: 'd4',
            comment: 'Builds the center.',
          },
          {
            san: 'd6',
            comment: 'Undermines e5.',
          },
          {
            san: 'c4',
            comment: 'Kicks the knight before developing.',
          },
          {
            san: 'Nb6',
            comment: 'Retreat smoothly—your knight is safe and eyes c4 and d7.',
          },
          {
            san: 'f4',
            comment: 'The Four Pawns Attack! White looks scary, but has zero developed pieces.',
          },
          {
            san: 'dxe5',
            comment: 'Open the center right away while White’s king is still stuck on e1!',
            arrows: [{ from: 'd6', to: 'e5', color: 'amber' }],
          },
          {
            san: 'fxe5',
            comment: 'White recaptures.',
          },
          {
            san: 'Nc6',
            comment: 'Hits d4 immediately! Every Black piece leaps into active play.',
            arrows: [{ from: 'c6', to: 'd4', color: 'terra' }],
          },
          {
            san: 'Be3',
            comment: 'Mandatory defense of d4.',
          },
          {
            san: 'Bf5',
            comment: 'Controls the weak b1–h7 diagonal and prepares ...e6 + ...Bb4+.',
            arrows: [{ from: 'f5', to: 'b1', color: 'teal' }],
          },
          {
            san: 'Nc3',
            comment: 'White finally develops a knight.',
          },
          {
            san: 'e6',
            comment: 'Unleashes ...Bb4 next to pile onto c3 and d4!',
            arrows: [{ from: 'f8', to: 'b4', color: 'amber' }],
          },
        ],
      },
      {
        id: 'alekhine-exchange',
        name: 'Exchange Variation Dragon Counterplay',
        level: '950–1150',
        tagline: 'Meet 5. exd6 with ...cxd6 and ...g6/...Bg7 to blast open the d4 square.',
        moves: [
          {
            san: 'e4',
            comment: 'King’s Pawn.',
          },
          {
            san: 'Nf6',
            comment: 'Alekhine’s Defense.',
          },
          {
            san: 'e5',
            comment: 'White pushes.',
          },
          {
            san: 'Nd5',
            comment: 'Knight to d5.',
          },
          {
            san: 'd4',
            comment: 'White takes d4.',
          },
          {
            san: 'd6',
            comment: 'Challenges e5.',
          },
          {
            san: 'c4',
            comment: 'Kicks the knight.',
          },
          {
            san: 'Nb6',
            comment: 'Knight retreats to b6.',
          },
          {
            san: 'exd6',
            comment: 'The Exchange Variation.',
          },
          {
            san: 'cxd6',
            comment: 'Recapture toward the center! This asymmetrical pawn structure gives Black huge winning chances in blitz.',
            arrows: [{ from: 'c7', to: 'd6', color: 'amber' }],
          },
          {
            san: 'Nc3',
            comment: 'White develops.',
          },
          {
            san: 'g6',
            comment: 'Fianchetto the dark-squared bishop to hammer d4.',
            arrows: [{ from: 'f8', to: 'g7', color: 'teal' }],
          },
          {
            san: 'Be3',
            comment: 'White guards d4.',
          },
          {
            san: 'Bg7',
            comment: 'Bishop locks onto d4.',
            arrows: [{ from: 'g7', to: 'd4', color: 'terra' }],
          },
          {
            san: 'Rc1',
            comment: 'White defends c4.',
          },
          {
            san: 'O-O',
            comment: 'King safe, next moves: ...Nc6, ...Bg4, and ...d5 or ...e5.',
          },
        ],
      },
      {
        id: 'alekhine-2nc3-d5',
        name: 'Meeting 2. Nc3 with 2...d5!',
        level: '800–1050',
        tagline: 'Take the initiative immediately if White defends e4 passively with 2. Nc3.',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'Nf6',
            comment: 'Alekhine’s Defense.',
          },
          {
            san: 'Nc3',
            comment: 'Many 800–1000 players hate pushing e5 and just play 2. Nc3.',
          },
          {
            san: 'd5',
            comment: 'Strike the center immediately! Now White must react to your threat.',
            arrows: [{ from: 'd5', to: 'e4', color: 'amber' }],
            blitzTip: 'Don’t drift into a passive Vienna with 2...e5; hit back with 2...d5!',
          },
          {
            san: 'exd5',
            comment: 'Usually played (if 3. e5, then 3...Nfd7 or 3...Ne4! is great).',
          },
          {
            san: 'Nxd5',
            comment: 'Centralizes the knight.',
          },
          {
            san: 'Nxd5',
            comment: 'White trades.',
          },
          {
            san: 'Qxd5',
            comment: 'Because White’s c-pawn isn’t kicking you via c4 yet (Wait—c2 is empty of knights!), the Queen sits comfortably on d5!',
            arrows: [{ from: 'd5', to: 'g2', color: 'teal' }],
          },
          {
            san: 'd4',
            comment: 'White claims central space.',
          },
          {
            san: 'Nc6',
            comment: 'Attacks d4 right away.',
            arrows: [{ from: 'c6', to: 'd4', color: 'terra' }],
          },
          {
            san: 'Nf3',
            comment: 'Defends d4.',
          },
          {
            san: 'Bg4',
            comment: 'Pin f3 and prepare ...O-O-O for a razor-sharp attack.',
            arrows: [{ from: 'g4', to: 'f3', color: 'amber' }],
          },
        ],
      },
      {
        id: 'alekhine-bc4-punish',
        name: 'Punishing Early 3. Bc4',
        level: '850–1050',
        tagline: 'Gain free tempos off White’s Italian bishop with ...Nb6 and ...c5.',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'Nf6',
            comment: 'Alekhine’s Defense.',
          },
          {
            san: 'e5',
            comment: 'Pushes the knight.',
          },
          {
            san: 'Nd5',
            comment: 'Centralizes.',
          },
          {
            san: 'Bc4',
            comment: 'White attacks the knight with a bishop—a common 850 Elo impulse.',
          },
          {
            san: 'Nb6',
            comment: 'Sidestep AND attack the c4-bishop! White just wasted a move.',
            arrows: [{ from: 'b6', to: 'c4', color: 'amber' }],
          },
          {
            san: 'Bb3',
            comment: 'Bishop retreats.',
          },
          {
            san: 'c5',
            comment: 'Threatens ...c4 to trap White’s bishop on b3! Notice White must spend a move making a pocket on c2.',
            arrows: [{ from: 'c5', to: 'c4', color: 'terra' }],
            blitzTip: 'Always check if ...c5 followed by ...c4 traps the b3-bishop!',
          },
          {
            san: 'd3',
            comment: 'Defends e4 and prepares c3 or Be3.',
          },
          {
            san: 'Nc6',
            comment: 'Pressures e5 and develops smoothly.',
            arrows: [{ from: 'c6', to: 'e5', color: 'teal' }],
          },
          {
            san: 'Nf3',
            comment: 'Defends e5.',
          },
          {
            san: 'd5',
            comment: 'Seize the center while closing down the b3-bishop forever.',
          },
        ],
      },
      {
        id: 'alekhine-c5-overreach',
        name: 'Winning the Overextended 4. c5 Pawn',
        level: '850–1100',
        tagline: 'When White greedily pushes c4-c5, isolate that pawn and gobble it up.',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'Nf6',
            comment: 'Alekhine’s Defense.',
          },
          {
            san: 'e5',
            comment: 'White pushes.',
          },
          {
            san: 'Nd5',
            comment: 'Knight to d5.',
          },
          {
            san: 'c4',
            comment: 'Kicks early.',
          },
          {
            san: 'Nb6',
            comment: 'Knight retreats.',
          },
          {
            san: 'c5',
            comment: 'Very tempting for blitz players—tries to chase the knight all the way back.',
            arrows: [{ from: 'c5', to: 'b6', color: 'terra' }],
          },
          {
            san: 'Nd5',
            comment: 'Hop straight back into d5! Now White’s c5 pawn is weak and cannot retreat.',
            arrows: [{ from: 'b6', to: 'd5', color: 'amber' }],
          },
          {
            san: 'Bc4',
            comment: 'White attacks d5.',
          },
          {
            san: 'e6',
            comment: 'Supports d5 and opens the dark-squared bishop to attack c5!',
            arrows: [{ from: 'f8', to: 'c5', color: 'teal' }],
          },
          {
            san: 'Nc3',
            comment: 'White adds pressure on d5.',
          },
          {
            san: 'Nxc3',
            comment: 'Trade knights to clear the path.',
          },
          {
            san: 'dxc3',
            comment: 'White recaptures.',
          },
          {
            san: 'Nc6',
            comment: 'Develops with tempo on e5.',
          },
          {
            san: 'Nf3',
            comment: 'Defends e5.',
          },
          {
            san: 'Bxc5',
            comment: 'Free pawn! Black is cleanly up a pawn with zero weaknesses.',
            arrows: [{ from: 'f8', to: 'c5', color: 'amber' }],
          },
        ],
      },
    ],
  },
  {
    id: 'owens',
    name: "Owen's Defense",
    avianTitle: "Barn Owl's Wing",
    eco: 'B00',
    side: 'b',
    firstMoveLabel: '1. e4 b6',
    summary:
      'Mirror the Nimzo-Larsen from Black: fianchetto on b7, pin White’s c3-knight with ...Bb4, and drop a knight onto e4.',
    blitzEdge:
      'Completely bypasses Scholar’s Mate tricks and all 1. e4 theoretical traps while giving your b7-bishop an unobstructed sniper scope straight at g2.',
    goldenRules: [
      'Play 2...Bb7 and 3...e6 early so you never hang f7 or allow e4-e5 tricks.',
      'Combine ...Bb4 (pinning Nc3) with ...Nf6 and ...d5 or ...f5 to turn White’s e4 pawn into a target.',
      'If White tries Scholar’s Mate (2. Bc4 / 3. Qf3), answer with ...e6, ...Nc6, and ...Ne5!',
    ],
    keySquares: ['b7', 'e4', 'b4', 'g2'],
    lines: [
      {
        id: 'owens-main-bb4',
        name: 'Mainline ...Bb4 Pin & ...Ne4 Outpost',
        level: '900–1150',
        tagline: 'Pin the c3-knight, strike with ...d5, and plant a monstrous knight on e4.',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'b6',
            comment: 'Owen’s Defense! Keeps all center pawns flexible and prepares the Barn Owl perch on b7.',
            arrows: [{ from: 'c8', to: 'b7', color: 'amber' }],
          },
          {
            san: 'd4',
            comment: 'White claims the broad pawn center.',
          },
          {
            san: 'Bb7',
            comment: 'Immediately pressures e4.',
            arrows: [{ from: 'b7', to: 'e4', color: 'terra' }],
          },
          {
            san: 'Nc3',
            comment: 'The most natural defense of e4.',
          },
          {
            san: 'e6',
            comment: 'Protects f7/d5 and opens the f8-bishop to pin c3!',
            arrows: [{ from: 'f8', to: 'b4', color: 'amber' }],
          },
          {
            san: 'Nf3',
            comment: 'White develops the kingside knight.',
          },
          {
            san: 'Bb4',
            comment: 'Pin the e4 defender! White must now defend e4 all over again.',
            arrows: [{ from: 'b4', to: 'e1', color: 'terra' }],
          },
          {
            san: 'Bd3',
            comment: 'Defends e4.',
          },
          {
            san: 'Nf6',
            comment: 'Adds a third attacker to e4!',
            arrows: [{ from: 'f6', to: 'e4', color: 'teal' }],
          },
          {
            san: 'Qe2',
            comment: 'White holds e4.',
          },
          {
            san: 'd5',
            comment: 'Strike the center! If 7. e5, Black immediately leaps into e4.',
            arrows: [{ from: 'd5', to: 'e4', color: 'amber' }],
          },
          {
            san: 'e5',
            comment: 'White pushes past.',
          },
          {
            san: 'Ne4',
            comment: 'Touchdown on e4! Black threatens ...Nxc3 and ...Bxc3+, seizing full initiative.',
            arrows: [{ from: 'e4', to: 'c3', color: 'terra' }],
          },
        ],
      },
      {
        id: 'owens-bd3-c5',
        name: 'Counterpunching 3. Bd3 with ...c5',
        level: '850–1100',
        tagline: 'When White guards e4 with Bd3, attack d4 with ...c5 and ...Bb4+.',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'b6',
            comment: 'Owen’s Defense.',
          },
          {
            san: 'd4',
            comment: 'White builds the center.',
          },
          {
            san: 'Bb7',
            comment: 'Develops onto the long diagonal, hitting e4.',
          },
          {
            san: 'Bd3',
            comment: 'Solid defense against ...Bxe4.',
          },
          {
            san: 'e6',
            comment: 'Prepares ...c5 and ...Nf6.',
          },
          {
            san: 'Nf3',
            comment: 'Develops.',
          },
          {
            san: 'c5',
            comment: 'Attack d4 before White finishes developing! Notice White cannot easily push d5 without hanging e4 or weakening light squares.',
            arrows: [{ from: 'c5', to: 'd4', color: 'amber' }],
          },
          {
            san: 'c3',
            comment: 'White bolsters d4.',
          },
          {
            san: 'cxd4',
            comment: 'Trade to clear the c-file and give ...Bb4+ a sharp target.',
          },
          {
            san: 'cxd4',
            comment: 'White recaptures.',
          },
          {
            san: 'Bb4+',
            comment: 'Check! Forces Nc3 or Bd2, disrupting White’s smooth harmony.',
            arrows: [{ from: 'b4', to: 'e1', color: 'teal' }],
          },
          {
            san: 'Nc3',
            comment: 'Blocks the check.',
          },
          {
            san: 'Nf6',
            comment: 'Attacks e4 again; Black gets an active Sicilian/Nimzo hybrid.',
            arrows: [{ from: 'f6', to: 'e4', color: 'terra' }],
          },
        ],
      },
      {
        id: 'owens-scholar-stop',
        name: "Shutting Down Scholar's Mate (2. Bc4)",
        level: '800–950',
        tagline: 'Punish early 2. Bc4 / 3. Qf3 blitz cheese with ...e6, ...Nc6, and ...Ne5!',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'b6',
            comment: 'Owen’s Defense.',
          },
          {
            san: 'Bc4',
            comment: 'Common 800 Elo reflex—aiming for Scholar’s Mate on f7.',
            arrows: [{ from: 'c4', to: 'f7', color: 'terra' }],
          },
          {
            san: 'Bb7',
            comment: 'Hits e4 immediately! Already 3. Qf3? ignores e4 and runs into counterplay.',
            arrows: [{ from: 'b7', to: 'e4', color: 'amber' }],
          },
          {
            san: 'Qf3',
            comment: 'White presses on f7 anyway, threatening Qxf7#.',
          },
          {
            san: 'e6',
            comment: 'Slams the door on f7 AND shuts down the c4-bishop in one clean move.',
            blitzTip: 'Against Qh5 or Qf3 in Owen’s Defense, calm 3...e6 locks f7 completely.',
          },
          {
            san: 'Nc3',
            comment: 'White develops.',
          },
          {
            san: 'Nc6',
            comment: 'Aiming straight for d4 and e5!',
            arrows: [{ from: 'c6', to: 'e5', color: 'amber' }],
          },
          {
            san: 'Nge2',
            comment: 'Guards d4, missing the fork on e5!',
          },
          {
            san: 'Ne5',
            comment: 'Boom! Forks the White Queen on f3 and the Bishop on c4.',
            arrows: [{ from: 'e5', to: 'f3', color: 'terra' }, { from: 'e5', to: 'c4', color: 'terra' }],
          },
          {
            san: 'Qg3',
            comment: 'Queen flees.',
          },
          {
            san: 'Nxc4',
            comment: 'Free bishop! Owen’s Defense punishes early Queen sorties effortlessly.',
          },
        ],
      },
      {
        id: 'owens-qe2-solid',
        name: 'Flexible Shell vs 4. Qe2',
        level: '950–1150',
        tagline: 'Keep tension in the center and launch ...c5 + ...Nc6 against solid setups.',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'b6',
            comment: 'Owen’s Defense.',
          },
          {
            san: 'd4',
            comment: 'White occupies d4.',
          },
          {
            san: 'Bb7',
            comment: 'Sniper bishop on b7.',
          },
          {
            san: 'Bd3',
            comment: 'Defends e4.',
          },
          {
            san: 'Nf6',
            comment: 'Attacks e4 immediately, inviting 4. Qe2 or 4. e5?!.',
          },
          {
            san: 'Qe2',
            comment: 'White defends e4 safely (note 4. e5? drops g2 to 4...Bxg2!).',
          },
          {
            san: 'e6',
            comment: 'Solidifies the kingside.',
          },
          {
            san: 'Nf3',
            comment: 'Develops.',
          },
          {
            san: 'c5',
            comment: 'Challenges d4.',
          },
          {
            san: 'c3',
            comment: 'Supports d4.',
          },
          {
            san: 'Be7',
            comment: 'Prepares to castle swiftly.',
          },
          {
            san: 'O-O',
            comment: 'White castles.',
          },
          {
            san: 'Nc6',
            comment: 'Develops with pressure on d4; prepare ...cxd4 and ...Nb4 or ...O-O.',
          },
        ],
      },
      {
        id: 'owens-vs-f4',
        name: 'Countering Greedy 4. f4 with ...Nb4',
        level: '1000–1200',
        tagline: 'Punish White’s over-ambitious f4 advance by trading on d4 and diving to b4.',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'b6',
            comment: 'Owen’s Defense.',
          },
          {
            san: 'd4',
            comment: 'White takes d4.',
          },
          {
            san: 'Bb7',
            comment: 'Pressures e4.',
          },
          {
            san: 'Bd3',
            comment: 'Supports e4.',
          },
          {
            san: 'e6',
            comment: 'Solid preparation.',
          },
          {
            san: 'f4',
            comment: 'White builds a huge pawn front, neglecting king safety and dark squares.',
          },
          {
            san: 'Nf6',
            comment: 'Hits e4 immediately.',
            arrows: [{ from: 'f6', to: 'e4', color: 'amber' }],
          },
          {
            san: 'Nd2',
            comment: 'Defends e4 awkwardly, blocking the c1-bishop.',
          },
          {
            san: 'c5',
            comment: 'Chips away at d4.',
          },
          {
            san: 'c3',
            comment: 'White holds d4.',
          },
          {
            san: 'cxd4',
            comment: 'Open the c-file.',
          },
          {
            san: 'cxd4',
            comment: 'White recaptures.',
          },
          {
            san: 'Nc6',
            comment: 'Threatens ...Nb4 to hunt the precious d3-bishop and fork d4!',
            arrows: [{ from: 'c6', to: 'b4', color: 'amber' }, { from: 'c6', to: 'd4', color: 'terra' }],
          },
          {
            san: 'Ngf3',
            comment: 'Defends d4.',
          },
          {
            san: 'Nb4',
            comment: 'Eliminates White’s attacking d3-bishop or forces Bb1—Black takes over the game.',
            arrows: [{ from: 'b4', to: 'd3', color: 'terra' }],
          },
        ],
      },
      {
        id: 'owens-french-shell',
        name: 'Trading Knights & Owning a8–h1',
        level: '850–1100',
        tagline: 'Clear the long diagonal so your b7-bishop rules the board.',
        moves: [
          {
            san: 'e4',
            comment: 'White plays 1. e4.',
          },
          {
            san: 'b6',
            comment: 'Owen’s Defense.',
          },
          {
            san: 'd4',
            comment: 'White claims d4.',
          },
          {
            san: 'Bb7',
            comment: 'Bishop to b7.',
          },
          {
            san: 'Nd2',
            comment: 'Protects e4 flexibly.',
          },
          {
            san: 'e6',
            comment: 'Solid e6.',
          },
          {
            san: 'Ngf3',
            comment: 'Develops kingside.',
          },
          {
            san: 'c5',
            comment: 'Attacks d4.',
          },
          {
            san: 'Bd3',
            comment: 'Develops bishop.',
          },
          {
            san: 'cxd4',
            comment: 'Trade off the c-pawn.',
          },
          {
            san: 'Nxd4',
            comment: 'Knight centralizes on d4.',
          },
          {
            san: 'Nc6',
            comment: 'Challenge the centralized knight right away!',
            arrows: [{ from: 'c6', to: 'd4', color: 'amber' }],
          },
          {
            san: 'Nxc6',
            comment: 'White trades.',
          },
          {
            san: 'Bxc6',
            comment: 'Notice how active your bishop is now—aiming toward f3, g2, and ready for ...Nf6, ...Bc5, and ...O-O.',
            arrows: [{ from: 'c6', to: 'h1', color: 'teal' }],
          },
        ],
      },
    ],
  },
];

// Build an interactive move tree from all curated lines of a given opening for the Repertoire Explorer
export function buildOpeningTree(openingId) {
  const opening = OPENINGS.find((o) => o.id === openingId);
  if (!opening) return null;

  const root = {
    id: 'root',
    san: 'Start',
    ply: 0,
    comment: opening.summary,
    lineNames: [],
    children: [],
  };

  for (const line of opening.lines) {
    let cursor = root;
    line.moves.forEach((step, idx) => {
      let existing = cursor.children.find((c) => c.san === step.san);
      if (!existing) {
        existing = {
          id: `${openingId}-${idx + 1}-${step.san}`,
          san: step.san,
          ply: idx + 1,
          comment: step.comment,
          blitzTip: step.blitzTip || null,
          arrows: step.arrows || [],
          lineNames: [line.name],
          children: [],
        };
        cursor.children.push(existing);
      } else {
        if (!existing.lineNames.includes(line.name)) {
          existing.lineNames.push(line.name);
        }
      }
      cursor = existing;
    });
  }

  return root;
}
