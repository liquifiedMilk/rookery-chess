import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';
import { BOT_TIERS, getBotMove } from '../engine/chessBot';
import { evaluatePosition, findImmediateThreats, reviewGame } from '../engine/analyzer';

describe('Tunable Blitz Chess Engine', () => {
  it('returns legal moves across all 4 Elo tiers in opening, middlegame, and endgame', () => {
    const fens = [
      'rnbqkbnr/pppppppp/8/8/5P2/8/PPPPP1PP/RNBQKBNR b KQkq - 0 1', // After 1. f4
      'r2q1rk1/ppp2ppp/2np1n2/4p1B1/1b2P3/2NP4/PPP2PPP/R2QKB1R w KQ - 0 8',
      '4k3/8/8/8/8/8/R6R/4K3 w - - 0 1',
    ];

    for (const tier of BOT_TIERS) {
      for (const fen of fens) {
        const start = Date.now();
        const res = getBotMove(fen, tier.id);
        const elapsed = Date.now() - start;
        expect(res).toBeTruthy();
        expect(elapsed).toBeLessThan(600);

        const game = new Chess(fen);
        const played = game.move(res.san);
        expect(played, `Tier ${tier.id} returned illegal move ${res.san}`).toBeTruthy();
      }
    }
  });

  it('finds mate in 1 reliably on Kestrel and Peregrine tiers', () => {
    const mateFen = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 30';
    for (const tierId of ['kestrel', 'peregrine']) {
      const res = getBotMove(mateFen, tierId, { allowBook: false });
      expect(res.san).toBe('Rd8#');
    }
  });

  it('captures hanging piece with the King instead of sorting King captures last and plays fast endgameMode moves', () => {
    const kingCapFen = '1r3k2/4Nppp/8/8/2B5/5P2/4K1PP/8 b - - 0 1';
    const res = getBotMove(kingCapFen, 'peregrine', { allowBook: false, endgameMode: true });
    expect(res).toBeTruthy();
    expect(res.san).toBe('Kxe7');

    const endgameFens = [
      '8/3k4/8/3K4/8/8/R7/8 w - - 0 1',
      '8/8/4k3/8/8/2BB4/8/4K3 w - - 0 1',
      '5k2/5pp1/1PP5/2K5/8/8/7r/8 w - - 0 1',
    ];
    for (const fen of endgameFens) {
      const start = Date.now();
      const move = getBotMove(fen, 'peregrine', { allowBook: false, endgameMode: true });
      const elapsed = Date.now() - start;
      expect(move).toBeTruthy();
      expect(elapsed).toBeLessThan(300);
      expect(new Chess(fen).move(move.san)).toBeTruthy();
    }
  });
});

describe('Blitz Position Analyzer', () => {
  it('evaluates material advantage and detects immediate hanging-piece threats', () => {
    // White has an extra queen
    const winningFen = '4k3/8/8/8/8/8/4Q3/4K3 w - - 0 1';
    const ev = evaluatePosition(winningFen, 2);
    expect(ev.scoreCp).toBeGreaterThan(700);
    expect(ev.topMoves.length).toBeGreaterThan(0);

    // Black threatens to capture undefended White bishop on c5 (actually White to move, Black bishop on c5 vs Nb3)
    const threatFen = 'r1bq1rk1/pp3ppp/2n5/2b5/4P3/1N6/PPP2PPP/R1BQK2R b KQ - 0 10';
    // Black to move: White Nb3 threatens Nxc5 on next turn!
    const threats = findImmediateThreats(threatFen);
    expect(Array.isArray(threats)).toBe(true);
    expect(threats.some((t) => t.to === 'c5')).toBe(true);
  });

  it('reviews a short blitz game and returns accuracy + key moments', () => {
    const history = ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'd3', 'Nxh5'];
    const report = reviewGame(undefined, history, 'w');
    expect(report.accuracy).toBeGreaterThanOrEqual(40);
    expect(report.accuracy).toBeLessThanOrEqual(99);
    expect(report.keyMoments.some((m) => m.playedSan === 'd3')).toBe(true);
  });
});
