// Multi-premove geometric board projection and pseudo-legal target computation.
// Supports chaining up to MAX_PREMOVES future moves sequentially so players can
// pre-execute forcing mates, recaptures, and pawn promotions at 0.00s clock cost.

export const MAX_PREMOVES = 10;

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

function toSq(f, r) {
  return `${FILES[f]}${r + 1}`;
}

function parseSq(sq) {
  if (!sq || sq.length < 2) return null;
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]) - 1;
  if (f < 0 || f > 7 || r < 0 || r > 7 || Number.isNaN(r)) return null;
  return { f, r };
}

export function buildProjectedPieceMap(fen, premoveQueue = []) {
  const pieceMap = {};
  const parts = String(fen || '').trim().split(/\s+/);
  const placement = parts[0] || '8/8/8/8/8/8/8/8';
  const castStr = parts[2] || '-';
  const castling = {
    wK: castStr.includes('K'),
    wQ: castStr.includes('Q'),
    bK: castStr.includes('k'),
    bQ: castStr.includes('q'),
  };

  const ranks = placement.split('/');
  for (let row = 0; row < 8 && row < ranks.length; row++) {
    let col = 0;
    const rankStr = ranks[row];
    for (let i = 0; i < rankStr.length; i++) {
      const ch = rankStr[i];
      if (ch >= '1' && ch <= '8') {
        col += Number(ch);
      } else if (col < 8) {
        const color = ch >= 'A' && ch <= 'Z' ? 'w' : 'b';
        const type = ch.toUpperCase();
        const sq = `${FILES[col]}${8 - row}`;
        pieceMap[sq] = `${color}${type}`;
        col += 1;
      }
    }
  }

  for (const pm of premoveQueue) {
    if (!pm || !pm.from || !pm.to) continue;
    const moved = pieceMap[pm.from];
    if (!moved) continue;

    // Handle castling rook shift in projected board
    if (moved === 'wK' && pm.from === 'e1') {
      if (pm.to === 'g1' && pieceMap.h1 === 'wR') {
        pieceMap.f1 = 'wR';
        delete pieceMap.h1;
      } else if (pm.to === 'c1' && pieceMap.a1 === 'wR') {
        pieceMap.d1 = 'wR';
        delete pieceMap.a1;
      }
      castling.wK = false;
      castling.wQ = false;
    } else if (moved === 'bK' && pm.from === 'e8') {
      if (pm.to === 'g8' && pieceMap.h8 === 'bR') {
        pieceMap.f8 = 'bR';
        delete pieceMap.h8;
      } else if (pm.to === 'c8' && pieceMap.a8 === 'bR') {
        pieceMap.d8 = 'bR';
        delete pieceMap.a8;
      }
      castling.bK = false;
      castling.bQ = false;
    }

    if (pm.from === 'h1' || pm.to === 'h1') castling.wK = false;
    if (pm.from === 'a1' || pm.to === 'a1') castling.wQ = false;
    if (pm.from === 'h8' || pm.to === 'h8') castling.bK = false;
    if (pm.from === 'a8' || pm.to === 'a8') castling.bQ = false;

    delete pieceMap[pm.from];
    if (moved === 'wP' && pm.to[1] === '8') {
      pieceMap[pm.to] = `w${(pm.promotion || 'q').toUpperCase()}`;
    } else if (moved === 'bP' && pm.to[1] === '1') {
      pieceMap[pm.to] = `b${(pm.promotion || 'q').toUpperCase()}`;
    } else {
      pieceMap[pm.to] = moved;
    }
  }

  return { pieceMap, castling };
}

export function getPremoveTargets(fen, premoveQueue, fromSq, playerColor) {
  const targets = new Map();
  const origin = parseSq(fromSq);
  if (!origin) return targets;

  const { pieceMap, castling } = buildProjectedPieceMap(fen, premoveQueue);
  const piece = pieceMap[fromSq];
  if (!piece || piece[0] !== playerColor) return targets;

  const type = piece[1];
  const oppColor = playerColor === 'w' ? 'b' : 'w';

  const addTarget = (f, r, forceCapture = false, isPromo = false) => {
    if (f < 0 || f > 7 || r < 0 || r > 7) return;
    const sq = toSq(f, r);
    if (sq === fromSq) return;
    const occ = pieceMap[sq];
    const isCapture = forceCapture || Boolean(occ && occ[0] === oppColor);
    targets.set(sq, { isCapture, isPromotion: isPromo });
  };

  if (type === 'P') {
    const dir = playerColor === 'w' ? 1 : -1;
    const startRank = playerColor === 'w' ? 1 : 6;
    const promoRank = playerColor === 'w' ? 7 : 0;
    const nextR = origin.r + dir;
    if (nextR >= 0 && nextR <= 7) {
      const isPromo = nextR === promoRank;
      addTarget(origin.f, nextR, false, isPromo);
      addTarget(origin.f - 1, nextR, true, isPromo);
      addTarget(origin.f + 1, nextR, true, isPromo);
    }
    if (origin.r === startRank) {
      const twoR = origin.r + dir * 2;
      addTarget(origin.f, twoR, false, false);
    }
    return targets;
  }

  if (type === 'N') {
    const jumps = [
      [-2, -1], [-2, 1], [-1, -2], [-1, 2],
      [1, -2], [1, 2], [2, -1], [2, 1],
    ];
    for (const [df, dr] of jumps) {
      addTarget(origin.f + df, origin.r + dr);
    }
    return targets;
  }

  if (type === 'B' || type === 'R' || type === 'Q') {
    const dirs = [];
    if (type === 'B' || type === 'Q') {
      dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
    }
    if (type === 'R' || type === 'Q') {
      dirs.push([-1, 0], [1, 0], [0, -1], [0, 1]);
    }
    // Full geometric rays regardless of blockers (enemy or friendly pieces might move)
    for (const [df, dr] of dirs) {
      let f = origin.f + df;
      let r = origin.r + dr;
      while (f >= 0 && f <= 7 && r >= 0 && r <= 7) {
        addTarget(f, r);
        f += df;
        r += dr;
      }
    }
    return targets;
  }

  if (type === 'K') {
    for (let df = -1; df <= 1; df++) {
      for (let dr = -1; dr <= 1; dr++) {
        if (df === 0 && dr === 0) continue;
        addTarget(origin.f + df, origin.r + dr);
      }
    }
    if (playerColor === 'w' && fromSq === 'e1') {
      if (castling.wK) addTarget(6, 0);
      if (castling.wQ) addTarget(2, 0);
    } else if (playerColor === 'b' && fromSq === 'e8') {
      if (castling.bK) addTarget(6, 7);
      if (castling.bQ) addTarget(2, 7);
    }
    return targets;
  }

  return targets;
}
