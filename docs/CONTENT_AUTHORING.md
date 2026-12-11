# Content Authoring Guide

All training content lives in `src/data/` and is mathematically verified by `src/tests/chessData.test.js` using `chess.js`.

## 1. Adding an Opening Line (`src/data/openings.js`)

Append a line object to one of the 4 families (`bird`, `nimzo-larsen`, `alekhine`, `owens`). Every move must be legal SAN from the standard starting position:

```js
{
  id: 'bird-example',
  name: 'Example Variation',
  level: '900–1100',
  tagline: 'Short one-line description.',
  moves: [
    {
      san: 'f4',
      comment: 'Detailed explanation (> 8 characters).',
      arrows: [{ from: 'f4', to: 'e5', color: 'amber' }], // optional: amber | teal | terra | slate
      blitzTip: 'Optional practical 3+0 tip.',
    },
    // >= 10 plies recommended
  ],
}
```

Note: `buildOpeningTree(openingId)` automatically merges new lines into the Explorer tree.

## 2. Adding a Tactics Puzzle (`src/data/puzzles.js`)

```js
{
  id: 'fork-7',
  title: 'Short Title',
  category: 'fork', // 'hanging' | 'fork' | 'pin_discovery' | 'mate' | 'opening_traps'
  openingTag: 'bird', // optional: 'bird' | 'nimzo-larsen' | 'alekhine' | 'owens'
  rating: 950,
  fen: '<valid non-terminal FEN>',
  solution: ['Nf6+', 'Nxd7'], // user's SAN moves in order
  replies: ['Kg7'], // forced opponent reply between user moves (length = solution.length - 1)
  prompt: 'Prompt shown before solving.',
  hint: 'Clue shown when Hint is clicked.',
  explanation: 'Coaching takeaway shown after solving or missing.',
  goalType: 'tactic', // 'mate' puzzles MUST end in chess.isCheckmate() === true!
}
```

## 3. Adding an Endgame Sprint (`src/data/endgames.js`)

```js
{
  id: 'end-example',
  category: 'Minor Pieces', // '1s Premove' | 'Minor Pieces' | 'Defensive Technique' | 'Pawn Endgames' | 'Imbalanced' | 'Heavy Pieces' | 'Rook Technique' | 'Pawn Tactics' | 'Precision Mate'
  title: 'Sprint Title',
  difficulty: '1100–1350',
  rating: 1200,
  timeSeconds: 25, // >= 1 (1s for hyperbullet premove mates, 12s–35s for technique conversions)
  botDelayMs: 210, // optional reply delay in ms
  autoQueenDefault: true, // default Auto-Queen setting when sprint loads
  fen: '<valid non-mate-in-1 FEN matching playerColor turn>',
  playerColor: 'w', // 'w' or 'b'
  objective: 'What the player must accomplish before time runs out.',
  objectiveType: 'checkmate',
  tips: ['Tip 1', 'Tip 2'],
  coachNote: 'Displayed before first move and upon victory.',
  botTier: 'peregrine', // 'kestrel' | 'peregrine'
}
```

## 4. Adding Lessons or Blunder Clinic Traps (`src/data/lessons.js`)

- Every step in `LESSONS` must provide a valid `fen` and non-empty `validMoves` array of legal SANs.
- Every item in `BLUNDER_CLINIC` must provide a valid `fen`, a legal `blunderMove` SAN, and a legal `bestMove` SAN (`blunderMove !== bestMove`).

## Validation

After editing any file in `src/data/`, run:

```bash
npm test
```
