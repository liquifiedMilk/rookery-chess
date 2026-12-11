import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  ChevronLeft,
  ChevronRight,
  SkipBack,
  SkipForward,
  RotateCw,
  Lightbulb,
  Swords,
  Timer,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { OPENINGS } from '../data/openings';
import { ChessBoard } from '../components/ChessBoard';
import { OpeningBirdBadge } from '../components/BirdBadges';
import { getOpeningMastery } from '../hooks/useProgress';
import { playSoundForMove, soundFX } from '../utils/sound';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function OpeningsPage({
  initialOpeningId = 'bird',
  state,
  settings,
  onRecordDrill,
  onSparFromPosition,
}) {
  const [selectedOpeningId, setSelectedOpeningId] = useState(initialOpeningId);
  const [selectedLineId, setSelectedLineId] = useState(() => {
    const op = OPENINGS.find((o) => o.id === initialOpeningId) || OPENINGS[0];
    return op.lines[0].id;
  });
  const [mode, setMode] = useState('study'); // 'study' | 'drill' | 'speed'
  const [orientation, setOrientation] = useState(() => {
    const op = OPENINGS.find((o) => o.id === initialOpeningId) || OPENINGS[0];
    return op.side;
  });

  // Study step index (0..line.moves.length)
  const [studyStep, setStudyStep] = useState(0);

  // Drill & Speed state
  const [drillPly, setDrillPly] = useState(0);
  const [drillMistakes, setDrillMistakes] = useState(0);
  const [hintLevel, setHintLevel] = useState(0); // 0 = none, 1 = from square, 2 = arrow
  const [feedback, setFeedback] = useState(null); // { square, status }
  const [drillBanner, setDrillBanner] = useState(null);
  const [drillCompleted, setDrillCompleted] = useState(false);

  // Speed drill state
  const [speedRunning, setSpeedRunning] = useState(false);
  const [speedTimeLeft, setSpeedTimeLeft] = useState(60);
  const [speedSolvedLines, setSpeedSolvedLines] = useState(0);
  const [speedMovesCorrect, setSpeedMovesCorrect] = useState(0);

  const activeOpening = useMemo(
    () => OPENINGS.find((o) => o.id === selectedOpeningId) || OPENINGS[0],
    [selectedOpeningId]
  );

  const activeLine = useMemo(
    () => activeOpening.lines.find((l) => l.id === selectedLineId) || activeOpening.lines[0],
    [activeOpening, selectedLineId]
  );

  useEffect(() => {
    if (initialOpeningId && OPENINGS.some((o) => o.id === initialOpeningId)) {
      const op = OPENINGS.find((o) => o.id === initialOpeningId);
      setSelectedOpeningId(op.id);
      setSelectedLineId(op.lines[0].id);
      setOrientation(op.side);
      setStudyStep(0);
    }
  }, [initialOpeningId]);

  // Reset drill state helper
  const initDrillForLine = useCallback((opSide, lineObj) => {
    setDrillMistakes(0);
    setHintLevel(0);
    setFeedback(null);
    setDrillBanner(null);
    setDrillCompleted(false);
    // If player is Black, automatically advance move 0 (White's 1st move like 1. e4)
    if (opSide === 'b' && lineObj.moves.length > 0) {
      setDrillPly(1);
    } else {
      setDrillPly(0);
    }
  }, []);

  const handleSelectOpening = (op) => {
    setSelectedOpeningId(op.id);
    setSelectedLineId(op.lines[0].id);
    setOrientation(op.side);
    setStudyStep(0);
    setSpeedRunning(false);
    initDrillForLine(op.side, op.lines[0]);
  };

  const handleSelectLine = (line) => {
    setSelectedLineId(line.id);
    setStudyStep(0);
    initDrillForLine(activeOpening.side, line);
  };

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    setFeedback(null);
    setHintLevel(0);
    if (nextMode === 'study') {
      setSpeedRunning(false);
    } else if (nextMode === 'drill') {
      setSpeedRunning(false);
      initDrillForLine(activeOpening.side, activeLine);
    } else if (nextMode === 'speed') {
      setSpeedTimeLeft(60);
      setSpeedSolvedLines(0);
      setSpeedMovesCorrect(0);
      setSpeedRunning(true);
      initDrillForLine(activeOpening.side, activeLine);
    }
  };

  // Speed mode countdown timer
  useEffect(() => {
    if (mode !== 'speed' || !speedRunning) return;
    const id = setInterval(() => {
      setSpeedTimeLeft((prev) => {
        if (prev <= 1) {
          setSpeedRunning(false);
          soundFX.playVictory(settings.soundEnabled);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [mode, speedRunning, settings.soundEnabled]);

  // Compute current board FEN, lastMove, and arrows for active mode
  const activeStepCount = mode === 'study' ? studyStep : drillPly;

  const { currentFen, lastMove, currentStepInfo } = useMemo(() => {
    const game = new Chess();
    let last = null;
    const limit = Math.min(activeStepCount, activeLine.moves.length);
    for (let i = 0; i < limit; i++) {
      const m = game.move(activeLine.moves[i].san);
      if (m) {
        last = {
          from: m.from,
          to: m.to,
          captured: Boolean(m.captured || m.flags?.includes('e')),
        };
      }
    }
    return {
      currentFen: game.fen(),
      lastMove: last,
      currentStepInfo: limit > 0 ? activeLine.moves[limit - 1] : null,
    };
  }, [activeLine, activeStepCount]);

  // Compute expected move & hint squares in Drill / Speed mode
  const expectedMoveDetails = useMemo(() => {
    if (mode === 'study' || drillPly >= activeLine.moves.length) return null;
    const expectedSan = activeLine.moves[drillPly].san;
    const g = new Chess(currentFen);
    try {
      const m = g.move(expectedSan);
      return m ? { san: expectedSan, from: m.from, to: m.to } : null;
    } catch {
      return null;
    }
  }, [mode, drillPly, activeLine, currentFen]);

  // Handle opponent auto-reply in Drill / Speed mode
  useEffect(() => {
    if (mode === 'study' || drillCompleted) return;
    if (mode === 'speed' && !speedRunning) return;
    if (drillPly >= activeLine.moves.length) return;

    const g = new Chess(currentFen);
    if (g.turn() !== activeOpening.side) {
      const timer = setTimeout(() => {
        const oppMove = activeLine.moves[drillPly];
        if (!oppMove) return;
        const nextPly = drillPly + 1;
        setDrillPly(nextPly);
        if (nextPly >= activeLine.moves.length) {
          setDrillCompleted(true);
          onRecordDrill(activeLine.id, {
            mistakes: drillMistakes,
            usedHint: hintLevel > 0,
            speedBonus: mode === 'speed',
          });
          soundFX.playVictory(settings.soundEnabled);
        }
      }, mode === 'speed' ? 140 : 320);
      return () => clearTimeout(timer);
    }
  }, [
    mode,
    speedRunning,
    drillCompleted,
    drillPly,
    activeLine,
    currentFen,
    activeOpening.side,
    drillMistakes,
    hintLevel,
    onRecordDrill,
    settings.soundEnabled,
  ]);

  // Move handler for Drill / Speed mode
  const handleBoardMove = useCallback(
    ({ from, to, promotion }) => {
      if (mode === 'study') return;
      if (mode === 'speed' && !speedRunning) return;
      if (drillCompleted || drillPly >= activeLine.moves.length) return;

      const game = new Chess(currentFen);
      let played;
      try {
        played = game.move({ from, to, promotion: promotion || 'q' });
      } catch {
        return;
      }
      if (!played) return;

      const expected = activeLine.moves[drillPly];
      if (played.san === expected.san) {
        playSoundForMove(played, game.inCheck(), settings.soundEnabled);
        setFeedback({ square: to, status: 'good' });
        setHintLevel(0);
        setDrillBanner({ ok: true, text: expected.comment });
        if (mode === 'speed') setSpeedMovesCorrect((c) => c + 1);

        const nextPly = drillPly + 1;
        setDrillPly(nextPly);

        if (nextPly >= activeLine.moves.length) {
          onRecordDrill(activeLine.id, {
            mistakes: drillMistakes,
            usedHint: hintLevel > 0,
            speedBonus: mode === 'speed',
          });
          soundFX.playVictory(settings.soundEnabled);

          if (mode === 'speed') {
            setSpeedSolvedLines((s) => s + 1);
            // Automatically roll to next line in this opening
            const curIdx = activeOpening.lines.findIndex((l) => l.id === activeLine.id);
            const nextLine = activeOpening.lines[(curIdx + 1) % activeOpening.lines.length];
            setTimeout(() => {
              setSelectedLineId(nextLine.id);
              initDrillForLine(activeOpening.side, nextLine);
            }, 350);
          } else {
            setDrillCompleted(true);
          }
        }
      } else {
        soundFX.playError(settings.soundEnabled);
        setFeedback({ square: to, status: 'bad' });
        setDrillMistakes((m) => m + 1);
        setDrillBanner({
          ok: false,
          text: `Played ${played.san} — look for the repertoire move instead (${hintLevel === 0 ? 'click Hint if stuck' : `try moving from ${expectedMoveDetails?.from}`}).`,
        });
      }
    },
    [
      mode,
      speedRunning,
      drillCompleted,
      drillPly,
      activeLine,
      currentFen,
      settings.soundEnabled,
      drillMistakes,
      hintLevel,
      onRecordDrill,
      activeOpening,
      initDrillForLine,
      expectedMoveDetails,
    ]
  );

  // Study mode board arrows & hint arrows
  const activeArrows = useMemo(() => {
    if (mode === 'study') {
      return currentStepInfo?.arrows || [];
    }
    if (hintLevel >= 2 && expectedMoveDetails) {
      return [{ from: expectedMoveDetails.from, to: expectedMoveDetails.to, color: 'amber' }];
    }
    return [];
  }, [mode, currentStepInfo, hintLevel, expectedMoveDetails]);

  const hintSquares = useMemo(() => {
    if (mode !== 'study' && hintLevel === 1 && expectedMoveDetails) {
      return { from: expectedMoveDetails.from };
    }
    return null;
  }, [mode, hintLevel, expectedMoveDetails]);

  const now = Date.now();

  return (
    <div className="animate-rise">
      <div className="page-header">
        <div className="page-header-copy">
          <span className="eyebrow">Signature 4-Opening Blitz Repertoire</span>
          <h1>Opening Drills &amp; Theory Studio</h1>
          <p>
            Master 24 practical lines tailored for 800–1200 blitz—from punishes against early traps to winning flank attacks.
          </p>
        </div>

        <div className="segmented" role="tablist" aria-label="Opening training mode">
          <button
            type="button"
            id="mode-opening-study"
            className={`segmented-btn ${mode === 'study' ? 'is-active' : ''}`}
            onClick={() => handleSwitchMode('study')}
          >
            Guided Study
          </button>
          <button
            type="button"
            id="mode-opening-drill"
            className={`segmented-btn ${mode === 'drill' ? 'is-active' : ''}`}
            onClick={() => handleSwitchMode('drill')}
          >
            Interactive Drill
          </button>
          <button
            type="button"
            id="mode-opening-speed"
            className={`segmented-btn ${mode === 'speed' ? 'is-active' : ''}`}
            onClick={() => handleSwitchMode('speed')}
          >
            Blitz Speed-Drill
          </button>
        </div>
      </div>

      {/* 4 Opening Selector Tabs */}
      <div className="opening-tabs" role="tablist" aria-label="Choose opening repertoire">
        {OPENINGS.map((op) => {
          const stats = getOpeningMastery(op.id, state.openingStats);
          const active = op.id === activeOpening.id;
          return (
            <button
              key={op.id}
              type="button"
              id={`tab-opening-${op.id}`}
              className={`opening-tab ${active ? 'is-active' : ''}`}
              onClick={() => handleSelectOpening(op)}
            >
              <OpeningBirdBadge openingId={op.id} size={34} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <strong style={{ fontSize: '0.92rem' }}>{op.name}</strong>
                  <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {stats.mastery}%
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                  <span className="mono" style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-amber-ink)' }}>
                    {op.firstMoveLabel}
                  </span>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    · {op.side === 'w' ? 'White' : 'Black'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="studio-grid">
        {/* Left Column: Board + Controls */}
        <div className="board-column">
          {mode === 'speed' && (
            <div className="clock-strip">
              <div>
                <div className="clock-name">60s Blitz Recall</div>
                <div className="clock-captures">
                  Lines cleared: <strong className="mono">{speedSolvedLines}</strong> · Moves: <strong className="mono">{speedMovesCorrect}</strong>
                </div>
              </div>
              <div className={`clock-time ${speedRunning ? 'is-active' : ''} ${speedTimeLeft <= 15 && speedRunning ? 'is-low' : ''}`}>
                0:{String(speedTimeLeft).padStart(2, '0')}
              </div>
            </div>
          )}

          <ChessBoard
            boardId="openings-board"
            fen={currentFen}
            orientation={orientation}
            interactive={mode !== 'study' && !drillCompleted && (mode !== 'speed' || speedRunning)}
            allowedColor={activeOpening.side}
            pieceSet={settings.pieceSet}
            onMove={handleBoardMove}
            lastMove={lastMove}
            arrows={activeArrows}
            hintSquares={hintSquares}
            feedback={feedback}
            allowAnnotations={mode === 'study'}
            soundEnabled={settings.soundEnabled}
          />

          <div className="board-controls">
            {mode === 'study' ? (
              <div className="board-controls-group">
                <button
                  type="button"
                  id="opening-step-start"
                  className="btn btn-sm btn-icon"
                  onClick={() => setStudyStep(0)}
                  disabled={studyStep === 0}
                  aria-label="Start position"
                >
                  <SkipBack size={15} />
                </button>
                <button
                  type="button"
                  id="opening-step-prev"
                  className="btn btn-sm btn-icon"
                  onClick={() => setStudyStep((s) => Math.max(0, s - 1))}
                  disabled={studyStep === 0}
                  aria-label="Previous move"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  id="opening-step-next"
                  className="btn btn-sm btn-primary"
                  onClick={() => setStudyStep((s) => Math.min(activeLine.moves.length, s + 1))}
                  disabled={studyStep >= activeLine.moves.length}
                >
                  Next Move <ChevronRight size={15} />
                </button>
                <button
                  type="button"
                  id="opening-step-end"
                  className="btn btn-sm btn-icon"
                  onClick={() => setStudyStep(activeLine.moves.length)}
                  disabled={studyStep >= activeLine.moves.length}
                  aria-label="End of line"
                >
                  <SkipForward size={15} />
                </button>
              </div>
            ) : (
              <div className="board-controls-group">
                <button
                  type="button"
                  id="opening-drill-hint"
                  className="btn btn-sm"
                  disabled={drillCompleted || !expectedMoveDetails}
                  onClick={() => setHintLevel((h) => Math.min(2, h + 1))}
                >
                  <Lightbulb size={14} /> {hintLevel === 0 ? 'Hint' : hintLevel === 1 ? 'Show Arrow' : 'Arrow Shown'}
                </button>
                <button
                  type="button"
                  id="opening-drill-restart"
                  className="btn btn-sm"
                  onClick={() =>
                    mode === 'speed'
                      ? handleSwitchMode('speed')
                      : initDrillForLine(activeOpening.side, activeLine)
                  }
                >
                  <RotateCcw size={14} /> Restart
                </button>
              </div>
            )}

            <div className="board-controls-group">
              <button
                type="button"
                id="opening-flip-board"
                className="btn btn-sm"
                onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
              >
                <RotateCw size={14} /> Flip
              </button>
              <button
                type="button"
                id="opening-spar-here"
                className="btn btn-sm btn-teal"
                onClick={() =>
                  onSparFromPosition(
                    currentFen === START_FEN && activeOpening.side === 'w'
                      ? undefined
                      : currentFen,
                    activeOpening.side,
                    `${activeOpening.name}: ${activeLine.name}`
                  )
                }
              >
                <Swords size={14} /> Spar 3+0 Here
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Line Details, Commentary, Line Selector */}
        <div className="panel-column">
          {/* Coaching Card */}
          <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="tag tag-amber">{activeLine.level} Elo</span>
                  <span className="tag">{activeOpening.avianTitle}</span>
                </div>
                <h2 style={{ marginTop: 6 }}>{activeLine.name}</h2>
                <p style={{ fontSize: '0.88rem', marginTop: 3 }}>{activeLine.tagline}</p>
              </div>
            </div>

            {/* Interactive Move Pills */}
            <div className="move-pills" aria-label="Variation move sequence">
              {activeLine.moves.map((step, idx) => {
                const moveNumber = Math.floor(idx / 2) + 1;
                const isWhite = idx % 2 === 0;
                const isRevealed = mode === 'study' || idx < drillPly || drillCompleted;
                const isCurrent = idx === activeStepCount - 1;
                return (
                  <button
                    key={`${step.san}-${idx}`}
                    type="button"
                    className={`move-pill ${isCurrent ? 'is-current' : ''} ${idx < activeStepCount ? 'is-played' : ''}`}
                    disabled={mode !== 'study'}
                    onClick={() => mode === 'study' && setStudyStep(idx + 1)}
                  >
                    {isWhite ? `${moveNumber}. ` : idx === 0 ? '1... ' : ''}
                    {isRevealed ? step.san : '•••'}
                  </button>
                );
              })}
            </div>

            {/* Commentary / Feedback Area */}
            {mode === 'study' ? (
              <div className="coach-note">
                <strong style={{ display: 'block', fontSize: '0.85rem', marginBottom: 4 }}>
                  {studyStep === 0
                    ? `${activeOpening.name} — Starting Blueprint`
                    : `Move ${Math.ceil(studyStep / 2)}${studyStep % 2 === 1 ? '.' : '...'} ${currentStepInfo?.san}`}
                </strong>
                <p style={{ fontSize: '0.9rem' }}>
                  {studyStep === 0 ? activeOpening.blitzEdge : currentStepInfo?.comment}
                </p>
                {currentStepInfo?.blitzTip && (
                  <p style={{ fontSize: '0.84rem', marginTop: 8, color: 'var(--accent-amber-ink)', fontWeight: 600 }}>
                    Blitz Tip: {currentStepInfo.blitzTip}
                  </p>
                )}
              </div>
            ) : (
              <div
                className={`coach-note ${
                  drillBanner?.ok === false ? 'is-terra' : drillCompleted ? 'is-teal' : ''
                }`}
              >
                {mode === 'speed' && !speedRunning ? (
                  <div>
                    <strong style={{ display: 'block', marginBottom: 4 }}>Time’s Up! Speed-Drill Summary</strong>
                    <p style={{ fontSize: '0.9rem' }}>
                      You recalled <strong>{speedMovesCorrect} moves</strong> and cleared{' '}
                      <strong>{speedSolvedLines} full lines</strong> in 60 seconds.
                    </p>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      style={{ marginTop: 10 }}
                      onClick={() => handleSwitchMode('speed')}
                    >
                      <Timer size={14} /> Run Another 60s Sprint
                    </button>
                  </div>
                ) : drillCompleted ? (
                  <div>
                    <strong style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-teal)' }}>
                      <CheckCircle2 size={16} /> Line Mastered! ({drillMistakes === 0 ? 'Perfect Run' : `${drillMistakes} slips`})
                    </strong>
                    <p style={{ fontSize: '0.88rem', marginTop: 4 }}>
                      Spaced-repetition mastery updated. Move to the next line below or test it live against the 3+0 sparring bot.
                    </p>
                  </div>
                ) : (
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.86rem', marginBottom: 4 }}>
                      {drillBanner
                        ? drillBanner.ok
                          ? 'Correct!'
                          : 'Not the repertoire move'
                        : `Your turn (${activeOpening.side === 'w' ? 'White' : 'Black'}) — play move ${Math.floor(drillPly / 2) + 1}`}
                    </strong>
                    <p style={{ fontSize: '0.88rem' }}>
                      {drillBanner?.text || `Recall the next ${activeOpening.name} move on the board to build blitz muscle memory.`}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 6 Variations List */}
          <div className="card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3>{activeOpening.name} — 6 Core Lines</h3>
              <span className="tag mono">{activeOpening.lines.length} Lines</span>
            </div>

            <div className="lines-list">
              {activeOpening.lines.map((line) => {
                const stat = state.openingStats[line.id];
                const mastery = stat?.mastery || 0;
                const isDue = !stat || (stat.nextReviewAt && stat.nextReviewAt <= now);
                const active = line.id === activeLine.id;
                return (
                  <button
                    key={line.id}
                    type="button"
                    id={`line-select-${line.id}`}
                    className={`line-item ${active ? 'is-active' : ''}`}
                    onClick={() => handleSelectLine(line)}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                        {line.name}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {line.level} Elo · {line.moves.length} plies
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      {isDue && mastery < 100 && (
                        <span className="tag tag-amber" style={{ padding: '2px 7px', fontSize: '0.7rem' }}>
                          Due
                        </span>
                      )}
                      <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, minWidth: 36, textAlign: 'right' }}>
                        {mastery}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Golden Rules Card */}
          <div className="card-subtle" style={{ padding: 16 }}>
            <h3 style={{ marginBottom: 8 }}>3 Blitz Rules for {activeOpening.name}</h3>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
              {activeOpening.goldenRules.map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
