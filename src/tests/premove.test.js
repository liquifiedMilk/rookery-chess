import { describe, it, expect } from 'vitest';
import { buildProjectedPieceMap, getPremoveTargets } from '../utils/premove';

describe('Multi-premove projection & pseudo-legal targets', () => {
  it('projects multi-move chains, auto-promotions, and castling rook shifts', () => {
    // Chain 1: White castles kingside and pushes f-pawn
    const startWithCastle = 'r3k2r/8/8/8/8/8/5P2/R3K2R w KQkq - 0 1';
    const proj1 = buildProjectedPieceMap(startWithCastle, [
      { from: 'e1', to: 'g1' },
      { from: 'f2', to: 'f4' },
    ]);
    expect(proj1.pieceMap.g1).toBe('wK');
    expect(proj1.pieceMap.f1).toBe('wR');
    expect(proj1.pieceMap.e1).toBeUndefined();
    expect(proj1.pieceMap.h1).toBeUndefined();
    expect(proj1.pieceMap.f4).toBe('wP');
    expect(proj1.castling.wK).toBe(false);
    expect(proj1.castling.wQ).toBe(false);

    // Chain 2: Black castles queenside and promotes a pawn
    const blackPromoFen = 'r3k2r/8/8/8/8/8/p7/4K3 b kq - 0 1';
    const proj2 = buildProjectedPieceMap(blackPromoFen, [
      { from: 'e8', to: 'c8' },
      { from: 'a2', to: 'a1' },
    ]);
    expect(proj2.pieceMap.c8).toBe('bK');
    expect(proj2.pieceMap.d8).toBe('bR');
    expect(proj2.pieceMap.a8).toBeUndefined();
    expect(proj2.pieceMap.a1).toBe('bQ');

    // Chain 3: White pawn promotes to Queen cleanly
    const whitePromoFen = '5k2/5P2/4K3/8/8/8/8/8 b - - 0 1';
    const proj3 = buildProjectedPieceMap(whitePromoFen, [{ from: 'f7', to: 'f8' }]);
    expect(proj3.pieceMap.f8).toBe('wQ');
  });

  it('computes pawn forward/diagonal recaptures, knight jumps, sliding rays past blockers, castling, and multi-step chains', () => {
    const fen = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 1 2';

    // Pawn on e4: forward 1 (e5), diagonal recaptures (d5, f5)
    const pawnTargets = getPremoveTargets(fen, [], 'e4', 'w');
    expect(pawnTargets.has('e5')).toBe(true);
    expect(pawnTargets.has('d5')).toBe(true);
    expect(pawnTargets.get('d5').isCapture).toBe(true);
    expect(pawnTargets.has('f5')).toBe(true);
    expect(pawnTargets.get('f5').isCapture).toBe(true);

    // Starting pawn on d2 can premove d3, d4, c3, e3
    const startPawnTargets = getPremoveTargets(fen, [], 'd2', 'w');
    expect(startPawnTargets.has('d3')).toBe(true);
    expect(startPawnTargets.has('d4')).toBe(true);
    expect(startPawnTargets.has('c3')).toBe(true);
    expect(startPawnTargets.has('e3')).toBe(true);

    // Knight on f3 reaches all 8 L-jumps including occupied d2/h2/g5
    const knightTargets = getPremoveTargets(fen, [], 'f3', 'w');
    for (const sq of ['e5', 'g5', 'd4', 'h4', 'd2', 'h2', 'e1', 'g1']) {
      expect(knightTargets.has(sq)).toBe(true);
    }

    // Rook on h1 reaches rays past friendly pieces h2..h8 and g1..a1
    const rookTargets = getPremoveTargets(fen, [], 'h1', 'w');
    expect(rookTargets.has('h8')).toBe(true);
    expect(rookTargets.get('h8').isCapture).toBe(true);
    expect(rookTargets.has('a1')).toBe(true);

    // King on e1 includes g1 (castling right K present) and not c1 (castling right Q, wait FEN has KQ, a1 rook still exists!)
    const kingTargets = getPremoveTargets(fen, [], 'e1', 'w');
    expect(kingTargets.has('g1')).toBe(true);
    expect(kingTargets.has('c1')).toBe(true);

    // Chaining premove #2 from premove #1 destination square (Nf3->g5, then Ng5->f7 or e6)
    const afterPremove1 = [{ from: 'f3', to: 'g5' }];
    const chainFromOldSq = getPremoveTargets(fen, afterPremove1, 'f3', 'w');
    expect(chainFromOldSq.size).toBe(0);
    const chainFromNewSq = getPremoveTargets(fen, afterPremove1, 'g5', 'w');
    expect(chainFromNewSq.has('f7')).toBe(true);
    expect(chainFromNewSq.get('f7').isCapture).toBe(true);
    expect(chainFromNewSq.has('h7')).toBe(true);
  });
});
