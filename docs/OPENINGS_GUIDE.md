# 4-Opening Blitz Repertoire Guide

**ROOKERY** teaches a cohesive, non-mainline **3+0 blitz repertoire** built for **800–1200 Elo** players. White employs two flexible flank openings targeting `e5` and the long `a1–h8` diagonal; Black counters `1. e4` with two hypermodern setups that disrupt standard Italian/Ruy Lopez autopilot.

## 1. Bird's Opening (`1. f4`) — *Heron's Wing* (White)

- **Core Idea:** Claim `e5` from move 1, pair `Nf3` + `b3` + `Bb2` (or Stonewall `d4-e3-c3-Bd3`), and launch a kingside attack once `Ne5` lands.
- **6 Curated Lines in `src/data/openings.js`:**
  1. `bird-classical` — Classical Fianchetto Setup (`1. f4 d5 2. Nf3 Nf6 3. e3 g6 4. b3 Bg7 5. Bb2 O-O 6. Be2 c5 7. O-O Nc6 8. Ne5`)
  2. `bird-from-safe` — Safe Anti-From's Gambit (`1. f4 e5 2. fxe5 d6 3. Nf3 dxe5 4. e4 Bc5 5. Bc4 Nf6 6. Qe2 O-O 7. d3`)
  3. `bird-from-accept` — Punishing From's Gambit (`1. f4 e5 2. fxe5 d6 3. exd6 Bxd6 4. Nf3 g5 5. g3 g4 6. Nh4 Ne7 7. d4`)
  4. `bird-stonewall` — Reversed Stonewall Attack (`1. f4 d5 2. e3 c5 3. Nf3 Nc6 4. d4 e6 5. c3 Nf6 6. Bd3 Bd6 7. O-O O-O 8. Ne5`)
  5. `bird-b3-pin` — Bird-Larsen Hybrid Pin (`1. f4 c5 2. Nf3 Nc6 3. b3 d5 4. Bb2 Nf6 5. e3 e6 6. Bb5 Bd7 7. O-O`)
  6. `bird-bg4-bishop` — Handling Early `...Bg4` Pin (`1. f4 d5 2. Nf3 Bg4 3. e3 e6 4. h3 Bxf3 5. Qxf3 Nf6 6. b3 Be7 7. Bb2`)

## 2. Nimzo-Larsen Attack (`1. b3`) — *Kingfisher's Diagonal* (White)

- **Core Idea:** Fianchetto on `b2` immediately, save clock time with fast opening premoves, and pressure `e5` via `Bb5` or `f4`.
- **6 Curated Lines in `src/data/openings.js`:**
  1. `nimzo-modern-na3` — Modern Restraint (`1. b3 e5 2. Bb2 Nc6 3. e3 Nf6 4. Bb5 Bd6 5. Na3 O-O 6. Nc4 Re8 7. Ne2`)
  2. `nimzo-bird-hybrid` — Larsen-Bird `f4` Pressure (`1. b3 e5 2. Bb2 Nc6 3. e3 d6 4. Bb5 Nf6 5. f4 exf4 6. exf4 Be7 7. Nf3 O-O 8. O-O`)
  3. `nimzo-qh4-defense` — Defusing `...Qh4+` (`1. b3 e5 2. Bb2 d6 3. e3 Nc6 4. Bb5 Bd7 5. f4 exf4 6. exf4 Qh4+ 7. g3 Qe7+ 8. Qe2`)
  4. `nimzo-classical-d5` — Classical vs `1...d5` (`1. b3 d5 2. Bb2 Nf6 3. e3 c5 4. Nf3 Nc6 5. Bb5 Bd7 6. O-O e6 7. d3`)
  5. `nimzo-vs-f5-smash` — Smashing `...f5` (`1. b3 e5 2. Bb2 Nc6 3. e3 f5 4. Bb5 d6 5. d4 exd4 6. Qxd4 Nf6 7. Nc3 Be7 8. O-O-O`)
  6. `nimzo-bxf6-wreck` — Doubling Pawns vs `1...Nf6` (`1. b3 Nf6 2. Bb2 g6 3. Bxf6 exf6 4. c4 Bg7 5. Nc3 O-O 6. g3`)

## 3. Alekhine's Defense (`1. e4 Nf6`) — *Peregrine Swoop* (Black)

- **Core Idea:** Provoke White's pawns forward, retreat to `d5`/`b6`, and undermine `e5`/`d4` before White develops.
- **6 Curated Lines in `src/data/openings.js`:**
  1. `alekhine-modern` — Modern Variation (`1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. Nf3 Bg4 5. Be2 e6 6. O-O Be7 7. c4 Nb6`)
  2. `alekhine-four-pawns` — Cracking Four Pawns (`1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. c4 Nb6 5. f4 dxe5 6. fxe5 Nc6 7. Be3 Bf5 8. Nc3 e6`)
  3. `alekhine-exchange` — Exchange Dragon (`1. e4 Nf6 2. e5 Nd5 3. d4 d6 4. c4 Nb6 5. exd6 cxd6 6. Nc3 g6 7. Be3 Bg7 8. Rc1 O-O`)
  4. `alekhine-2nc3-d5` — Meeting `2. Nc3` (`1. e4 Nf6 2. Nc3 d5 3. exd5 Nxd5 4. Nxd5 Qxd5 5. d4 Nc6 6. Nf3 Bg4`)
  5. `alekhine-bc4-punish` — Punishing `3. Bc4` (`1. e4 Nf6 2. e5 Nd5 3. Bc4 Nb6 4. Bb3 c5 5. d3 Nc6 6. Nf3 d5`)
  6. `alekhine-c5-overreach` — Winning Overextended `4. c5` (`1. e4 Nf6 2. e5 Nd5 3. c4 Nb6 4. c5 Nd5 5. Bc4 e6 6. Nc3 Nxc3 7. dxc3 Nc6 8. Nf3 Bxc5`)

## 4. Owen's Defense (`1. e4 b6`) — *Barn Owl's Wing* (Black)

- **Core Idea:** Fianchetto on `b7` aiming at `e4` and `g2`, combine `...e6` + `...Bb4` to pin `Nc3`, and jump into `e4` or strike with `...c5`.
- **6 Curated Lines in `src/data/openings.js`:**
  1. `owens-main-bb4` — Mainline `...Bb4` & `...Ne4` (`1. e4 b6 2. d4 Bb7 3. Nc3 e6 4. Nf3 Bb4 5. Bd3 Nf6 6. Qe2 d5 7. e5 Ne4`)
  2. `owens-bd3-c5` — Counterpunching `3. Bd3` (`1. e4 b6 2. d4 Bb7 3. Bd3 e6 4. Nf3 c5 5. c3 cxd4 6. cxd4 Bb4+ 7. Nc3 Nf6`)
  3. `owens-scholar-stop` — Refuting Scholar's Mate (`1. e4 b6 2. Bc4 Bb7 3. Qf3 e6 4. Nc3 Nc6 5. Nge2 Ne5 6. Qg3 Nxc4`)
  4. `owens-qe2-solid` — Flexible Shell vs `4. Qe2` (`1. e4 b6 2. d4 Bb7 3. Bd3 Nf6 4. Qe2 e6 5. Nf3 c5 6. c3 Be7 7. O-O Nc6`)
  5. `owens-vs-f4` — Countering Greedy `4. f4` (`1. e4 b6 2. d4 Bb7 3. Bd3 e6 4. f4 Nf6 5. Nd2 c5 6. c3 cxd4 7. cxd4 Nc6 8. Ngf3 Nb4`)
  6. `owens-french-shell` — Trading Knights (`1. e4 b6 2. d4 Bb7 3. Nd2 e6 4. Ngf3 c5 5. Bd3 cxd4 6. Nxd4 Nc6 7. Nxc6 Bxc6`)
