# ROOKERY — 3-Minute Blitz Chess Academy

**Live Site:** [https://liquifiedmilk.github.io/rookery-chess/](https://liquifiedmilk.github.io/rookery-chess/)

**ROOKERY** is an interactive client-side chess training web application designed to help **800–1200 Elo** players win more **3+0 blitz** games. It centers on a practical, non-mainline four-opening repertoire—**Bird's Opening (`1. f4`)**, **Nimzo-Larsen Attack (`1. b3`)**, **Alekhine's Defense (`1. e4 Nf6`)**, and **Owen's Defense (`1. e4 b6`)**—paired with 3-minute Tactics Rush, a tunable 800–1250 sparring bot with post-game review, strict 1s–35s Endgame Sprints, interactive 800–1200 Blitz Lessons + Blunder Clinic, and a visual Repertoire Explorer.

## Quick Start

- **Zero-build portable edition:** Open [`standalone/rookery-chess.html`](./standalone/rookery-chess.html) directly in any browser (zero external requests).
- **Full Vite + React development server:**

```bash
cd /home/antigravity/rookery-chess
npm install
npm run dev
```

### Verification Commands

- Run chess integrity & engine tests: `npm test`
- Run production build check: `npm run build`
- Run linter: `npm run lint`

## Features & Modules

| Module | Route Hash | Purpose |
| :--- | :--- | :--- |
| **The Perch (Home)** | `#home` | Readiness dashboard (`800`–`1250` Avian Elo), 4-opening mastery overview, and Daily 5-Min Warmup checklist |
| **Openings Studio** | `#openings` | 24 curated lines (6 per opening) across Guided Study, Interactive Drill (spaced repetition), and 60s Blitz Speed-Drill |
| **Tactics Rush & Studio** | `#tactics` | 36 verified 800–1200 puzzles across Loose Pieces, Forks, Pins/Discoveries, Mates, and 4-Opening Traps + 3-Min Rush & 60s Warmup |
| **3+0 Blitz Sparring Bot** | `#sparring` | Live timed games (`3+0`, `3+2`, `5+0`) vs Sparrow (800), Starling (950), Kestrel (1100), or Peregrine (1250), featuring multi-premoves (up to 10), Auto-Queen, and post-game Blunder Report |
| **Endgame Sprints** | `#endgames` | 12 strict `1s–35s` sprints (King+Rook & Pawn Promotion 1s premove mates, Two Bishops, Down Material + Passers, Up a Pawn Conversion, Two Minors vs Rook, Q vs Q, Lucena Bridge, Pawn Breakthrough, Q vs R, Opposite-Colored Bishops, and B+N Corner Herding) with 0.00s chained premoves |
| **Lessons & Blunder Clinic** | `#lessons` | 8 interactive multi-step lessons + 10 side-by-side Blunder Clinic trap challenges |
| **Repertoire Explorer** | `#explorer` | Branching repertoire tree (`buildOpeningTree`), vertical Eval Bar, immediate threat radar, FEN/PGN tools, and right-click arrows |

All interactive boards include **hover legal-square indicators**, **instant pointerdown piece selection/execution**, **GPU `translate3d` drag-and-drop with FLIP piece glides & capture rings**, and **procedural Web Audio wooden piece SFX** (thocks, crisp captures, castling double-knock, check resonance, premove ticks, and low-time alerts).

## Documentation Index for Agents

- [AGENTS.md](./AGENTS.md) — Orientation, file map, invariants, `chess.js` v1.4 rules, and verification commands
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Component graph, state & `localStorage` schema, engine search/analyzer design
- [docs/OPENINGS_GUIDE.md](./docs/OPENINGS_GUIDE.md) — Complete move index and strategic principles for all 24 opening lines
- [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) — Warm Club Editorial ("Bird Style") tokens, Light/Dark modes, 4 board palettes, and piece sets
- [docs/CONTENT_AUTHORING.md](./docs/CONTENT_AUTHORING.md) — Exact data schemas and test validation rules for adding openings, puzzles, endgames, or lessons
