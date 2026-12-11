# Architecture Guide

## Routing & Cross-Module Handoffs

`src/App.jsx` implements lightweight hash routing (`#home`, `#openings`, `#tactics`, `#sparring`, `#endgames`, `#lessons`, `#explorer`) synchronized via `window.location.hash` and `hashchange`. No server-side router or rewrite rules are required.

Two key cross-module flows connect study to live practice:
- **Home → Openings (`handleStartOpeningDrill(openingId)`)**: Jumps straight into `OpeningsPage` pre-selected to Bird, Nimzo-Larsen, Alekhine, or Owen's.
- **Home / Openings / Explorer → 3+0 Sparring (`handleSparFromPosition(fen, side, label)`)**: Initializes `SparringPage` with a custom starting FEN, player color, and header tag so learners can immediately test any branch against the tunable bot.

## State & Persistence (`src/hooks/useProgress.js`)

All user preferences and training metrics persist automatically under `localStorage` key **`rookery_chess_state_v1`**:

```json
{
  "version": 1,
  "settings": {
    "theme": "light",
    "boardTheme": "walnut",
    "pieceSet": "rookery",
    "soundEnabled": true
  },
  "openingStats": {
    "bird-classical": {
      "attempts": 2,
      "perfectRuns": 1,
      "mastery": 68,
      "lastPracticed": 1733810000000,
      "nextReviewAt": 1733896400000
    }
  },
  "tacticsStats": {
    "solvedIds": ["hang-1", "fork-1"],
    "rushBestScore": 12,
    "rushHistory": [],
    "totalSolved": 14,
    "totalAttempted": 16,
    "currentStreak": 4,
    "bestStreak": 7
  },
  "sparringStats": {
    "gamesPlayed": 3,
    "wins": 2,
    "draws": 0,
    "losses": 1,
    "recentGames": []
  },
  "endgameStats": {},
  "lessonStats": {
    "completedLessonIds": [],
    "solvedClinicIds": []
  },
  "dailyWarmup": {}
}
```

### Avian Elo Readiness Score

`computeAvianElo(state)` maps training coverage onto an **800–1250** scale across 5 Avian Ranks:
- **Sparrow** (`800–899`)
- **Starling** (`900–999`)
- **Kestrel** (`1000–1099`)
- **Merlin** (`1100–1199`)
- **Peregrine** (`1200+`)

Spaced repetition intervals scale with line mastery (`4h` → `24h` → `72h` → `168h`). Backups can be exported and restored via `exportProgressJson()` / `importProgressJson()` in `ProgressModal`.

## Client-Side Chess Engine (`src/engine/chessBot.js`)

The sparring and endgame defender AI runs synchronously in pure JavaScript on top of `chess.js`:

1. **Opening Book (`OPENING_BOOK`):** Keyed by FEN board + side-to-move, supplying practical 800–1200 replies against `1. f4`, `1. b3`, `1. e4 Nf6`, and `1. e4 b6`.
2. **Instant Checkmate Scan & Iterative Deepening:** Before running tree search, `searchBestMoves` checks all legal root moves for `#` (mate-in-1) and iterates depths `1..tier.depth` under `timeBudgetMs` so forced tactics and defenses surface cleanly.
3. **Negamax + Alpha-Beta + Quiescence:**
   - Evaluates material + middlegame/endgame Piece-Square Tables (`PAWN_PST..KING_END_PST`), **Bishop Pair** (`+40cp`), **Passed Pawns** (`PASSED_BONUS`) + **connected 5th-rank passed pawn** bonus (`+55cp`), and stronger endgame King mop-up heuristics.
   - Moves ordered by `#`, MVV-LVA captures (with `MVV_ATTACKER.k = 2` so king captures sort positively), promotions, `+` checks, and castling.
   - Supports `endgameMode: true` in `getBotMove()` for fast tactical defense without opening book or sluggish jitter in `1s–35s` sprints.
4. **4 Tunable Tiers (`BOT_TIERS`):**
   - `sparrow` (~800): depth 1, no quiescence, eval jitter & deliberate slip probability
   - `starling` (~950): depth 2, no quiescence, moderate jitter & slip probability
   - `kestrel` (~1100): depth 2 + quiescence, slight jitter
   - `peregrine` (~1250): depth 3 + quiescence, minimal jitter, 0% slip

## Board Responsiveness, Multi-Premove & Sound Pipeline

- **Hover Legal Indicators (`ChessBoard.jsx` & `board.css`):** Hovering any controllable piece immediately highlights `.is-hovered-piece` and previews legal dots/capture rings (or crimson premove targets while waiting on the opponent). Selecting a piece transitions cleanly via `pointerdown` (`e.detail === 0` fallback kept for keyboard).
- **GPU Drag & FLIP Piece Glides:** Dragging renders a hardware-accelerated `translate3d` `.drag-ghost-piece`, dims the origin `.is-dragging-origin`, skips redundant glide animation on pointer drops (`skipNextGlide`), and plays a smooth `119.05%` FLIP `.is-gliding` animation plus `.capture-burst-ring` on tap-moves and bot replies.
- **Multi-Premove Engine (`src/utils/premove.js`):** Supports queueing up to `MAX_PREMOVES = 10` sequential pseudo-legal moves via `buildProjectedPieceMap()` and `getPremoveTargets()` across `SparringPage` and `EndgamePage`. Queued squares display order badges (`1`, `2`, ...) and crimson arrows, auto-execute at `0.00s` clock cost when the opponent replies (falling back gracefully to canceling remaining invalid premoves), and clear on `Esc`, right-click, or the premove queue bar button.
- **Clocks (`BlitzClock.jsx` & `EndgamePage.jsx`):** Formats remaining time as `M:SS.d` tenths under `10s`; Endgame Sprints tick cleanly at `50ms` only on the player's turn so premove execution deducts `0.00s`.
- **Tactile Web Audio SFX (`src/utils/sound.js`):** Uses a `DynamicsCompressorNode`, cached white-noise burst buffer, `unlockAudio()`, and layered pitched triangles/sines for `playPickup`, `playMove`, `playCapture`, `playCheck`, `playCastle`, `playPromote`, `playPremove`, `playPremoveCancel`, `playLowTime`, `playCorrect`, `playError`, `playVictory`, and `playDefeat`.

## Position & Post-Game Analyzer (`src/engine/analyzer.js`)

- `evaluatePosition(fen, depth)`: Always normalizes scores to **White's perspective** (`+` White better, `-` Black better) for `EvalBar` and surfaces top 3 candidate moves.
- `findImmediateThreats(fen)`: Flips the FEN turn field temporarily to inspect opponent captures on undefended/higher-value pieces or checks, returning board arrows.
- `reviewGame(startFen, historySans, playerColor)`: Evaluates player moves post-game to compute blitz accuracy % and surface up to 5 largest centipawn swings (`Blunder`, `Mistake`, `Inaccuracy`) with interactive board replay and retry buttons.
