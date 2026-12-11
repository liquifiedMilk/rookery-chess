# AGENTS.md — Coding Agent Orientation & Invariants

Welcome to **ROOKERY**. Read this guide first before modifying files so you preserve chess rule integrity, design aesthetics, and engine performance.

## Stack & Dependencies

- **Framework:** Vite 8 + React 19 (JavaScript, no TypeScript)
- **Chess Logic:** `chess.js` **v1.4.0** (ESM)
- **Icons:** `lucide-react` + custom SVGs in `src/components/BirdBadges.jsx` and `src/components/ChessPiece.jsx`
- **Styling:** Modular Vanilla CSS (`src/styles/*.css`) — **no Tailwind CSS**
- **Testing:** `vitest` (`src/tests/chessData.test.js`, `src/tests/engine.test.js`, `src/tests/premove.test.js`)

## Directory Map

```text
rookery-chess/
├── index.html                  # SEO meta, Google Fonts (Fraunces, Plus Jakarta Sans, JetBrains Mono)
├── public/
│   ├── favicon.svg             # Static SVG icon backup (inline SVG favicon used in index.html)
│   └── images/                 # Archival editorial artwork copies
├── standalone/
│   └── rookery-chess.html      # Zero-CDN single-file edition (keep parity with src/)
├── docs/                       # Detailed Markdown docs for architecture, openings, design system, content
└── src/
    ├── assets/                 # Vite-inlined artwork (?inline in HomePage.jsx)
    ├── App.jsx                 # Hash router (#home..#explorer) & cross-module handoff coordinator
    ├── main.jsx                # CSS stylesheet import order & React mount
    ├── styles/
    │   ├── tokens.css          # Light ("Field Guide") / Dark ("Nocturnal Owl") + 4 board palettes
    │   ├── base.css            # Typography, paper texture, buttons, cards, badges
    │   ├── layout.css          # Sticky header, studio-grid, responsive breakpoints, modal
    │   ├── board.css           # Chessboard squares, hover/legal/premove indicators, glide & capture burst, clocks
    │   └── modules.css         # Page-specific grids and controls
    ├── utils/
    │   ├── sound.js            # Web Audio white-noise + DynamicsCompressorNode wood thock, premove & clock SFX
    │   └── premove.js          # Multi-premove geometric piece projection & target generator (MAX_PREMOVES = 10)
    ├── hooks/
    │   └── useProgress.js      # localStorage (`rookery_chess_state_v1`), spaced repetition, Elo readiness, JSON backup
    ├── engine/
    │   ├── chessBot.js         # Tunable 800–1250 bot (Negamax + Iterative Deepening + MVV-LVA + Quiescence + endgameMode)
    │   └── analyzer.js         # Eval bar scoring, immediate threat arrows, post-game blunder review
    ├── data/
    │   ├── openings.js         # 4 signature openings × 6 lines = 24 curated lines + buildOpeningTree()
    │   ├── puzzles.js          # 36 verified 800–1200 puzzles (6 hanging, 6 fork, 6 pin, 8 mate, 10 opening traps)
    │   ├── endgames.js         # 12 strict Endgame & Hyperbullet Sprints (1s–35s, multi-step conversions & corner mates)
    │   └── lessons.js          # 8 multi-step interactive lessons + 10 Blunder Clinic traps
    ├── components/
    │   ├── BirdBadges.jsx      # RookeryCrest, OpeningBirdBadge, FeatherLifeIcon
    │   ├── ChessPiece.jsx      # 'rookery' and 'staunton' SVG chess piece sets
    │   ├── ChessBoard.jsx      # Hover indicators, instant pointerdown, GPU drag, FLIP glides, multi-premove, Auto-Queen
    │   ├── EvalBar.jsx         # Vertical centipawn/mate bar
    │   ├── BlitzClock.jsx      # Tabular-nums clock strip with M:SS.d tenths under 10s + captured material diff
    │   ├── Navbar.jsx          # Header nav, rank pill, theme/sound toggles
    │   └── ProgressModal.jsx   # Board swatches, piece toggles, JSON export/import/reset
    ├── pages/                  # HomePage, OpeningsPage, TacticsPage, SparringPage, EndgamePage, LessonsPage, ExplorerPage
    └── tests/                  # Vitest automated verification suite (chessData, engine, premove)
```

## Critical Invariants (Do Not Break)

1. **`chess.js` v1.4 API Semantics:**
   - `game.move(...)` **throws an Error** on illegal moves in v1.4 (unlike older v0.13 which returned `null`). Always wrap speculative/user move execution in `try { ... } catch {}`.
   - Use v1.x methods (`isCheckmate()`, `isStalemate()`, `isDraw()`, `inCheck()`, `isGameOver()`), never legacy v0.x snake_case methods.
2. **Every Chess Asset Must Pass `npm test`:**
   - Any addition or edit in `src/data/` (`openings.js`, `puzzles.js`, `endgames.js`, `lessons.js`) or `src/utils/premove.js` MUST pass `npm test`. Never ship unverified FENs, trivial mate-in-1 sprints, or broken SAN strings.
3. **Engine Latency Budget & King MVV-LVA:**
   - `getBotMove()` runs synchronously in the browser main thread. Keep `maxNodes` and `timeBudgetMs` tuned (`<= 160ms`) so UI clocks never stutter, keep `MVV_ATTACKER.k = 2` so kings never sort legal captures negative, and pass `endgameMode: true` in endgame drills. See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).
4. **Board Flipping & Coordinate Alignment:**
   - Black-side openings (`alekhine`, `owens`) and flipped boards (`orientation="b"`) transform squares, rank/file labels, drag targets, FLIP glides, and SVG arrow endpoints inside `src/components/ChessBoard.jsx` and `standalone/rookery-chess.html`. Always test both `'w'` and `'b'` orientations after board changes.
5. **Standalone Parity & Aesthetic Guardrails:**
   - Keep `standalone/rookery-chess.html` synchronized with `src/` updates (zero external CDNs, wrapped `localStorage`).
   - Respect the Warm Club Editorial ("Bird Style") palette in [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md). Strictly avoid purple-on-dark accents, neon glowing outlines, grid-line backgrounds, or gradient text fills.

## Workflow Before Finishing Any Change

1. `npm test` — All tests in `chessData.test.js`, `engine.test.js`, and `premove.test.js` must pass.
2. `npm run build` — Production Vite bundle must compile cleanly.
3. Check the active page(s) visually in both `data-theme="light"` and `data-theme="dark"`.
