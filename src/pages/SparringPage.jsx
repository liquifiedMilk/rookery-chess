import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  Play,
  RotateCw,
  Flag,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  History,
  Crown,
  X,
} from 'lucide-react';
import { BOT_TIERS, getBotMove } from '../engine/chessBot';
import { evaluatePosition, reviewGame } from '../engine/analyzer';
import { ChessBoard } from '../components/ChessBoard';
import { BlitzClock } from '../components/BlitzClock';
import { MAX_PREMOVES } from '../utils/premove';
import { playSoundForMove, soundFX } from '../utils/sound';

const STANDARD_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const STARTING_PRESETS = [
  {
    id: 'bird',
    label: "Bird's Opening (1. f4)",
    initialMoves: ['f4'],
    defaultSide: 'w',
  },
  {
    id: 'nimzo-larsen',
    label: 'Nimzo-Larsen (1. b3)',
    initialMoves: ['b3'],
    defaultSide: 'w',
  },
  {
    id: 'alekhine',
    label: "Alekhine's Defense (1. e4 Nf6)",
    initialMoves: ['e4', 'Nf6'],
    defaultSide: 'b',
  },
  {
    id: 'owens',
    label: "Owen's Defense (1. e4 b6)",
    initialMoves: ['e4', 'b6'],
    defaultSide: 'b',
  },
  {
    id: 'standard',
    label: 'Standard Starting Position',
    initialMoves: [],
    defaultSide: 'w',
  },
];

function buildPositionFromSetup(baseFen, initialMoves = []) {
  const g = new Chess(baseFen || STANDARD_FEN);
  const replayed = [];
  let last = null;
  for (const san of initialMoves) {
    try {
      const m = g.move(san);
      if (m) {
        replayed.push(m.san);
        last = { from: m.from, to: m.to };
      }
    } catch {
      break;
    }
  }
  return {
    game: g,
    startFen: baseFen || STANDARD_FEN,
    fen: g.fen(),
    historySans: replayed,
    lastMove: last,
  };
}

const TIME_CONTROLS = [
  { id: '3+0', label: '3+0 Blitz', baseSec: 180, incSec: 0 },
  { id: '3+2', label: '3+2 Blitz', baseSec: 180, incSec: 2 },
  { id: '5+0', label: '5+0 Practice', baseSec: 300, incSec: 0 },
];

const PIECE_UNICODE = {
  p: '♟',
  n: '♞',
  b: '♝',
  r: '♜',
  q: '♛',
};

const PIECE_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 };

function computeCaptures(fen) {
  const g = new Chess(fen);
  const startCounts = { p: 8, n: 2, b: 2, r: 2, q: 1 };
  const wCounts = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  const bCounts = { p: 0, n: 0, b: 0, r: 0, q: 0 };
  let wMat = 0;
  let bMat = 0;

  for (const row of g.board()) {
    for (const sq of row) {
      if (!sq || sq.type === 'k') continue;
      if (sq.color === 'w') {
        wCounts[sq.type] += 1;
        wMat += PIECE_VAL[sq.type];
      } else {
        bCounts[sq.type] += 1;
        bMat += PIECE_VAL[sq.type];
      }
    }
  }

  let wCapturedStr = '';
  let bCapturedStr = '';
  for (const type of ['q', 'r', 'b', 'n', 'p']) {
    const missingB = Math.max(0, startCounts[type] - bCounts[type]);
    const missingW = Math.max(0, startCounts[type] - wCounts[type]);
    wCapturedStr += PIECE_UNICODE[type].repeat(missingB);
    bCapturedStr += PIECE_UNICODE[type].repeat(missingW);
  }

  return {
    wCapturedStr,
    bCapturedStr,
    wAdv: Math.max(0, wMat - bMat),
    bAdv: Math.max(0, bMat - wMat),
  };
}

export function SparringPage({
  customStart = null, // { fen, side, label, initialMoves } | null
  state,
  settings,
  onRecordGame,
}) {
  const initialSetup = useMemo(
    () =>
      customStart
        ? buildPositionFromSetup(customStart.fen, customStart.initialMoves || [])
        : buildPositionFromSetup(STANDARD_FEN, STARTING_PRESETS[0].initialMoves),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [tierId, setTierId] = useState('starling');
  const [timeControlId, setTimeControlId] = useState('3+0');
  const [presetId, setPresetId] = useState(customStart ? 'custom' : 'bird');
  const [sideChoice, setSideChoice] = useState(customStart?.side || 'w');

  // Active Game State
  const [phase, setPhase] = useState('live'); // 'setup' | 'live' | 'over'
  const [playerColor, setPlayerColor] = useState(customStart?.side || 'w');
  const [orientation, setOrientation] = useState(customStart?.side || 'w');
  const [startFen, setStartFen] = useState(initialSetup.startFen);
  const [startLabel, setStartLabel] = useState(
    customStart?.label || STARTING_PRESETS[0].label
  );

  const [fen, setFen] = useState(initialSetup.fen);
  const [historySans, setHistorySans] = useState(initialSetup.historySans);
  const [lastMove, setLastMove] = useState(initialSetup.lastMove);

  const [whiteClock, setWhiteClock] = useState(180);
  const [blackClock, setBlackClock] = useState(180);
  const [clockRunning, setClockRunning] = useState(false);

  const [hintArrow, setHintArrow] = useState([]);
  const [gameOutcome, setGameOutcome] = useState(null); // { result: 'win'|'loss'|'draw', reason }
  const [report, setReport] = useState(null);
  const [inspectFen, setInspectFen] = useState(null);
  const [inspectArrow, setInspectArrow] = useState([]);
  const [autoQueen, setAutoQueen] = useState(false);
  const [premoveQueue, setPremoveQueue] = useState([]);

  const botTimerRef = useRef(null);
  const premoveExecTimerRef = useRef(null);
  const gameRef = useRef(initialSetup.game);
  const premoveQueueRef = useRef([]);
  const isExecutingPremoveRef = useRef(false);
  const historySansRef = useRef(initialSetup.historySans);
  const phaseRef = useRef('live');
  const startFenRef = useRef(initialSetup.startFen);
  const playerColorRef = useRef(customStart?.side || 'w');
  const lastLowTickRef = useRef(null);

  const activeTier = useMemo(
    () => BOT_TIERS.find((t) => t.id === tierId) || BOT_TIERS[1],
    [tierId]
  );

  const activeTimeControl = useMemo(
    () => TIME_CONTROLS.find((tc) => tc.id === timeControlId) || TIME_CONTROLS[0],
    [timeControlId]
  );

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
      if (phaseRef.current !== 'live' || inspectFen) return;
      if (premoveQueueRef.current.length >= MAX_PREMOVES) {
        soundFX.playError(settings.soundEnabled);
        return;
      }
      const next = [...premoveQueueRef.current, mv];
      premoveQueueRef.current = next;
      setPremoveQueue(next);
      soundFX.playPremove(settings.soundEnabled);
    },
    [inspectFen, settings.soundEnabled]
  );

  useEffect(() => {
    return () => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
      if (premoveExecTimerRef.current) clearTimeout(premoveExecTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && premoveQueueRef.current.length > 0) {
        clearQueue(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clearQueue]);

  const finishGame = useCallback(
    (result, reason, finalStartFen, finalHistory, finalPlayerColor) => {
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
      setClockRunning(false);
      phaseRef.current = 'over';
      setPhase('over');
      setGameOutcome({ result, reason });

      if (result === 'win') soundFX.playVictory(settings.soundEnabled);
      else if (result === 'loss') soundFX.playDefeat(settings.soundEnabled);
      else soundFX.playCheck(settings.soundEnabled);

      const analysis = reviewGame(finalStartFen, finalHistory, finalPlayerColor);
      setReport(analysis);

      onRecordGame({
        result,
        reason,
        openingLabel: startLabel,
        botName: activeTier.name,
        botElo: activeTier.elo,
        accuracy: analysis.accuracy,
        movesCount: Math.ceil(finalHistory.length / 2),
      });
    },
    [settings.soundEnabled, onRecordGame, startLabel, activeTier]
  );

  const startNewGame = useCallback(
    (overrideFen = null, overrideColor = null, overrideLabel = null, overrideMoves = null) => {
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

      const preset = STARTING_PRESETS.find((p) => p.id === presetId);
      const baseFen =
        overrideFen ||
        (presetId === 'custom' && customStart ? customStart.fen : STANDARD_FEN);
      const initMoves =
        overrideMoves !== null
          ? overrideMoves
          : presetId === 'custom' && customStart
            ? customStart.initialMoves || []
            : preset?.initialMoves || [];
      const chosenLabel =
        overrideLabel ||
        (presetId === 'custom' && customStart ? customStart.label : preset?.label || "Bird's Opening");

      let pColor = overrideColor || sideChoice;
      if (pColor === 'random') {
        pColor = Math.random() > 0.5 ? 'w' : 'b';
      }

      const tc = TIME_CONTROLS.find((t) => t.id === timeControlId) || TIME_CONTROLS[0];
      const built = buildPositionFromSetup(baseFen, initMoves);

      gameRef.current = built.game;
      startFenRef.current = built.startFen;
      playerColorRef.current = pColor;
      historySansRef.current = built.historySans;
      phaseRef.current = 'live';

      setStartFen(built.startFen);
      setStartLabel(chosenLabel);
      setPlayerColor(pColor);
      setOrientation(pColor);
      setFen(built.fen);
      setHistorySans(built.historySans);
      setLastMove(built.lastMove);
      setWhiteClock(tc.baseSec);
      setBlackClock(tc.baseSec);
      setClockRunning(false); // Starts ticking on first player/bot move
      setGameOutcome(null);
      setReport(null);
      setInspectFen(null);
      setInspectArrow([]);
      setHintArrow([]);
      setPhase('live');
    },
    [presetId, customStart, sideChoice, timeControlId]
  );

  // Sync when navigated from Openings or Explorer with customStart
  useEffect(() => {
    if (customStart?.fen || customStart?.initialMoves) {
      setPresetId('custom');
      setSideChoice(customStart.side || 'w');
      startNewGame(
        customStart.fen || STANDARD_FEN,
        customStart.side || 'w',
        customStart.label || 'Custom Position',
        customStart.initialMoves || []
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customStart?.ts]);

  // Handle preset switch in UI
  const handleSelectPreset = (id) => {
    setPresetId(id);
    const found = STARTING_PRESETS.find((p) => p.id === id);
    if (found) {
      setSideChoice(found.defaultSide);
      startNewGame(STANDARD_FEN, found.defaultSide, found.label, found.initialMoves);
    }
  };

  // Clock interval (50ms for smooth tenths under 10s; pauses briefly during 0.00s premove dispatch)
  useEffect(() => {
    if (phase !== 'live' || !clockRunning) return;
    let lastTick = performance.now();

    const id = setInterval(() => {
      const now = performance.now();
      const dt = (now - lastTick) / 1000;
      lastTick = now;
      if (isExecutingPremoveRef.current) return;

      const turn = gameRef.current.turn();
      if (turn === 'w') {
        setWhiteClock((prev) => {
          const next = Math.max(0, prev - dt);
          if (playerColor === 'w' && next > 0 && next <= 10) {
            const bucket = Math.ceil(next);
            if (lastLowTickRef.current !== bucket) {
              lastLowTickRef.current = bucket;
              soundFX.playLowTime(settings.soundEnabled);
            }
          }
          if (next <= 0) {
            finishGame(
              playerColor === 'w' ? 'loss' : 'win',
              'White flagged on time',
              startFenRef.current,
              gameRef.current.history(),
              playerColor
            );
          }
          return next;
        });
      } else {
        setBlackClock((prev) => {
          const next = Math.max(0, prev - dt);
          if (playerColor === 'b' && next > 0 && next <= 10) {
            const bucket = Math.ceil(next);
            if (lastLowTickRef.current !== bucket) {
              lastLowTickRef.current = bucket;
              soundFX.playLowTime(settings.soundEnabled);
            }
          }
          if (next <= 0) {
            finishGame(
              playerColor === 'b' ? 'loss' : 'win',
              'Black flagged on time',
              startFenRef.current,
              gameRef.current.history(),
              playerColor
            );
          }
          return next;
        });
      }
    }, 50);

    return () => clearInterval(id);
  }, [phase, clockRunning, playerColor, finishGame, settings.soundEnabled]);

  const executePlayerMove = useCallback(
    ({ from, to, promotion }) => {
      if (phaseRef.current !== 'live') return false;
      const g = gameRef.current;
      const pColor = playerColorRef.current;
      if (g.turn() !== pColor) return false;

      let played;
      try {
        played = g.move({ from, to, promotion: promotion || 'q' });
      } catch {
        return false;
      }
      if (!played) return false;

      if (activeTimeControl.incSec > 0) {
        if (pColor === 'w') setWhiteClock((c) => c + activeTimeControl.incSec);
        else setBlackClock((c) => c + activeTimeControl.incSec);
      }

      playSoundForMove(played, g.inCheck(), settings.soundEnabled);
      setClockRunning(true);
      setHintArrow([]);
      setFen(g.fen());
      setLastMove({
        from: played.from,
        to: played.to,
        captured: Boolean(played.captured || played.flags?.includes('e')),
      });
      const nextHistory = [...historySansRef.current, played.san];
      historySansRef.current = nextHistory;
      setHistorySans(nextHistory);

      if (g.isCheckmate()) {
        finishGame('win', 'Checkmate! Clean blitz finish', startFenRef.current, nextHistory, pColor);
      } else if (g.isDraw() || g.isStalemate()) {
        finishGame('draw', 'Game drawn (stalemate / insufficient material)', startFenRef.current, nextHistory, pColor);
      }
      return true;
    },
    [activeTimeControl.incSec, settings.soundEnabled, finishGame]
  );

  // Bot move trigger whenever it's the bot's turn + instant premove chain dispatch
  useEffect(() => {
    if (phase !== 'live') return;
    const g = gameRef.current;
    if (g.isGameOver()) return;
    const turn = g.turn();
    if (turn === playerColor) return;

    const delayMs = historySans.length === 0 ? 300 : 340;
    botTimerRef.current = setTimeout(() => {
      const liveGame = gameRef.current;
      if (phaseRef.current !== 'live' || liveGame.isGameOver() || liveGame.turn() === playerColor) {
        return;
      }

      const botRes = getBotMove(liveGame.fen(), tierId);
      if (!botRes) return;

      const played = liveGame.move(botRes.san);
      if (!played) return;

      // Apply increment to bot's side
      if (activeTimeControl.incSec > 0) {
        if (turn === 'w') setWhiteClock((c) => c + activeTimeControl.incSec);
        else setBlackClock((c) => c + activeTimeControl.incSec);
      }

      playSoundForMove(played, liveGame.inCheck(), settings.soundEnabled);
      setClockRunning(true);
      setFen(liveGame.fen());
      setLastMove({
        from: played.from,
        to: played.to,
        captured: Boolean(played.captured || played.flags?.includes('e')),
      });
      const nextHistory = [...historySansRef.current, played.san];
      historySansRef.current = nextHistory;
      setHistorySans(nextHistory);

      if (liveGame.isCheckmate()) {
        finishGame('loss', `${activeTier.name} delivered checkmate`, startFenRef.current, nextHistory, playerColor);
        return;
      }
      if (liveGame.isDraw() || liveGame.isStalemate()) {
        finishGame('draw', 'Game drawn (stalemate / repetition)', startFenRef.current, nextHistory, playerColor);
        return;
      }

      // Execute first queued premove instantaneously at 0.00s clock cost
      if (premoveQueueRef.current.length > 0) {
        isExecutingPremoveRef.current = true;
        premoveExecTimerRef.current = setTimeout(() => {
          if (phaseRef.current !== 'live') {
            isExecutingPremoveRef.current = false;
            return;
          }
          const q = premoveQueueRef.current;
          if (q.length === 0) {
            isExecutingPremoveRef.current = false;
            return;
          }
          const [nextPm, ...rest] = q;
          premoveQueueRef.current = rest;
          setPremoveQueue(rest);

          const ok = executePlayerMove({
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
        }, 24);
      }
    }, delayMs);

    return () => {
      if (botTimerRef.current) clearTimeout(botTimerRef.current);
    };
  }, [
    phase,
    fen,
    playerColor,
    tierId,
    historySans.length,
    activeTimeControl.incSec,
    settings.soundEnabled,
    activeTier.name,
    finishGame,
    executePlayerMove,
  ]);

  const handlePlayerMove = useCallback(
    (moveObj) => {
      executePlayerMove(moveObj);
    },
    [executePlayerMove]
  );

  const handleRequestCoachHint = () => {
    if (phase !== 'live') return;
    const ev = evaluatePosition(fen, 2);
    if (ev.topMoves[0]) {
      setHintArrow([{ from: ev.topMoves[0].from, to: ev.topMoves[0].to, color: 'teal' }]);
    }
  };

  const captures = useMemo(() => computeCaptures(inspectFen || fen), [inspectFen, fen]);
  const currentTurn = useMemo(() => {
    try {
      return new Chess(fen).turn();
    } catch {
      return 'w';
    }
  }, [fen]);

  const topIsBlack = orientation === 'w';
  const topName = topIsBlack
    ? (playerColor === 'b' ? 'You' : `${activeTier.name} (${activeTier.elo})`)
    : (playerColor === 'w' ? 'You' : `${activeTier.name} (${activeTier.elo})`);
  const bottomName = !topIsBlack
    ? (playerColor === 'b' ? 'You' : `${activeTier.name} (${activeTier.elo})`)
    : (playerColor === 'w' ? 'You' : `${activeTier.name} (${activeTier.elo})`);

  const topClock = topIsBlack ? blackClock : whiteClock;
  const bottomClock = topIsBlack ? whiteClock : blackClock;
  const topActive = phase === 'live' && clockRunning && currentTurn === (topIsBlack ? 'b' : 'w');
  const bottomActive = phase === 'live' && clockRunning && currentTurn === (topIsBlack ? 'w' : 'b');

  // Pair move history into rows respecting arbitrary startFen turn & move number
  const moveRows = useMemo(() => {
    const rows = [];
    if (historySans.length === 0) return rows;
    const parts = (startFen || STANDARD_FEN).split(' ');
    const startTurn = parts[1] || 'w';
    let moveNum = parseInt(parts[5], 10) || 1;
    let idx = 0;

    if (startTurn === 'b') {
      rows.push({
        num: moveNum,
        w: '...',
        b: historySans[0],
      });
      moveNum += 1;
      idx = 1;
    }

    for (; idx < historySans.length; idx += 2) {
      rows.push({
        num: moveNum,
        w: historySans[idx],
        b: historySans[idx + 1] || '',
      });
      moveNum += 1;
    }
    return rows;
  }, [historySans, startFen]);

  return (
    <div className="animate-rise">
      <div className="page-header">
        <div className="page-header-copy">
          <span className="eyebrow">Live 3+0 Sparring Arena</span>
          <h1>Blitz Sparring Bot (800–1250 Elo)</h1>
          <p>
            Test Bird’s, Nimzo-Larsen, Alekhine’s, or Owen’s under a real 3-minute blitz clock, then review your key moments afterward.
          </p>
        </div>

        <button
          type="button"
          id="sparring-new-match-btn"
          className="btn btn-primary"
          onClick={() => startNewGame()}
        >
          <Play size={15} /> New {timeControlId} Match
        </button>
      </div>

      <div className="studio-grid">
        {/* Left: Board + Dual Clocks */}
        <div className="board-column">
          <BlitzClock
            name={topName}
            subtitle={topIsBlack ? 'Black' : 'White'}
            seconds={topClock}
            isActive={topActive}
            capturedIcons={topIsBlack ? captures.bCapturedStr : captures.wCapturedStr}
            materialDiff={topIsBlack ? captures.bAdv : captures.wAdv}
          />

          <ChessBoard
            boardId="sparring-board"
            fen={inspectFen || fen}
            orientation={orientation}
            interactive={phase === 'live' && !inspectFen}
            allowedColor={playerColor}
            pieceSet={settings.pieceSet}
            onMove={handlePlayerMove}
            lastMove={inspectFen ? null : lastMove}
            arrows={inspectFen ? inspectArrow : hintArrow}
            allowPremoves={phase === 'live' && !inspectFen}
            premoveQueue={premoveQueue}
            onQueuePremove={handleQueuePremove}
            onClearPremoves={() => clearQueue(false)}
            autoQueen={autoQueen}
            soundEnabled={settings.soundEnabled}
          />

          <BlitzClock
            name={bottomName}
            subtitle={topIsBlack ? 'White' : 'Black'}
            seconds={bottomClock}
            isActive={bottomActive}
            capturedIcons={topIsBlack ? captures.wCapturedStr : captures.bCapturedStr}
            materialDiff={topIsBlack ? captures.wAdv : captures.bAdv}
          />

          {premoveQueue.length > 0 && (
            <div className="premove-queue-bar" id="sparring-premove-bar">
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
                id="sparring-clear-premoves-btn"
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
                id="sparring-flip-btn"
                className="btn btn-sm"
                onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
              >
                <RotateCw size={14} /> Flip
              </button>
              <button
                type="button"
                id="sparring-autoqueen-btn"
                className={`btn btn-sm ${autoQueen ? 'btn-teal' : ''}`}
                onClick={() => setAutoQueen((q) => !q)}
                title="Automatically promote pawns to Queen"
              >
                <Crown size={14} /> Auto-Queen: {autoQueen ? 'ON' : 'OFF'}
              </button>
              {phase === 'live' && (
                <button
                  type="button"
                  id="sparring-hint-btn"
                  className="btn btn-sm"
                  onClick={handleRequestCoachHint}
                >
                  <Sparkles size={14} /> Coach Arrow
                </button>
              )}
            </div>

            <div className="board-controls-group">
              {phase === 'live' ? (
                <button
                  type="button"
                  id="sparring-resign-btn"
                  className="btn btn-sm btn-danger"
                  onClick={() =>
                    finishGame('loss', 'You resigned', startFen, historySans, playerColor)
                  }
                >
                  <Flag size={14} /> Resign
                </button>
              ) : (
                <button
                  type="button"
                  id="sparring-rematch-btn"
                  className="btn btn-sm btn-primary"
                  onClick={() => startNewGame()}
                >
                  <RotateCcw size={14} /> Rematch
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Match Setup, Move Sheet & Post-Game Blitz Report */}
        <div className="panel-column">
          {/* Post-Game Blitz Report */}
          {phase === 'over' && gameOutcome && (
            <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <span
                    className={`tag ${
                      gameOutcome.result === 'win'
                        ? 'tag-teal'
                        : gameOutcome.result === 'loss'
                          ? 'tag-terra'
                          : 'tag-amber'
                    }`}
                  >
                    {gameOutcome.result === 'win' ? 'Victory' : gameOutcome.result === 'loss' ? 'Defeat' : 'Draw'}
                  </span>
                  <h2 style={{ marginTop: 6 }}>{gameOutcome.reason}</h2>
                </div>
                {report && (
                  <div style={{ textAlign: 'right' }}>
                    <div className="stat-value mono">{report.accuracy}%</div>
                    <div className="stat-label">Blitz Accuracy</div>
                  </div>
                )}
              </div>

              {report && (
                <>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    <span className="tag tag-terra">Blunders: <strong className="mono">{report.blunders}</strong></span>
                    <span className="tag tag-amber">Mistakes: <strong className="mono">{report.mistakes}</strong></span>
                    <span className="tag">Inaccuracies: <strong className="mono">{report.inaccuracies}</strong></span>
                  </div>

                  {report.keyMoments.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3>Key Moments to Fix</h3>
                        {inspectFen && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              setInspectFen(null);
                              setInspectArrow([]);
                            }}
                          >
                            Back to Final Board
                          </button>
                        )}
                      </div>
                      {report.keyMoments.map((km, idx) => (
                        <div key={idx} className="card-subtle" style={{ padding: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                          <div style={{ fontSize: '0.84rem' }}>
                            <span className={`tag ${km.label === 'Blunder' ? 'tag-terra' : 'tag-amber'}`} style={{ marginRight: 6 }}>
                              {km.label}
                            </span>
                            Move {km.moveNumber}: played <strong className="mono">{km.playedSan}</strong> · better:{' '}
                            <strong className="mono" style={{ color: 'var(--accent-teal)' }}>{km.bestSan}</strong>
                          </div>
                          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => {
                                setInspectFen(km.fenBefore);
                                setInspectArrow([{ from: km.bestFrom, to: km.bestTo, color: 'teal' }]);
                              }}
                            >
                              Show
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-teal"
                              onClick={() => startNewGame(km.fenBefore, playerColor, `Retry Move ${km.moveNumber}`)}
                            >
                              Retry
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="coach-note is-teal">
                      <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <CheckCircle2 size={15} /> Zero major blunders detected!
                      </strong>
                      <p style={{ fontSize: '0.86rem', marginTop: 3 }}>
                        Try stepping up to the next bird tier or switching openings below.
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Setup Card */}
          <div className="card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Match Setup</h3>
              <span className="tag tag-amber">{startLabel}</span>
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                OPPONENT BOT TIER
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
                {BOT_TIERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    id={`bot-tier-${t.id}`}
                    className={`line-item ${tierId === t.id ? 'is-active' : ''}`}
                    onClick={() => setTierId(t.id)}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{t.name}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>~{t.elo} Elo</div>
                    </div>
                  </button>
                ))}
              </div>
              <p style={{ fontSize: '0.8rem', marginTop: 6 }}>{activeTier.description}</p>
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                STARTING OPENING
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {STARTING_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    id={`sparring-preset-${p.id}`}
                    className={`btn btn-sm ${presetId === p.id ? 'btn-primary' : ''}`}
                    onClick={() => handleSelectPreset(p.id)}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  TIME CONTROL
                </div>
                <div className="segmented" style={{ width: '100%' }}>
                  {TIME_CONTROLS.map((tc) => (
                    <button
                      key={tc.id}
                      type="button"
                      className={`segmented-btn ${timeControlId === tc.id ? 'is-active' : ''}`}
                      style={{ flex: 1, padding: '6px 4px', fontSize: '0.78rem' }}
                      onClick={() => setTimeControlId(tc.id)}
                    >
                      {tc.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  YOUR SIDE
                </div>
                <div className="segmented" style={{ width: '100%' }}>
                  {[
                    { id: 'w', label: 'White' },
                    { id: 'b', label: 'Black' },
                    { id: 'random', label: 'Rand' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`segmented-btn ${sideChoice === s.id ? 'is-active' : ''}`}
                      style={{ flex: 1, padding: '6px 4px', fontSize: '0.78rem' }}
                      onClick={() => setSideChoice(s.id)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Algebraic Move Sheet */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h3>Moves</h3>
              <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {historySans.length} plies
              </span>
            </div>
            <div className="moves-table-scroll">
              {moveRows.length === 0 ? (
                <p style={{ fontSize: '0.84rem', padding: 6 }}>
                  Make your first move on the board—your 3+0 clock starts on move 1.
                </p>
              ) : (
                <div className="moves-grid">
                  {moveRows.map((r) => (
                    <React.Fragment key={r.num}>
                      <span className="move-num">{r.num}.</span>
                      <span className="move-cell">{r.w}</span>
                      <span className="move-cell">{r.b}</span>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Sparring Record */}
          <div className="card-subtle" style={{ padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: '0.88rem' }}>
                <History size={15} /> 3+0 Record
              </span>
              <span className="mono" style={{ fontSize: '0.84rem' }}>
                {state.sparringStats.wins}W · {state.sparringStats.draws}D · {state.sparringStats.losses}L
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
