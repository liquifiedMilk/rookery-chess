import { Chess } from 'chess.js';
import { searchBestMoves } from './chessBot';

export function evaluatePosition(fen, depth = 2) {
  try {
    const game = new Chess(fen);
    if (game.isCheckmate()) {
      const winnerSign = game.turn() === 'w' ? -1 : 1;
      return {
        scoreCp: winnerSign * 95000,
        mateIn: 0,
        label: winnerSign > 0 ? '+M' : '-M',
        topMoves: [],
      };
    }
    if (game.isDraw() || game.isStalemate()) {
      return { scoreCp: 0, mateIn: null, label: '0.0', topMoves: [] };
    }

    const ranked = searchBestMoves(fen, {
      depth,
      quiescence: true,
      maxNodes: 6500,
      timeBudgetMs: 110,
    });

    if (ranked.length === 0) {
      return { scoreCp: 0, mateIn: null, label: '0.0', topMoves: [] };
    }

    const best = ranked[0];
    const cp = best.evalCpWhite;
    let mateIn = null;
    let label;

    if (Math.abs(cp) > 80000) {
      const plies = Math.max(1, 95000 - Math.abs(cp));
      mateIn = Math.ceil(plies / 2);
      label = cp > 0 ? `+M${mateIn}` : `-M${mateIn}`;
    } else {
      const pawns = (cp / 100).toFixed(1);
      label = cp > 15 ? `+${pawns}` : cp < -15 ? `${pawns}` : '0.0';
    }

    return {
      scoreCp: cp,
      mateIn,
      label,
      topMoves: ranked.slice(0, 3).map((r) => ({
        san: r.san,
        from: r.from,
        to: r.to,
        scoreCp: r.evalCpWhite,
      })),
    };
  } catch {
    return { scoreCp: 0, mateIn: null, label: '0.0', topMoves: [] };
  }
}

const VALUE_MAP = { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 99 };

export function findImmediateThreats(fen) {
  try {
    const game = new Chess(fen);
    if (game.isGameOver()) return [];

    // Flip turn in FEN to inspect what opponent threatens if they moved right now
    const parts = fen.split(' ');
    parts[1] = parts[1] === 'w' ? 'b' : 'w';
    parts[3] = '-'; // clear ep for hypothetical null-turn inspection
    const flippedFen = parts.join(' ');

    const oppGame = new Chess(flippedFen);
    const oppMoves = oppGame.moves({ verbose: true });
    const threats = [];
    const seen = new Set();

    for (const m of oppMoves) {
      // Check if capturing an undefended piece or higher-value piece, or delivering check
      const isCapture = Boolean(m.captured);
      const isCheck = m.san.includes('+');
      if (!isCapture && !isCheck) continue;

      if (isCapture) {
        const targetVal = VALUE_MAP[m.captured] || 1;
        const attackerVal = VALUE_MAP[m.piece] || 1;
        // Check if target is defended by seeing if side-to-move can recapture on m.to
        oppGame.move(m);
        const recaptures = oppGame.moves({ verbose: true }).filter((r) => r.to === m.to);
        oppGame.undo();

        const isHanging = recaptures.length === 0;
        const isWinningTrade = targetVal > attackerVal + 0.4;
        if (isHanging || isWinningTrade) {
          const key = `${m.from}-${m.to}`;
          if (!seen.has(key)) {
            seen.add(key);
            threats.push({
              from: m.from,
              to: m.to,
              color: 'terra',
              label: isHanging ? `Hanging ${m.captured.toUpperCase()} on ${m.to}` : `${m.san} wins material`,
            });
          }
        }
      } else if (isCheck) {
        const key = `${m.from}-${m.to}`;
        if (!seen.has(key)) {
          seen.add(key);
          threats.push({
            from: m.from,
            to: m.to,
            color: 'amber',
            label: `Check threat: ${m.san}`,
          });
        }
      }
    }

    return threats.slice(0, 4);
  } catch {
    return [];
  }
}

export function reviewGame(startFen, historySans, playerColor = 'w') {
  const game = new Chess(startFen);
  const keyMoments = [];
  let userMoves = 0;
  let totalPenalty = 0;
  let blunders = 0;
  let mistakes = 0;
  let inaccuracies = 0;

  // Limit review to first 50 plies to keep client-side post-game report instant
  const pliesToAnalyze = Math.min(historySans.length, 52);

  for (let i = 0; i < pliesToAnalyze; i++) {
    const san = historySans[i];
    const sideToMove = game.turn();
    const fenBefore = game.fen();

    if (sideToMove === playerColor && i >= 2) {
      userMoves += 1;
      const ranked = searchBestMoves(fenBefore, {
        depth: 2,
        quiescence: true,
        maxNodes: 3500,
        timeBudgetMs: 65,
      });

      if (ranked.length > 0) {
        const best = ranked[0];
        const playedEntry = ranked.find((r) => r.san === san);
        let playedScore = playedEntry ? playedEntry.scoreForMover : null;

        if (playedScore === null) {
          // Evaluate played move directly if outside fast candidate slice
          try {
            game.move(san);
            const after = evaluatePosition(game.fen(), 1);
            game.undo();
            playedScore = playerColor === 'w' ? after.scoreCp : -after.scoreCp;
          } catch {
            playedScore = best.scoreForMover;
          }
        }

        const loss = Math.max(0, best.scoreForMover - playedScore);
        totalPenalty += Math.min(400, loss);

        let label = 'Good';
        if (loss >= 260) {
          label = 'Blunder';
          blunders += 1;
        } else if (loss >= 130) {
          label = 'Mistake';
          mistakes += 1;
        } else if (loss >= 65) {
          label = 'Inaccuracy';
          inaccuracies += 1;
        } else if (san === best.san) {
          label = 'Best';
        }

        if (loss >= 75 && best.san !== san) {
          keyMoments.push({
            ply: i + 1,
            moveNumber: Math.floor(i / 2) + 1,
            fenBefore,
            playedSan: san,
            bestSan: best.san,
            bestFrom: best.from,
            bestTo: best.to,
            evalSwingCp: Math.round(loss),
            label,
          });
        }
      }
    }

    try {
      game.move(san);
    } catch {
      break;
    }
  }

  keyMoments.sort((a, b) => b.evalSwingCp - a.evalSwingCp);

  const avgLoss = userMoves > 0 ? totalPenalty / userMoves : 0;
  const accuracy = Math.max(42, Math.min(99, Math.round(100 - avgLoss * 0.28)));

  return {
    accuracy,
    blunders,
    mistakes,
    inaccuracies,
    userMovesAnalyzed: userMoves,
    keyMoments: keyMoments.slice(0, 5),
  };
}
