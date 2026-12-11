import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  Zap,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Flame,
} from 'lucide-react';
import { PUZZLES, PUZZLE_CATEGORIES } from '../data/puzzles';
import { ChessBoard } from '../components/ChessBoard';
import { FeatherLifeIcon } from '../components/BirdBadges';
import { playSoundForMove, soundFX } from '../utils/sound';

function buildRushDeck() {
  // Sort roughly by ascending rating 800 -> 1200 with light intra-band shuffle
  const copy = [...PUZZLES].sort((a, b) => a.rating - b.rating);
  for (let i = 0; i < copy.length - 1; i += 2) {
    if (Math.random() > 0.5) {
      const tmp = copy[i];
      copy[i] = copy[i + 1];
      copy[i + 1] = tmp;
    }
  }
  return copy;
}

export function TacticsPage({ state, settings, onRecordTactic, onRecordRush }) {
  const [mode, setMode] = useState('studio'); // 'rush' | 'studio' | 'warmup'
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Deck & Puzzle state
  const [deck, setDeck] = useState(() => PUZZLES);
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [currentFen, setCurrentFen] = useState(() => PUZZLES[0].fen);
  const [solutionStep, setSolutionStep] = useState(0);
  const [lastMove, setLastMove] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [puzzleStatus, setPuzzleStatus] = useState('playing'); // 'playing' | 'solved' | 'failed'
  const [showHint, setShowHint] = useState(false);

  // Rush / Warmup timer state
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(180);
  const [lives, setLives] = useState(3);
  const [rushScore, setRushScore] = useState(0);
  const [rushAttempts, setRushAttempts] = useState(0);
  const [sessionEnded, setSessionEnded] = useState(false);

  const currentPuzzle = deck[puzzleIdx] || PUZZLES[0];

  const loadPuzzleIntoBoard = useCallback((puz) => {
    setCurrentFen(puz.fen);
    setSolutionStep(0);
    setLastMove(null);
    setFeedback(null);
    setPuzzleStatus('playing');
    setShowHint(false);
  }, []);

  // Filter Studio puzzles when category changes
  const handleSelectCategory = (catId) => {
    setCategoryFilter(catId);
    const filtered = catId === 'all' ? PUZZLES : PUZZLES.filter((p) => p.category === catId);
    setDeck(filtered);
    setPuzzleIdx(0);
    loadPuzzleIntoBoard(filtered[0]);
  };

  const startMode = useCallback(
    (nextMode) => {
      setMode(nextMode);
      setSessionEnded(false);
      setShowHint(false);
      if (nextMode === 'studio') {
        setTimerActive(false);
        const filtered =
          categoryFilter === 'all'
            ? PUZZLES
            : PUZZLES.filter((p) => p.category === categoryFilter);
        setDeck(filtered);
        setPuzzleIdx(0);
        loadPuzzleIntoBoard(filtered[0]);
      } else if (nextMode === 'rush') {
        const rushDeck = buildRushDeck();
        setDeck(rushDeck);
        setPuzzleIdx(0);
        loadPuzzleIntoBoard(rushDeck[0]);
        setTimeLeft(180);
        setLives(3);
        setRushScore(0);
        setRushAttempts(0);
        setTimerActive(true);
      } else if (nextMode === 'warmup') {
        const warmupDeck = buildRushDeck().slice(0, 5);
        setDeck(warmupDeck);
        setPuzzleIdx(0);
        loadPuzzleIntoBoard(warmupDeck[0]);
        setTimeLeft(60);
        setLives(3);
        setRushScore(0);
        setRushAttempts(0);
        setTimerActive(true);
      }
    },
    [categoryFilter, loadPuzzleIntoBoard]
  );

  // Finish Rush / Warmup helper
  const finishTimedRun = useCallback(
    (finalScore, finalAttempts) => {
      setTimerActive(false);
      setSessionEnded(true);
      if (mode === 'rush') {
        const acc = finalAttempts > 0 ? Math.round((finalScore / finalAttempts) * 100) : 0;
        onRecordRush(finalScore, acc);
      }
      soundFX.playVictory(settings.soundEnabled);
    },
    [mode, onRecordRush, settings.soundEnabled]
  );

  // Countdown tick for Rush & Warmup
  useEffect(() => {
    if (!timerActive || sessionEnded) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          finishTimedRun(rushScore, rushAttempts);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerActive, sessionEnded, finishTimedRun, rushScore, rushAttempts]);

  const advanceNextPuzzle = useCallback(
    (nextDeck = deck) => {
      const nextIdx = puzzleIdx + 1;
      if (mode === 'warmup' && nextIdx >= nextDeck.length) {
        finishTimedRun(rushScore, rushAttempts);
        return;
      }
      const wrapped = nextIdx % nextDeck.length;
      setPuzzleIdx(wrapped);
      loadPuzzleIntoBoard(nextDeck[wrapped]);
    },
    [deck, puzzleIdx, mode, finishTimedRun, rushScore, rushAttempts, loadPuzzleIntoBoard]
  );

  const playerColor = useMemo(() => {
    try {
      return new Chess(currentPuzzle.fen).turn();
    } catch {
      return 'w';
    }
  }, [currentPuzzle.fen]);

  const hintArrow = useMemo(() => {
    if (!showHint || puzzleStatus !== 'playing') return [];
    const expectedSan = currentPuzzle.solution[solutionStep];
    if (!expectedSan) return [];
    try {
      const g = new Chess(currentFen);
      const m = g.move(expectedSan);
      return m ? [{ from: m.from, to: m.to, color: 'amber' }] : [];
    } catch {
      return [];
    }
  }, [showHint, puzzleStatus, currentPuzzle, solutionStep, currentFen]);

  const handleMove = useCallback(
    ({ from, to, promotion }) => {
      if (puzzleStatus !== 'playing' || sessionEnded) return;
      const g = new Chess(currentFen);
      let played;
      try {
        played = g.move({ from, to, promotion: promotion || 'q' });
      } catch {
        return;
      }
      if (!played) return;

      const expectedSan = currentPuzzle.solution[solutionStep];
      const isExpected =
        played.san === expectedSan || (currentPuzzle.goalType === 'mate' && g.isCheckmate());

      if (isExpected) {
        playSoundForMove(played, g.inCheck(), settings.soundEnabled);
        setCurrentFen(g.fen());
        setLastMove({
          from: played.from,
          to: played.to,
          captured: Boolean(played.captured || played.flags?.includes('e')),
        });
        setFeedback({ square: to, status: 'good' });
        setShowHint(false);

        const nextStep = solutionStep + 1;
        if (nextStep >= currentPuzzle.solution.length) {
          // Puzzle solved!
          setPuzzleStatus('solved');
          onRecordTactic(currentPuzzle.id, true);
          soundFX.playCorrect(settings.soundEnabled);

          if (mode === 'rush' || mode === 'warmup') {
            const nextScore = rushScore + 1;
            const nextAtt = rushAttempts + 1;
            setRushScore(nextScore);
            setRushAttempts(nextAtt);
            setTimeout(() => {
              if (mode === 'warmup' && puzzleIdx + 1 >= deck.length) {
                finishTimedRun(nextScore, nextAtt);
              } else {
                advanceNextPuzzle();
              }
            }, 520);
          }
        } else {
          // Play forced opponent reply automatically
          setSolutionStep(nextStep);
          const replySan = currentPuzzle.replies?.[solutionStep];
          setTimeout(() => {
            const afterUser = new Chess(g.fen());
            let oppMove = null;
            if (replySan) {
              oppMove = afterUser.move(replySan);
            } else {
              const allMoves = afterUser.moves({ verbose: true });
              if (allMoves.length > 0) oppMove = afterUser.move(allMoves[0]);
            }
            if (oppMove) {
              setCurrentFen(afterUser.fen());
              setLastMove({
                from: oppMove.from,
                to: oppMove.to,
                captured: Boolean(oppMove.captured || oppMove.flags?.includes('e')),
              });
              setFeedback(null);
              playSoundForMove(oppMove, afterUser.inCheck(), settings.soundEnabled);
            }
          }, 260);
        }
      } else {
        // Wrong move!
        soundFX.playError(settings.soundEnabled);
        setFeedback({ square: to, status: 'bad' });
        onRecordTactic(currentPuzzle.id, false);

        if (mode === 'rush' || mode === 'warmup') {
          const nextLives = lives - 1;
          const nextAtt = rushAttempts + 1;
          setLives(nextLives);
          setRushAttempts(nextAtt);
          if (nextLives <= 0) {
            finishTimedRun(rushScore, nextAtt);
          } else {
            setPuzzleStatus('failed');
            setTimeout(() => advanceNextPuzzle(), 650);
          }
        } else {
          setPuzzleStatus('failed');
        }
      }
    },
    [
      puzzleStatus,
      sessionEnded,
      currentFen,
      currentPuzzle,
      solutionStep,
      settings.soundEnabled,
      onRecordTactic,
      mode,
      rushScore,
      rushAttempts,
      puzzleIdx,
      deck.length,
      finishTimedRun,
      advanceNextPuzzle,
      lives,
    ]
  );

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;

  return (
    <div className="animate-rise">
      <div className="page-header">
        <div className="page-header-copy">
          <span className="eyebrow">800–1200 Pattern Recognition</span>
          <h1>Blitz Tactics &amp; 3-Minute Rush</h1>
          <p>
            Train the tactical motifs that win 80% of 3+0 games below 1200: loose pieces, knight forks, back-rank mates, and our 4 opening traps.
          </p>
        </div>

        <div className="segmented" role="tablist" aria-label="Tactics training mode">
          <button
            type="button"
            id="tactics-mode-studio"
            className={`segmented-btn ${mode === 'studio' ? 'is-active' : ''}`}
            onClick={() => startMode('studio')}
          >
            Pattern Studio
          </button>
          <button
            type="button"
            id="tactics-mode-rush"
            className={`segmented-btn ${mode === 'rush' ? 'is-active' : ''}`}
            onClick={() => startMode('rush')}
          >
            3-Min Blitz Rush
          </button>
          <button
            type="button"
            id="tactics-mode-warmup"
            className={`segmented-btn ${mode === 'warmup' ? 'is-active' : ''}`}
            onClick={() => startMode('warmup')}
          >
            60s Warmup (5)
          </button>
        </div>
      </div>

      {/* Category Chips in Studio Mode */}
      {mode === 'studio' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
          {PUZZLE_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                id={`tactics-cat-${cat.id}`}
                className={`btn btn-sm ${active ? 'btn-primary' : ''}`}
                onClick={() => handleSelectCategory(cat.id)}
              >
                {cat.name}
                <span className="mono" style={{ opacity: 0.78, fontSize: '0.74rem' }}>
                  ({cat.badge})
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="studio-grid">
        {/* Left Column: Board */}
        <div className="board-column">
          {(mode === 'rush' || mode === 'warmup') && (
            <div className="clock-strip">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="clock-name">Score: <strong className="mono">{rushScore}</strong></span>
                  <div className="lives-row" aria-label={`${lives} lives left`}>
                    {[0, 1, 2].map((i) => (
                      <FeatherLifeIcon key={i} intact={i < lives} size={18} />
                    ))}
                  </div>
                </div>
                <div className="clock-captures">
                  {mode === 'rush' ? `Personal Best: ${state.tacticsStats.rushBestScore}` : `Puzzle ${Math.min(puzzleIdx + 1, 5)} of 5`}
                </div>
              </div>
              <div className={`clock-time ${timerActive ? 'is-active' : ''} ${timeLeft <= 20 && timerActive ? 'is-low' : ''}`}>
                {mins}:{String(secs).padStart(2, '0')}
              </div>
            </div>
          )}

          <ChessBoard
            boardId="tactics-board"
            fen={currentFen}
            orientation={playerColor}
            interactive={puzzleStatus === 'playing' && !sessionEnded}
            allowedColor={playerColor}
            pieceSet={settings.pieceSet}
            onMove={handleMove}
            lastMove={lastMove}
            arrows={hintArrow}
            feedback={feedback}
            soundEnabled={settings.soundEnabled}
          />

          <div className="board-controls">
            <div className="board-controls-group">
              {mode === 'studio' && (
                <>
                  <button
                    type="button"
                    id="tactics-hint-btn"
                    className="btn btn-sm"
                    disabled={puzzleStatus !== 'playing'}
                    onClick={() => setShowHint(true)}
                  >
                    <Lightbulb size={14} /> Hint
                  </button>
                  <button
                    type="button"
                    id="tactics-retry-btn"
                    className="btn btn-sm"
                    onClick={() => loadPuzzleIntoBoard(currentPuzzle)}
                  >
                    <RotateCcw size={14} /> Retry
                  </button>
                </>
              )}
            </div>
            <div className="board-controls-group">
              <button
                type="button"
                id="tactics-next-btn"
                className="btn btn-sm btn-primary"
                onClick={() => (sessionEnded ? startMode(mode) : advanceNextPuzzle())}
              >
                {sessionEnded ? 'Play Again' : 'Next Puzzle'} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Tactical Brief & Stats */}
        <div className="panel-column">
          {sessionEnded ? (
            <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="eyebrow"><Zap size={13} /> Run Complete</span>
              <h2>{mode === 'rush' ? '3-Minute Blitz Rush Results' : '60s Warmup Complete'}</h2>
              <div className="hero-stats-row">
                <div className="stat-cell">
                  <span className="stat-value mono">{rushScore}</span>
                  <span className="stat-label">Puzzles Solved</span>
                </div>
                <div className="stat-cell">
                  <span className="stat-value mono">
                    {rushAttempts > 0 ? Math.round((rushScore / rushAttempts) * 100) : 0}%
                  </span>
                  <span className="stat-label">Accuracy</span>
                </div>
                <div className="stat-cell">
                  <span className="stat-value mono">{Math.max(state.tacticsStats.rushBestScore, rushScore)}</span>
                  <span className="stat-label">Best Rush Score</span>
                </div>
              </div>
              <button type="button" className="btn btn-primary" onClick={() => startMode(mode)}>
                <RotateCcw size={15} /> Run Again
              </button>
            </div>
          ) : (
            <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span className={`tag ${playerColor === 'w' ? 'tag-white' : 'tag-black'}`}>
                    {playerColor === 'w' ? 'White to Move' : 'Black to Move'}
                  </span>
                  <span className="tag tag-amber mono">{currentPuzzle.rating} Elo</span>
                  {currentPuzzle.openingTag && (
                    <span className="tag tag-teal" style={{ textTransform: 'capitalize' }}>
                      {currentPuzzle.openingTag.replace('-', ' ')}
                    </span>
                  )}
                </div>
                <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  #{puzzleIdx + 1} / {deck.length}
                </span>
              </div>

              <div>
                <h2>{currentPuzzle.title}</h2>
                <p style={{ marginTop: 6, fontSize: '0.94rem' }}>{currentPuzzle.prompt}</p>
              </div>

              {showHint && puzzleStatus === 'playing' && (
                <div className="coach-note">
                  <strong style={{ display: 'block', fontSize: '0.84rem', marginBottom: 3 }}>Tactical Hint</strong>
                  <p style={{ fontSize: '0.88rem' }}>{currentPuzzle.hint}</p>
                </div>
              )}

              {puzzleStatus === 'solved' && (
                <div className="coach-note is-teal">
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-teal)', marginBottom: 4 }}>
                    <CheckCircle2 size={16} /> Solved! ({currentPuzzle.solution.join(' · ')})
                  </strong>
                  <p style={{ fontSize: '0.9rem' }}>{currentPuzzle.explanation}</p>
                </div>
              )}

              {puzzleStatus === 'failed' && (
                <div className="coach-note is-terra">
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-terra)', marginBottom: 4 }}>
                    <XCircle size={16} /> Missed — Solution starts with {currentPuzzle.solution[solutionStep]}
                  </strong>
                  <p style={{ fontSize: '0.9rem' }}>{currentPuzzle.explanation}</p>
                </div>
              )}
            </div>
          )}

          {/* Persistent Tactics Progress Card */}
          <div className="card-subtle" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Flame size={18} color="var(--accent-amber)" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                  Current Streak: <span className="mono">{state.tacticsStats.currentStreak}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Best streak: {state.tacticsStats.bestStreak} · Unique solved: {state.tacticsStats.solvedIds.length}/36
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.8rem' }}>
              <span className="tag tag-amber mono">
                {state.tacticsStats.totalAttempted > 0
                  ? `${Math.round((state.tacticsStats.totalSolved / state.tacticsStats.totalAttempted) * 100)}%`
                  : '—'}{' '}
                accuracy
              </span>
            </div>
          </div>

          {/* Studio Quick Jump Grid */}
          {mode === 'studio' && (
            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ marginBottom: 10 }}>Puzzle List</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {deck.map((p, idx) => {
                  const solved = state.tacticsStats.solvedIds.includes(p.id);
                  const active = idx === puzzleIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`btn btn-sm ${active ? 'btn-primary' : solved ? 'btn-teal' : ''}`}
                      style={{ minWidth: 42, padding: '5px 8px' }}
                      onClick={() => {
                        setPuzzleIdx(idx);
                        loadPuzzleIntoBoard(p);
                      }}
                      title={p.title}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
