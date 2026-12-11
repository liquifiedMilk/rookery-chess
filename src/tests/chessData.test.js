import { describe, it, expect } from 'vitest';
import { Chess } from 'chess.js';
import { OPENINGS, buildOpeningTree } from '../data/openings';
import { PUZZLES } from '../data/puzzles';
import { ENDGAME_SPRINTS } from '../data/endgames';
import { LESSONS, BLUNDER_CLINIC } from '../data/lessons';

const VALID_SQUARE_RE = /^[a-h][1-8]$/;

describe('Openings repertoire data integrity', () => {
  it('contains all 4 required openings with 6 lines each', () => {
    expect(OPENINGS.map((o) => o.id)).toEqual(['bird', 'nimzo-larsen', 'alekhine', 'owens']);
    for (const op of OPENINGS) {
      expect(op.lines.length).toBe(6);
      const tree = buildOpeningTree(op.id);
      expect(tree).toBeTruthy();
      expect(tree.children.length).toBeGreaterThan(0);
    }
  });

  it('plays every single move of all 24 opening lines legally via chess.js', () => {
    for (const op of OPENINGS) {
      for (const line of op.lines) {
        const game = new Chess();
        expect(line.moves.length).toBeGreaterThanOrEqual(10);
        for (const step of line.moves) {
          const move = game.move(step.san);
          expect(move, `Illegal move ${step.san} in ${op.id}/${line.id}`).toBeTruthy();
          expect(step.comment.length).toBeGreaterThan(8);
          if (step.arrows) {
            for (const arr of step.arrows) {
              expect(VALID_SQUARE_RE.test(arr.from)).toBe(true);
              expect(VALID_SQUARE_RE.test(arr.to)).toBe(true);
            }
          }
        }
      }
    }
  });
});

describe('Blitz tactics puzzles integrity', () => {
  it('has 36 valid puzzles with legal FENs and legal solution sequences', () => {
    expect(PUZZLES.length).toBe(36);
    for (const p of PUZZLES) {
      const game = new Chess(p.fen);
      expect(game.isGameOver(), `Puzzle ${p.id} starts in game over`).toBe(false);
      expect(p.solution.length).toBeGreaterThanOrEqual(1);

      for (let i = 0; i < p.solution.length; i++) {
        const move = game.move(p.solution[i]);
        expect(move, `Puzzle ${p.id} illegal solution move ${p.solution[i]}`).toBeTruthy();
        if (i < p.solution.length - 1) {
          const forcedReply = p.replies?.[i];
          if (forcedReply) {
            const replyMove = game.move(forcedReply);
            expect(replyMove, `Puzzle ${p.id} illegal reply ${forcedReply}`).toBeTruthy();
          } else {
            const legalReplies = game.moves();
            expect(legalReplies.length, `Puzzle ${p.id} has no reply before next solution move`).toBeGreaterThan(0);
            game.move(legalReplies[0]);
          }
        }
      }

      if (p.goalType === 'mate') {
        expect(game.isCheckmate(), `Mate puzzle ${p.id} did not end in checkmate`).toBe(true);
      }
    }
  });
});

describe('Endgame sprints integrity', () => {
  it('has 12 valid non-trivial endgame sprints under strict time controls', () => {
    expect(ENDGAME_SPRINTS.length).toBe(12);
    const requiredIds = [
      'end-kr-1s',
      'end-promo-1s',
      'end-two-bishops',
      'end-down-mat-passer',
      'end-up-pawn-conversion',
      'end-two-minors-vs-rook',
      'end-queen-vs-queen',
    ];
    const actualIds = ENDGAME_SPRINTS.map((e) => e.id);
    for (const req of requiredIds) {
      expect(actualIds).toContain(req);
    }

    for (const e of ENDGAME_SPRINTS) {
      const game = new Chess(e.fen);
      expect(game.isGameOver(), `Endgame ${e.id} already game over`).toBe(false);
      expect(game.turn()).toBe(e.playerColor);
      expect(e.timeSeconds).toBeGreaterThanOrEqual(1);
      const mateInOne = game.moves().some((m) => m.includes('#'));
      expect(mateInOne, `Endgame ${e.id} should not be a trivial mate in 1`).toBe(false);
    }
  });
});

describe('Lessons and Blunder Clinic integrity', () => {
  it('validates all 8 interactive lessons and 10 blunder clinic traps', () => {
    expect(LESSONS.length).toBe(8);
    for (const lesson of LESSONS) {
      expect(lesson.steps.length).toBeGreaterThanOrEqual(2);
      for (const step of lesson.steps) {
        const g = new Chess(step.fen);
        expect(g.isGameOver()).toBe(false);
        for (const san of step.validMoves) {
          const clone = new Chess(step.fen);
          const res = clone.move(san);
          expect(res, `Lesson ${lesson.id} illegal move ${san}`).toBeTruthy();
        }
      }
    }

    expect(BLUNDER_CLINIC.length).toBe(10);
    for (const item of BLUNDER_CLINIC) {
      const g1 = new Chess(item.fen);
      expect(g1.move(item.blunderMove), `Clinic ${item.id} illegal blunderMove ${item.blunderMove}`).toBeTruthy();
      const g2 = new Chess(item.fen);
      expect(g2.move(item.bestMove), `Clinic ${item.id} illegal bestMove ${item.bestMove}`).toBeTruthy();
      expect(item.blunderMove).not.toBe(item.bestMove);
    }
  });
});
