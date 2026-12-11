import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  Timer,
  RotateCcw,
  ArrowRight,
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  Crown,
  X,
} from 'lucide-react';
import { ENDGAME_SPRINTS } from '../data/endgames';
import { getBotMove } from '../engine/chessBot';
import { ChessBoard } from '../components/ChessBoard';
import { formatClock } from '../components/BlitzClock';
import { MAX_PREMOVES } from '../utils/premove';
import { playSoundForMove, soundFX } from '../utils/sound';

function formatRemainingTime(val) {
  const num = Math.max(0, Number(val) || 0);
  if (num < 10) return `${num.toFixed(1)}s`;
  return `${Math.ceil(num)}s`;
}

export function EndgamePage({ state, settings, onRecordEndgame }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeSprint = ENDGAME_SPRINTS[selectedIdx];

  const [fen, setFen] = useState(activeSprint.fen);
  const [lastMove, setLastMove] = useState(null);
  const [timeLeft, setTimeLeft] = useState(activeSprint.timeSeconds);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sprintStatus, setSprintStatus] = useState('ready'); // 'ready' | 'playing' | 'won' | 'lost' | 'stalemate' | 'timeout'
  const [showTips, setShowTips] = useState(false);
  const [autoQueen, setAutoQueen] = useState(activeSprint.autoQueenDefault !== false);
  const [premoveQueue, setPremoveQueue] = useState([]);

  const gameRef = useRef(new Chess(activeSprint.fen));
  const botTimerRef = useRef(null);
  const premoveExecTimerRef = useRef(null);
  const premoveQueueRef = useRef([]);
  const isExecutingPremoveRef = useRef(false);
  const timeLeftRef = useRef(activeSprint.timeSeconds);
  const sprintStatusRef = useRef('ready');
  const lastLowTickRef = useRef(null);

  const clearQueue = useCallback(
    (silent = false) => {
      if (premoveQueueRef.current.length > 0 && !silent) {
        soundFX.playPremoveCancel(settings.soundEnabled);
      }
      premoveQueueRef.current = [];
      setPremoveQueue([]);
    },
    [settings.soundEnabled]
  );

  const handleQueuePremove = useCallback(
    (mv) => {
      if (sprintStatusRef.current !== 'ready' && sprintStatusRef.current !== 'playing') return;
      if (premoveQueueRef.current.length >= MAX_PREMOVES) {
        soundFX.playError(settings.soundEnabled);
        return;
      }
      const next = [...premoveQueueRef.current, mv];
      premoveQueueRef.current = next;
      setPremoveQueue(next);
      soundFX.playPremove(settings.soundEnabled);
    },
    [settings.soundEnabled]
  );

  const loadSprint = useCallback((idx) => {
    if (botTimerRef.current) {
      clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    if (premoveExecTimerRef.current) {
      clearTimeout(premoveExecTimerRef.current);
      premoveExecTimerRef.current = null;
    }
    isExecutingPremoveRef.current = false;
    premoveQueueRef.current = [];
    setPremoveQueue([]);
    lastLowTickRef.current = null;

    const sprint = ENDGAME_SPRINTS[idx];
    setSelectedIdx(idx);
    gameRef.current = new Chess(sprint.fen);
    setFen(sprint.fen);
    setLastMove(null);
    timeLeftRef.current = sprint.timeSeconds;
    setTimeLeft(sprint.timeSeconds);
    setTimerRunning(false);
    sprintStatusRef.current = 'ready';
    setSprintStatus('ready');
    setShowTips(false);
    setAutoQueen(sprint.autoQueenDefault !== false);
  }, []);

  // Unmount cleanup
  useEffect(() => {
    return () => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
      if (premoveExecTimerRef.current) clearTimeout(premoveExecTimerRef.current);
    };
  }, []);

  // Escape cancels queued premoves
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && premoveQueueRef.current.length > 0) {
        clearQueue(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clearQueue]);

  // Execute a legal player move (used for both live clicks/drags and queued premoves)
  const applyPlayerMove = useCallback(
    ({ from, to, promotion }) => {
      if (sprintStatusRef.current !== 'ready' && sprintStatusRef.current !== 'playing') return false;
      const g = gameRef.current;
      if (g.turn() !== activeSprint.playerColor) return false;

      let played;
      try {
        played = g.move({ from, to, promotion: promotion || 'q' });
      } catch {
        return false;
      }
      if (!played) return false;

      if (sprintStatusRef.current === 'ready') {
        sprintStatusRef.current = 'playing';
        setSprintStatus('playing');
        setTimerRunning(true);
      }

      playSoundForMove(played, g.inCheck(), settings.soundEnabled);
      setFen(g.fen());
      setLastMove({
        from: played.from,
        to: played.to,
        captured: Boolean(played.captured || played.flags?.includes('e')),
      });

      if (g.isCheckmate()) {
        setTimerRunning(false);
        sprintStatusRef.current = 'won';
        setSprintStatus('won');
        clearQueue(true);
        onRecordEndgame(activeSprint.id, true, timeLeftRef.current);
        soundFX.playVictory(settings.soundEnabled);
      } else if (g.isStalemate() || g.isDraw()) {
        setTimerRunning(false);
        sprintStatusRef.current = 'stalemate';
        setSprintStatus('stalemate');
        clearQueue(true);
        onRecordEndgame(activeSprint.id, false, 0);
        soundFX.playDefeat(settings.soundEnabled);
      }
      return true;
    },
    [activeSprint, settings.soundEnabled, clearQueue, onRecordEndgame]
  );

  // Strict 50ms clock tick — ONLY subtracts time on the player's turn (0.00s premove cost)
  useEffect(() => {
    if (!timerRunning || sprintStatus !== 'playing') return;
    let last = performance.now();

    const id = setInterval(() => {
      const now = performance.now();
      const dt = (now - last) / 1000;
      last = now;

      if (
        gameRef.current.turn() !== activeSprint.playerColor ||
        isExecutingPremoveRef.current
      ) {
        return;
      }

      const next = Math.max(0, timeLeftRef.current - dt);
      timeLeftRef.current = next;
      setTimeLeft(next);

      if (activeSprint.timeSeconds <= 2) {
        if (next > 0 && next <= 0.5 && lastLowTickRef.current !== 'half') {
          lastLowTickRef.current = 'half';
          soundFX.playLowTime(settings.soundEnabled);
        }
      } else if (next > 0 && next <= 5) {
        const bucket = Math.ceil(next);
        if (lastLowTickRef.current !== bucket) {
          lastLowTickRef.current = bucket;
          soundFX.playLowTime(settings.soundEnabled);
        }
      }

      if (next <= 0) {
        setTimerRunning(false);
        sprintStatusRef.current = 'timeout';
        setSprintStatus('timeout');
        clearQueue(true);
        onRecordEndgame(activeSprint.id, false, 0);
        soundFX.playDefeat(settings.soundEnabled);
      }
    }, 50);

    return () => clearInterval(id);
  }, [timerRunning, sprintStatus, activeSprint.id, activeSprint.playerColor, activeSprint.timeSeconds, clearQueue, onRecordEndgame, settings.soundEnabled]);

  // Strong Bot Defender Response + Instant 0.00s Premove Chain Execution
  useEffect(() => {
    if (sprintStatus !== 'playing') return;
    const g = gameRef.current;
    if (g.isGameOver() || g.turn() === activeSprint.playerColor) return;

    const delayMs = activeSprint.botDelayMs || 210;
    botTimerRef.current = setTimeout(() => {
      const live = gameRef.current;
      if (sprintStatusRef.current !== 'playing' || live.isGameOver() || live.turn() === activeSprint.playerColor) {
        return;
      }

      const reply = getBotMove(live.fen(), activeSprint.botTier, {
        allowBook: false,
        endgameMode: true,
      });
      if (!reply) return;

      const played = live.move(reply.san);
      if (!played) return;

      playSoundForMove(played, live.inCheck(), settings.soundEnabled);
      setFen(live.fen());
      setLastMove({
        from: played.from,
        to: played.to,
        captured: Boolean(played.captured || played.flags?.includes('e')),
      });

      if (live.isCheckmate()) {
        setTimerRunning(false);
        sprintStatusRef.current = 'lost';
        setSprintStatus('lost');
        clearQueue(true);
        onRecordEndgame(activeSprint.id, false, 0);
        soundFX.playDefeat(settings.soundEnabled);
        return;
      }

      if (live.isStalemate() || live.isDraw()) {
        setTimerRunning(false);
        sprintStatusRef.current = 'stalemate';
        setSprintStatus('stalemate');
        clearQueue(true);
        onRecordEndgame(activeSprint.id, false, 0);
        soundFX.playDefeat(settings.soundEnabled);
        return;
      }

      // Trigger first queued premove instantaneously (0.00s off clock)
      if (premoveQueueRef.current.length > 0) {
        isExecutingPremoveRef.current = true;
        premoveExecTimerRef.current = setTimeout(() => {
          if (sprintStatusRef.current !== 'playing') {
            isExecutingPremoveRef.current = false;
            return;
          }
          const queue = premoveQueueRef.current;
          if (queue.length === 0) {
            isExecutingPremoveRef.current = false;
            return;
          }
          const [nextPm, ...rest] = queue;
          premoveQueueRef.current = rest;
          setPremoveQueue(rest);

          const ok = applyPlayerMove({
            from: nextPm.from,
            to: nextPm.to,
            promotion: nextPm.promotion || 'q',
          });
          if (!ok) {
            premoveQueueRef.current = [];
            setPremoveQueue([]);
            soundFX.playPremoveCancel(settings.soundEnabled);
          }
          isExecutingPremoveRef.current = false;
        }, 18);
      }
    }, delayMs);

    return () => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
    };
  }, [fen, sprintStatus, activeSprint, clearQueue, onRecordEndgame, settings.soundEnabled, applyPlayerMove]);

  const handleMove = useCallback(
    (moveObj) => {
      applyPlayerMove(moveObj);
    },
    [applyPlayerMove]
  );

  // Stalemate danger helper: warn when defender has only 1 legal move and isn't in check
  const stalemateDanger = useMemo(() => {
    if (sprintStatus !== 'playing') return false;
    try {
      const g = new Chess(fen);
      if (g.turn() !== activeSprint.playerColor && !g.inCheck()) {
        return g.moves().length <= 1;
      }
      return false;
    } catch {
      return false;
    }
  }, [fen, sprintStatus, activeSprint.playerColor]);

  const clearedCount = ENDGAME_SPRINTS.filter((e) => state.endgameStats[e.id]?.cleared).length;
  const lowClockThreshold = activeSprint.timeSeconds <= 2 ? 0.6 : 5;

  return (
    <div className="animate-rise">
      <div className="page-header">
        <div className="page-header-copy">
          <span className="eyebrow">Strict 1s–35s Endgame Arena · Multi-Premoves Enabled</span>
          <h1>Endgame &amp; Hyperbullet Sprints</h1>
          <p>
            Master 1-second premove mates, two bishops, defending down material, passed-pawn conversions, two minors vs rook, Q vs Q, and Lucena under strict clocks.
          </p>
        </div>

        <span className="tag tag-teal mono">{clearedCount} / {ENDGAME_SPRINTS.length} Sprints Cleared</span>
      </div>

      <div className="studio-grid">
        {/* Left: Board + Strict Sprint Timer */}
        <div className="board-column">
          <div className="clock-strip">
            <div>
              <div className="clock-name">{activeSprint.title}</div>
              <div className="clock-captures">
                Target: <strong className="mono">{activeSprint.timeSeconds}s</strong> · {activeSprint.category} · {activeSprint.difficulty} Elo
              </div>
            </div>
            <div
              id="endgame-clock"
              className={`clock-time ${timerRunning ? 'is-active' : ''} ${
                timerRunning && timeLeft <= lowClockThreshold ? 'is-low' : ''
              }`}
            >
              {formatClock(timeLeft)}
            </div>
          </div>

          <ChessBoard
            boardId="endgame-board"
            fen={fen}
            orientation={activeSprint.playerColor}
            interactive={sprintStatus === 'ready' || sprintStatus === 'playing'}
            allowedColor={activeSprint.playerColor}
            pieceSet={settings.pieceSet}
            onMove={handleMove}
            lastMove={lastMove}
            allowPremoves={sprintStatus === 'playing'}
            premoveQueue={premoveQueue}
            onQueuePremove={handleQueuePremove}
            onClearPremoves={() => clearQueue(false)}
            autoQueen={autoQueen}
            soundEnabled={settings.soundEnabled}
          />

          {premoveQueue.length > 0 && (
            <div className="premove-queue-bar" id="endgame-premove-bar">
              <div className="premove-queue-chips">
                <strong style={{ color: 'var(--accent-terra)', fontSize: '0.75rem' }}>
                  Premoves ({premoveQueue.length}):
                </strong>
                {premoveQueue.map((pm, idx) => (
                  <span key={`${pm.from}-${pm.to}-${idx}`} className="premove-chip">
                    {idx + 1}. {pm.from}→{pm.to}
                  </span>
                ))}
              </div>
              <button
                type="button"
                id="endgame-clear-premoves-btn"
                className="btn btn-sm"
                onClick={() => clearQueue(false)}
              >
                <X size={13} /> Clear (Esc / Right-Click)
              </button>
            </div>
          )}

          <div className="board-controls">
            <div className="board-controls-group">
              <button
                type="button"
                id="endgame-autoqueen-btn"
                className={`btn btn-sm ${autoQueen ? 'btn-teal' : ''}`}
                onClick={() => setAutoQueen((q) => !q)}
                title="Automatically promote pawns to Queen without popup delay"
              >
                <Crown size={14} /> Auto-Queen: {autoQueen ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                id="endgame-tips-btn"
                className="btn btn-sm"
                onClick={() => setShowTips((t) => !t)}
              >
                <Lightbulb size={14} /> {showTips ? 'Hide Tips' : 'Coach Tips'}
              </button>
              <button
                type="button"
                id="endgame-reset-btn"
                className="btn btn-sm"
                onClick={() => loadSprint(selectedIdx)}
              >
                <RotateCcw size={14} /> Reset Clock
              </button>
            </div>
            <button
              type="button"
              id="endgame-next-btn"
              className="btn btn-sm btn-primary"
              onClick={() => loadSprint((selectedIdx + 1) % ENDGAME_SPRINTS.length)}
            >
              Next Sprint <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Right: Objective, Feedback & 12-Drill Picker */}
        <div className="panel-column">
          <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <span className="tag tag-amber">
                Sprint #{selectedIdx + 1} · {activeSprint.category} · {activeSprint.rating} Elo
              </span>
              {state.endgameStats[activeSprint.id]?.cleared && (
                <span className="tag tag-teal">
                  Cleared ({formatRemainingTime(state.endgameStats[activeSprint.id].bestTimeRemaining)} left)
                </span>
              )}
            </div>

            <h2>{activeSprint.title}</h2>
            <p style={{ fontSize: '0.94rem' }}>{activeSprint.objective}</p>

            {sprintStatus === 'ready' && (
              <div className="coach-note">
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.86rem' }}>
                  <Timer size={15} /> Clock starts on move 1 · Chain premoves while defender moves
                </strong>
                <p style={{ fontSize: '0.86rem', marginTop: 3 }}>{activeSprint.coachNote}</p>
              </div>
            )}

            {sprintStatus === 'won' && (
              <div className="coach-note is-teal">
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-teal)' }}>
                  <CheckCircle2 size={16} /> Checkmate Delivered with {formatRemainingTime(timeLeft)} Remaining!
                </strong>
                <p style={{ fontSize: '0.88rem', marginTop: 4 }}>{activeSprint.coachNote}</p>
              </div>
            )}

            {(sprintStatus === 'stalemate' || sprintStatus === 'timeout' || sprintStatus === 'lost') && (
              <div className="coach-note is-terra">
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-terra)' }}>
                  <AlertTriangle size={16} />
                  {sprintStatus === 'stalemate'
                    ? 'Stalemate / Draw! Watch enemy king squares.'
                    : sprintStatus === 'lost'
                      ? 'Checkmated by the Defender! Watch counterplay.'
                      : 'Flagged! Time expired before checkmate.'}
                </strong>
                <p style={{ fontSize: '0.88rem', marginTop: 4 }}>
                  Click Reset Clock to try again—queue multi-premoves while the bot thinks to spend 0.00s!
                </p>
              </div>
            )}

            {stalemateDanger && sprintStatus === 'playing' && (
              <p style={{ fontSize: '0.84rem', color: 'var(--accent-amber-ink)', fontWeight: 700 }}>
                Watch out: Defender is nearly out of squares—check carefully before shrinking the box!
              </p>
            )}

            {showTips && (
              <div className="card-subtle" style={{ padding: 12 }}>
                <strong style={{ fontSize: '0.84rem', display: 'block', marginBottom: 6 }}>Blitz Technique Tips</strong>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {activeSprint.tips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 12 Endgame Sprints Selector */}
          <div className="card" style={{ padding: 16 }}>
            <h3 style={{ marginBottom: 10 }}>All {ENDGAME_SPRINTS.length} Endgame Sprints</h3>
            <div className="endgame-cards-grid">
              {ENDGAME_SPRINTS.map((sp, idx) => {
                const stat = state.endgameStats[sp.id];
                const active = idx === selectedIdx;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    id={`endgame-select-${sp.id}`}
                    className={`endgame-tile ${active ? 'is-active' : ''}`}
                    onClick={() => loadSprint(idx)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span className="mono" style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--accent-amber-ink)' }}>
                        {sp.timeSeconds}s · {sp.category}
                      </span>
                      {stat?.cleared ? (
                        <CheckCircle2 size={14} color="var(--accent-teal)" />
                      ) : (
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{sp.difficulty}</span>
                      )}
                    </div>
                    <strong style={{ fontSize: '0.84rem', color: 'var(--text-primary)' }}>{sp.title}</strong>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
