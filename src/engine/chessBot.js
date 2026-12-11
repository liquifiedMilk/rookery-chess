import { Chess } from 'chess.js';

export const BOT_TIERS = [
  {
    id: 'sparrow',
    name: 'Sparrow',
    elo: 800,
    depth: 1,
    quiescence: false,
    noiseCp: 165,
    blunderRate: 0.18,
    bookRate: 0.45,
    description: 'Develops pieces naturally, sometimes drops loose pawns or misses 1-move tactics.',
  },
  {
    id: 'starling',
    name: 'Starling',
    elo: 950,
    depth: 2,
    quiescence: false,
    noiseCp: 80,
    blunderRate: 0.08,
    bookRate: 0.65,
    description: 'Captures hanging pieces reliably and plays lively opening traps.',
  },
  {
    id: 'kestrel',
    name: 'Kestrel',
    elo: 1100,
    depth: 2,
    quiescence: true,
    noiseCp: 26,
    blunderRate: 0.02,
    bookRate: 0.85,
    description: 'Respects pins and forks, plays active blitz lines, punishes obvious blunders.',
  },
  {
    id: 'peregrine',
    name: 'Peregrine',
    elo: 1250,
    depth: 3,
    quiescence: true,
    noiseCp: 6,
    blunderRate: 0,
    bookRate: 0.95,
    description: 'Sharp 1200+ sparring partner: spots 2-move combinations and defends cleanly.',
  },
];

const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 335,
  r: 500,
  q: 900,
  k: 20000,
};

const MVV_ATTACKER = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 2,
};

const PASSED_BONUS = [0, 18, 36, 72, 135, 240, 320];

// Piece-square tables from White's perspective (row 0 = rank 8, row 7 = rank 1)
const PAWN_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 55, 55, 50, 50, 50],
  [12, 14, 22, 32, 32, 22, 14, 12],
  [5, 8, 16, 26, 26, 16, 8, 5],
  [2, 4, 12, 22, 22, 12, 4, 2],
  [6, 6, 8, 4, 4, 12, 8, 4],
  [8, 12, 8, -14, -14, 14, 14, 8],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const KNIGHT_PST = [
  [-45, -35, -25, -25, -25, -25, -35, -45],
  [-35, -15, 0, 5, 5, 0, -15, -35],
  [-25, 4, 14, 18, 18, 14, 4, -25],
  [-25, 6, 18, 24, 24, 18, 6, -25],
  [-25, 4, 18, 24, 24, 18, 4, -25],
  [-25, 8, 14, 16, 16, 14, 8, -25],
  [-35, -15, 0, 6, 6, 0, -15, -35],
  [-45, -30, -25, -25, -25, -25, -30, -45],
];

const BISHOP_PST = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 8, 0, 4, 4, 0, 8, -10],
  [-10, 10, 12, 12, 12, 12, 10, -10],
  [-10, 4, 12, 16, 16, 12, 4, -10],
  [-10, 6, 14, 16, 16, 14, 6, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 16, 4, 2, 2, 4, 16, -10],
  [-20, -10, -12, -10, -10, -12, -10, -20],
];

const ROOK_PST = [
  [0, 0, 2, 6, 6, 2, 0, 0],
  [8, 14, 14, 14, 14, 14, 14, 8],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [-4, 0, 0, 0, 0, 0, 0, -4],
  [0, 2, 6, 10, 10, 6, 2, 0],
];

const QUEEN_PST = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 6, 6, 6, 6, 0, -10],
  [-5, 0, 6, 8, 8, 6, 0, -5],
  [0, 0, 6, 8, 8, 6, 0, -5],
  [-10, 4, 6, 6, 6, 6, 0, -10],
  [-10, 0, 4, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const KING_MID_PST = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [18, 20, 0, 0, 0, 0, 20, 18],
  [20, 32, 12, 0, 0, 12, 32, 20],
];

const KING_END_PST = [
  [-40, -25, -15, -10, -10, -15, -25, -40],
  [-25, -10, 5, 10, 10, 5, -10, -25],
  [-15, 5, 18, 24, 24, 18, 5, -15],
  [-10, 10, 24, 32, 32, 24, 10, -10],
  [-10, 10, 24, 32, 32, 24, 10, -10],
  [-15, 5, 18, 24, 24, 18, 5, -15],
  [-25, -10, 5, 10, 10, 5, -10, -25],
  [-40, -25, -15, -10, -10, -15, -25, -40],
];

const PST = { p: PAWN_PST, n: KNIGHT_PST, b: BISHOP_PST, r: ROOK_PST, q: QUEEN_PST };

// Practical 800-1200 opening book keyed by placement + turn FEN slice (first 2 fields)
const OPENING_BOOK = {
  // Start position
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w': ['f4', 'b3', 'e4', 'd4'],
  // After 1. f4 (Bird's Opening)
  'rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR b': ['d5', 'Nf6', 'c5', 'e5', 'g6'],
  'rnbqkbnr/ppp1pppp/8/3p4/5P2/8/PPPPP1PP/RNBQKBNR w': ['Nf3', 'e3', 'b3'],
  'rnbqkbnr/ppp1pppp/8/3p4/5P2/5N2/PPPPP1PP/RNBQKB1R b': ['Nf6', 'c5', 'Bg4', 'g6'],
  'rnbqkb1r/ppp1pppp/5n2/3p4/5P2/5N2/PPPPP1PP/RNBQKB1R w': ['e3', 'b3', 'g3'],
  'rnbqkbnr/pppp1ppp/8/4p3/5P2/8/PPPPP1PP/RNBQKBNR w': ['fxe5', 'e4'],
  // After 1. b3 (Nimzo-Larsen Attack)
  'rnbqkbnr/pppppppp/8/8/8/1P6/P1PPPPPP/RNBQKBNR b': ['e5', 'd5', 'Nf6', 'c5'],
  'rnbqkbnr/pppp1ppp/8/4p3/8/1P6/P1PPPPPP/RNBQKBNR w': ['Bb2', 'e3'],
  'rnbqkbnr/pppp1ppp/8/4p3/8/1P6/PBPPPPPP/RN1QKBNR b': ['Nc6', 'd6', 'f6'],
  'rnbqkbnr/ppp1pppp/8/3p4/8/1P6/P1PPPPPP/RNBQKBNR w': ['Bb2', 'Nf3', 'e3'],
  // After 1. e4 (inviting Alekhine or Owen's)
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b': ['Nf6', 'b6', 'e5', 'c5'],
  // After 1. e4 Nf6 (Alekhine's Defense)
  'rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w': ['e5', 'Nc3', 'd3'],
  'rnbqkb1r/pppppppp/5n2/4P3/8/8/PPPP1PPP/RNBQKBNR b': ['Nd5'],
  'rnbqkb1r/pppppppp/8/3nP3/8/8/PPPP1PPP/RNBQKBNR w': ['d4', 'c4', 'Nc3'],
  'rnbqkb1r/pppppppp/8/3nP3/3P4/8/PPP2PPP/RNBQKBNR b': ['d6'],
  'rnbqkb1r/ppp1pppp/3p4/3nP3/3P4/8/PPP2PPP/RNBQKBNR w': ['Nf3', 'c4', 'exd6'],
  // After 1. e4 b6 (Owen's Defense)
  'rnbqkbnr/p1pppppp/1p6/8/4P3/8/PPPP1PPP/RNBQKBNR w': ['d4', 'Nc3', 'Nf3'],
  'rnbqkbnr/p1pppppp/1p6/8/3PP3/8/PPP2PPP/RNBQKBNR b': ['Bb7'],
  'rn1qkbnr/pbpppppp/1p6/8/3PP3/8/PPP2PPP/RNBQKBNR w': ['Bd3', 'Nc3', 'Nd2'],
  'rn1qkbnr/pbpppppp/1p6/8/3PP3/3B4/PPP2PPP/RNBQK1NR b': ['e6', 'Nf6', 'c5'],
};

function getBookKey(fen) {
  const parts = fen.split(' ');
  return `${parts[0]} ${parts[1]}`;
}

export function evaluateStatic(game) {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -95000 : 95000;
  }
  if (game.isDraw() || game.isStalemate()) {
    return 0;
  }

  const board = game.board();
  let whiteMat = 0;
  let blackMat = 0;
  let wBishops = 0;
  let bBishops = 0;
  let score = 0;
  let wKingPos = null;
  let bKingPos = null;
  const wPawns = [];
  const bPawns = [];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      if (sq.type === 'k') {
        if (sq.color === 'w') wKingPos = [r, c];
        else bKingPos = [r, c];
        continue;
      }
      if (sq.type === 'b') {
        if (sq.color === 'w') wBishops += 1;
        else bBishops += 1;
      } else if (sq.type === 'p') {
        if (sq.color === 'w') wPawns.push({ r, c });
        else bPawns.push({ r, c });
      }
      const val = PIECE_VALUES[sq.type];
      if (sq.color === 'w') whiteMat += val;
      else blackMat += val;
    }
  }

  const totalNonKingMat = whiteMat + blackMat;
  const isEndgame = totalNonKingMat <= 2600;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      const isWhite = sq.color === 'w';
      const tableRow = isWhite ? r : 7 - r;
      const val = sq.type === 'k' ? 0 : PIECE_VALUES[sq.type];
      const pstBonus =
        sq.type === 'k'
          ? isEndgame
            ? KING_END_PST[tableRow][c]
            : KING_MID_PST[tableRow][c]
          : PST[sq.type][tableRow][c];

      if (isWhite) score += val + pstBonus;
      else score -= val + pstBonus;
    }
  }

  // Bishop pair bonus
  if (wBishops >= 2) score += 40;
  if (bBishops >= 2) score -= 40;

  // Passed pawns (vital for sub-endgames & conversion drills)
  const wPassers = [];
  for (let i = 0; i < wPawns.length; i++) {
    const wp = wPawns[i];
    let blocked = false;
    for (let j = 0; j < bPawns.length; j++) {
      const bp = bPawns[j];
      if (bp.r < wp.r && Math.abs(bp.c - wp.c) <= 1) {
        blocked = true;
        break;
      }
    }
    if (!blocked) {
      wPassers.push(wp);
      const adv = 7 - wp.r;
      const base = PASSED_BONUS[adv] || 0;
      score += Math.round(base * (isEndgame ? 1.4 : 1));
    }
  }
  if (wPassers.length >= 2) {
    for (let i = 0; i < wPassers.length; i++) {
      if (7 - wPassers[i].r < 4) continue;
      for (let j = i + 1; j < wPassers.length; j++) {
        if (7 - wPassers[j].r >= 4 && Math.abs(wPassers[i].c - wPassers[j].c) === 1) {
          score += 55;
        }
      }
    }
  }

  const bPassers = [];
  for (let i = 0; i < bPawns.length; i++) {
    const bp = bPawns[i];
    let blocked = false;
    for (let j = 0; j < wPawns.length; j++) {
      const wp = wPawns[j];
      if (wp.r > bp.r && Math.abs(wp.c - bp.c) <= 1) {
        blocked = true;
        break;
      }
    }
    if (!blocked) {
      bPassers.push(bp);
      const adv = bp.r;
      const base = PASSED_BONUS[adv] || 0;
      score -= Math.round(base * (isEndgame ? 1.4 : 1));
    }
  }
  if (bPassers.length >= 2) {
    for (let i = 0; i < bPassers.length; i++) {
      if (bPassers[i].r < 4) continue;
      for (let j = i + 1; j < bPassers.length; j++) {
        if (bPassers[j].r >= 4 && Math.abs(bPassers[i].c - bPassers[j].c) === 1) {
          score -= 55;
        }
      }
    }
  }

  // Endgame king mop-up bonus: drive lone enemy king toward corners & close king distance
  if (isEndgame && wKingPos && bKingPos && Math.abs(whiteMat - blackMat) >= 200) {
    const distBetweenKings = Math.abs(wKingPos[0] - bKingPos[0]) + Math.abs(wKingPos[1] - bKingPos[1]);
    if (whiteMat > blackMat) {
      const bCenterDist = Math.abs(3.5 - bKingPos[0]) + Math.abs(3.5 - bKingPos[1]);
      score += Math.round(bCenterDist * 14 + (14 - distBetweenKings) * 7);
    } else {
      const wCenterDist = Math.abs(3.5 - wKingPos[0]) + Math.abs(3.5 - wKingPos[1]);
      score -= Math.round(wCenterDist * 14 + (14 - distBetweenKings) * 7);
    }
  }

  // Small tempo bonus
  score += game.turn() === 'w' ? 10 : -10;
  return score;
}

function scoreMoveForOrdering(m) {
  let s = 0;
  if (m.san && m.san.includes('#')) {
    s += 50000;
  }
  if (m.captured) {
    s += 1000 + PIECE_VALUES[m.captured] * 10 - (MVV_ATTACKER[m.piece] || 1) * 100;
  }
  if (m.promotion) {
    s += 850 + PIECE_VALUES[m.promotion];
  }
  if (m.san && m.san.includes('+')) {
    s += 300;
  }
  if (m.flags && (m.flags.includes('k') || m.flags.includes('q'))) {
    s += 140;
  }
  return s;
}

function orderMoves(moves) {
  if (moves.length <= 1) return moves;
  return moves.sort((a, b) => scoreMoveForOrdering(b) - scoreMoveForOrdering(a));
}

function quiescence(game, alpha, beta, colorSign, qDepth, state) {
  state.nodes += 1;
  if (
    state.nodes > state.maxNodes ||
    ((state.nodes & 31) === 0 && Date.now() - state.startTime > state.timeBudgetMs)
  ) {
    return colorSign * evaluateStatic(game);
  }

  if (game.isCheckmate()) return -95000 + state.ply;
  if (game.isDraw() || game.isStalemate()) return 0;

  const standPat = colorSign * evaluateStatic(game);
  if (standPat >= beta) return beta;
  if (alpha < standPat) alpha = standPat;
  if (qDepth <= 0) return alpha;

  const captures = orderMoves(
    game.moves({ verbose: true }).filter((m) => m.captured || m.promotion)
  );

  for (const m of captures) {
    game.move(m);
    state.ply += 1;
    const score = -quiescence(game, -beta, -alpha, -colorSign, qDepth - 1, state);
    state.ply -= 1;
    game.undo();
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
    if (Date.now() - state.startTime > state.timeBudgetMs) {
      state.aborted = true;
      break;
    }
  }
  return alpha;
}

function negamax(game, depth, alpha, beta, colorSign, useQuiescence, state) {
  state.nodes += 1;
  if (game.isCheckmate()) {
    return -95000 + state.ply;
  }
  if (game.isDraw() || game.isStalemate()) {
    return 0;
  }
  if ((state.nodes & 31) === 0 && Date.now() - state.startTime > state.timeBudgetMs) {
    state.aborted = true;
    return colorSign * evaluateStatic(game);
  }
  if (depth <= 0 || state.nodes > state.maxNodes) {
    return useQuiescence
      ? quiescence(game, alpha, beta, colorSign, 2, state)
      : colorSign * evaluateStatic(game);
  }

  const moves = orderMoves(game.moves({ verbose: true }));
  let best = -Infinity;

  for (const m of moves) {
    game.move(m);
    state.ply += 1;
    const score = -negamax(game, depth - 1, -beta, -alpha, -colorSign, useQuiescence, state);
    state.ply -= 1;
    game.undo();

    if (score > best) best = score;
    if (score > alpha) alpha = score;
    if (alpha >= beta || state.aborted) break;
  }

  return best;
}

export function searchBestMoves(fen, { depth = 2, quiescence: useQ = true, maxNodes = 9000, timeBudgetMs = 160 } = {}) {
  const game = new Chess(fen);
  const legal = orderMoves(game.moves({ verbose: true }));
  if (legal.length === 0) return [];

  const colorSign = game.turn() === 'w' ? 1 : -1;

  // Instant mate-in-1 detection across all legal moves so checkmates are never skipped
  for (const m of legal) {
    if (m.san && m.san.includes('#')) {
      return [{
        move: m,
        san: m.san,
        from: m.from,
        to: m.to,
        promotion: m.promotion,
        scoreForMover: 94999,
        evalCpWhite: colorSign * 94999,
      }];
    }
  }

  const searchStart = Date.now();
  const targetDepth = Math.max(1, depth);
  let orderedMoves = legal;
  let completedResults = null;

  for (let d = 1; d <= targetDepth; d++) {
    if (d > 1 && Date.now() - searchStart > timeBudgetMs * 0.85) {
      break;
    }

    const iterResults = [];
    let aborted = false;

    for (let idx = 0; idx < orderedMoves.length; idx++) {
      const m = orderedMoves[idx];
      const state = {
        nodes: 0,
        maxNodes,
        startTime: searchStart,
        timeBudgetMs: d === 1 ? Math.max(timeBudgetMs, 450) : timeBudgetMs,
        ply: 1,
        aborted: false,
      };
      game.move(m);
      const scoreFromMover = -negamax(game, d - 1, -100000, 100000, -colorSign, useQ, state);
      game.undo();

      if (d > 1 && (state.aborted || Date.now() - searchStart > timeBudgetMs)) {
        aborted = true;
        break;
      }

      iterResults.push({
        move: m,
        san: m.san,
        from: m.from,
        to: m.to,
        promotion: m.promotion,
        scoreForMover: scoreFromMover,
        evalCpWhite: colorSign * scoreFromMover,
      });
    }

    if (!aborted && iterResults.length === orderedMoves.length) {
      iterResults.sort((a, b) => b.scoreForMover - a.scoreForMover);
      completedResults = iterResults;
      orderedMoves = iterResults.map((r) => r.move);
      // Stop early if forced mate found at this depth
      if (completedResults[0].scoreForMover > 80000) {
        break;
      }
    } else {
      break;
    }
  }

  return completedResults || [];
}

function countBoardPieces(game) {
  let count = 0;
  const board = game.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (board[r][c]) count += 1;
    }
  }
  return count;
}

export function getBotMove(fen, tierId = 'kestrel', { allowBook = true, endgameMode = false } = {}) {
  const tier = BOT_TIERS.find((t) => t.id === tierId) || BOT_TIERS[2];
  const game = new Chess(fen);
  const legal = game.moves({ verbose: true });
  if (legal.length === 0) return null;

  // Check opening book for realistic Bird / Nimzo-Larsen / Alekhine / Owen's replies
  if (!endgameMode && allowBook && Math.random() < tier.bookRate) {
    const bookSans = OPENING_BOOK[getBookKey(fen)];
    if (bookSans && bookSans.length > 0) {
      const validBookMoves = legal.filter((m) => bookSans.includes(m.san));
      if (validBookMoves.length > 0) {
        const picked = validBookMoves[Math.floor(Math.random() * validBookMoves.length)];
        return {
          move: picked,
          san: picked.san,
          from: picked.from,
          to: picked.to,
          promotion: picked.promotion,
          evalCp: 0,
          isBook: true,
        };
      }
    }
  }

  const pieceCount = endgameMode ? countBoardPieces(game) : 32;
  const searchDepth = endgameMode ? (pieceCount <= 5 ? 4 : 3) : tier.depth;
  const ranked = searchBestMoves(fen, {
    depth: searchDepth,
    quiescence: endgameMode ? true : tier.quiescence,
    maxNodes: endgameMode ? 4500 : (tier.depth >= 3 ? 2800 : 1800),
    timeBudgetMs: endgameMode ? 115 : (tier.depth >= 3 ? 130 : 85),
  });

  if (ranked.length === 0) {
    const fallback = legal[0];
    return {
      move: fallback,
      san: fallback.san,
      from: fallback.from,
      to: fallback.to,
      promotion: fallback.promotion,
      evalCp: 0,
      isBook: false,
    };
  }

  const noiseCp = endgameMode ? 0 : tier.noiseCp;
  const blunderRate = endgameMode ? 0 : tier.blunderRate;

  // If forced mate is on the board and tier isn't Sparrow blunder (or in endgameMode), play it immediately
  if (ranked[0].scoreForMover > 80000 && (endgameMode || tier.id !== 'sparrow')) {
    const top = ranked[0];
    return {
      move: top.move,
      san: top.san,
      from: top.from,
      to: top.to,
      promotion: top.promotion,
      evalCp: top.evalCpWhite,
      isBook: false,
    };
  }

  // Occasional simulated 800-950 Elo blitz slip among top-5 candidates
  if (blunderRate > 0 && ranked.length > 2 && Math.random() < blunderRate) {
    const poolSize = Math.min(ranked.length, tier.id === 'sparrow' ? 6 : 4);
    const slipIdx = 1 + Math.floor(Math.random() * (poolSize - 1));
    const chosen = ranked[slipIdx];
    return {
      move: chosen.move,
      san: chosen.san,
      from: chosen.from,
      to: chosen.to,
      promotion: chosen.promotion,
      evalCp: chosen.evalCpWhite,
      isBook: false,
    };
  }

  // Apply tier-scaled Gaussian-like noise to simulate realistic human blitz judgment
  let chosen = ranked[0];
  if (noiseCp > 0) {
    let bestNoisy = -Infinity;
    for (const cand of ranked.slice(0, 6)) {
      const jitter = (Math.random() - 0.5) * 2 * noiseCp;
      const noisy = cand.scoreForMover + jitter;
      if (noisy > bestNoisy) {
        bestNoisy = noisy;
        chosen = cand;
      }
    }
  }

  return {
    move: chosen.move,
    san: chosen.san,
    from: chosen.from,
    to: chosen.to,
    promotion: chosen.promotion,
    evalCp: chosen.evalCpWhite,
    isBook: false,
  };
}
