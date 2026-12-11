import React, { useState, useMemo, useRef, useEffect, useCallback, useLayoutEffect } from 'react';
import { Chess } from 'chess.js';
import { ChessPiece } from './ChessPiece';
import { buildProjectedPieceMap, getPremoveTargets, MAX_PREMOVES } from '../utils/premove';
import { soundFX, unlockAudio } from '../utils/sound';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

const ARROW_COLORS = {
  amber: '#D4821A',
  teal: '#2D7D67',
  terra: '#C9442E',
  slate: '#4B657C',
};

function squareToGridCoords(sq, orientation) {
  const fileIdx = sq.charCodeAt(0) - 97; // a=0..h=7
  const rankNum = Number(sq[1]); // 1..8
  if (orientation === 'w') {
    return { col: fileIdx, row: 8 - rankNum };
  }
  return { col: 7 - fileIdx, row: rankNum - 1 };
}

function buildArrowGeometry(from, to, orientation) {
  const start = squareToGridCoords(from, orientation);
  const end = squareToGridCoords(to, orientation);
  const x1 = start.col * 100 + 50;
  const y1 = start.row * 100 + 50;
  const x2 = end.col * 100 + 50;
  const y2 = end.row * 100 + 50;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const shortenEnd = 22;
  const startOffset = 14;

  return {
    sx: x1 + ux * startOffset,
    sy: y1 + uy * startOffset,
    ex: x2 - ux * shortenEnd,
    ey: y2 - uy * shortenEnd,
    ux,
    uy,
    tipX: x2 - ux * 6,
    tipY: y2 - uy * 6,
  };
}

export function ChessBoard({
  fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  orientation = 'w',
  interactive = true,
  allowedColor = 'both', // 'w' | 'b' | 'both'
  pieceSet = 'rookery',
  onMove, // ({ from, to, promotion }) => boolean | void
  lastMove = null, // { from, to, captured? }
  arrows = [], // [{ from, to, color }]
  hintSquares = null, // { from, to }
  feedback = null, // { square, status: 'good' | 'bad' }
  allowAnnotations = false,
  allowPremoves = false,
  premoveQueue = [], // [{ from, to, promotion? }]
  onQueuePremove = null, // ({ from, to, promotion }) => void
  onClearPremoves = null, // () => void
  autoQueen = false,
  soundEnabled = true,
  boardId = 'rookery-board',
  rightSlot = null, // Optional EvalBar rendered cleanly beside board
}) {
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [hoveredSquare, setHoveredSquare] = useState(null);
  const [pendingPromotion, setPendingPromotion] = useState(null); // { from, to, color }
  const [dragVisual, setDragVisual] = useState(null); // { from, piece, active, overSq, isPremove, size }
  const [userArrows, setUserArrows] = useState([]);
  const [userHighlights, setUserHighlights] = useState([]);
  const [moveAnimSeq, setMoveAnimSeq] = useState(0);

  const dragRef = useRef(null); // Mutable high-freq drag tracking
  const dragGhostRef = useRef(null);
  const latestPointerPosRef = useRef({ x: 0, y: 0 });
  const rightClickOriginRef = useRef(null);
  const gridRef = useRef(null);
  const skipNextGlideRef = useRef(false);
  const prevLastMoveRef = useRef(null);

  const game = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const turn = game.turn();
  const isCheck = game.inCheck();
  const isPremoveMode = allowPremoves && interactive && allowedColor !== 'both' && turn !== allowedColor;

  // Map square -> piece code ('wP', 'bK', etc.) and locate checked king square
  const { pieceMap, checkSquare } = useMemo(() => {
    const map = {};
    let kingInCheckSq = null;
    const board = game.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = board[r][c];
        if (!cell) continue;
        const sq = `${FILES[c]}${8 - r}`;
        map[sq] = `${cell.color}${cell.type.toUpperCase()}`;
        if (isCheck && cell.type === 'k' && cell.color === turn) {
          kingInCheckSq = sq;
        }
      }
    }
    return { pieceMap: map, checkSquare: kingInCheckSq };
  }, [game, isCheck, turn]);

  // Projected board state when premoves are queued
  const { displayPieceMap, premoveFromSet, premoveToOrderMap } = useMemo(() => {
    if (!allowPremoves || !premoveQueue || premoveQueue.length === 0) {
      return {
        displayPieceMap: pieceMap,
        premoveFromSet: new Set(),
        premoveToOrderMap: new Map(),
      };
    }
    const { pieceMap: projected } = buildProjectedPieceMap(fen, premoveQueue);
    const fromSet = new Set();
    const toMap = new Map();
    premoveQueue.forEach((pm, idx) => {
      fromSet.add(pm.from);
      const existing = toMap.get(pm.to) || [];
      existing.push(idx + 1);
      toMap.set(pm.to, existing);
    });
    return {
      displayPieceMap: projected,
      premoveFromSet: fromSet,
      premoveToOrderMap: toMap,
    };
  }, [allowPremoves, premoveQueue, fen, pieceMap]);

  // When FEN changes externally: clear transient UI except preserve active mid-drag if piece still exists
  useEffect(() => {
    setPendingPromotion(null);
    setUserArrows([]);
    setUserHighlights([]);
    if (!dragRef.current) {
      setSelectedSquare(null);
    } else {
      const fromSq = dragRef.current.from;
      const livePiece = displayPieceMap[fromSq];
      if (!livePiece || livePiece[0] !== dragRef.current.piece[0]) {
        dragRef.current = null;
        setDragVisual(null);
        setSelectedSquare(null);
      } else {
        dragRef.current.piece = livePiece;
        dragRef.current.isPremove = isPremoveMode;
        setDragVisual((prev) =>
          prev ? { ...prev, piece: livePiece, isPremove: isPremoveMode } : null
        );
      }
    }
  }, [fen, displayPieceMap, isPremoveMode]);

  // Trigger FLIP glide counter whenever lastMove changes (unless user just dragged-and-dropped it)
  useEffect(() => {
    const key = lastMove ? `${lastMove.from}-${lastMove.to}-${fen}` : null;
    if (key && key !== prevLastMoveRef.current) {
      prevLastMoveRef.current = key;
      if (skipNextGlideRef.current) {
        skipNextGlideRef.current = false;
      } else {
        setMoveAnimSeq((n) => n + 1);
      }
    } else if (!key) {
      prevLastMoveRef.current = null;
    }
  }, [lastMove, fen]);

  // Check control per square (handles both live turn & multi-premove projected turn)
  const canControlSquare = useCallback(
    (sq) => {
      if (!interactive || !sq) return false;
      if (isPremoveMode) {
        const pCode = displayPieceMap[sq];
        return Boolean(pCode && pCode[0] === allowedColor);
      }
      const pCode = pieceMap[sq];
      if (!pCode) return false;
      if (pCode[0] !== turn) return false;
      if (allowedColor !== 'both' && pCode[0] !== allowedColor) return false;
      return true;
    },
    [interactive, isPremoveMode, displayPieceMap, allowedColor, pieceMap, turn]
  );

  // Shared helper to compute legal or premove targets for any origin square
  const getTargetsForOrigin = useCallback(
    (originSq) => {
      if (!originSq || !interactive) return new Map();
      if (isPremoveMode) {
        const pmMap = getPremoveTargets(fen, premoveQueue, originSq, allowedColor);
        const res = new Map();
        pmMap.forEach((v, sq) => {
          res.set(sq, { ...v, isPremove: true });
        });
        return res;
      }
      const pCode = pieceMap[originSq];
      if (!pCode || pCode[0] !== turn || (allowedColor !== 'both' && pCode[0] !== allowedColor)) {
        return new Map();
      }
      const moves = game.moves({ square: originSq, verbose: true });
      const targetMap = new Map();
      for (const m of moves) {
        if (!targetMap.has(m.to)) {
          targetMap.set(m.to, {
            isCapture: Boolean(m.captured || m.flags?.includes('e')),
            isPromotion: Boolean(m.promotion),
            isPremove: false,
          });
        }
      }
      return targetMap;
    },
    [interactive, isPremoveMode, fen, premoveQueue, allowedColor, pieceMap, turn, game]
  );

  const activeOrigin = dragVisual?.active ? dragVisual.from : selectedSquare;

  const activeTargets = useMemo(
    () => getTargetsForOrigin(activeOrigin),
    [getTargetsForOrigin, activeOrigin]
  );

  // Hover legal-square indicators when pointer hovers a controllable piece (never clashing with active drag)
  const hoverTargets = useMemo(() => {
    if (!interactive || dragVisual?.active || !hoveredSquare) return new Map();
    if (hoveredSquare === activeOrigin) return new Map();
    if (!canControlSquare(hoveredSquare)) return new Map();
    return getTargetsForOrigin(hoveredSquare);
  }, [interactive, dragVisual?.active, hoveredSquare, activeOrigin, canControlSquare, getTargetsForOrigin]);

  const submitOrQueueMove = useCallback(
    (from, to) => {
      if (!interactive) return;
      if (isPremoveMode) {
        if (!onQueuePremove) return;
        const targets = getPremoveTargets(fen, premoveQueue, from, allowedColor);
        const info = targets.get(to);
        if (!info) return;
        if (premoveQueue.length >= MAX_PREMOVES) {
          soundFX.playError(soundEnabled);
          return;
        }
        setSelectedSquare(null);
        onQueuePremove({
          from,
          to,
          promotion: info.isPromotion ? 'q' : undefined,
        });
        return;
      }

      if (!onMove) return;
      const legal = game.moves({ square: from, verbose: true }).filter((m) => m.to === to);
      if (legal.length === 0) return;
      if (legal.some((m) => m.promotion)) {
        if (autoQueen) {
          setSelectedSquare(null);
          onMove({ from, to, promotion: 'q' });
          return;
        }
        setPendingPromotion({ from, to, color: turn });
        setSelectedSquare(null);
        return;
      }
      setSelectedSquare(null);
      onMove({ from, to });
    },
    [
      interactive,
      isPremoveMode,
      onQueuePremove,
      fen,
      premoveQueue,
      allowedColor,
      soundEnabled,
      onMove,
      game,
      autoQueen,
      turn,
    ]
  );

  const clientToSquare = useCallback(
    (clientX, clientY) => {
      const gridEl = gridRef.current;
      if (!gridEl) return null;
      const rect = gridEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return null;
      }
      const col = Math.min(7, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * 8)));
      const row = Math.min(7, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * 8)));
      const file = orientation === 'w' ? FILES[col] : FILES[7 - col];
      const rank = orientation === 'w' ? RANKS[row] : RANKS[7 - row];
      return `${file}${rank}`;
    },
    [orientation]
  );

  // Position ghost immediately on first active render so there is no (0,0) frame flash
  useLayoutEffect(() => {
    if (dragVisual?.active && dragGhostRef.current) {
      const { x, y } = latestPointerPosRef.current;
      dragGhostRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -52%) scale(1.12)`;
    }
  }, [dragVisual?.active]);

  // Pointer down handles instant move on destination AND immediate selection/drag start
  const handleSquarePointerDown = (e, sq) => {
    if (e.button === 2) {
      if (allowPremoves && premoveQueue && premoveQueue.length > 0) {
        onClearPremoves?.();
        return;
      }
      if (allowAnnotations) {
        rightClickOriginRef.current = sq;
      }
      return;
    }

    if (e.button !== 0 || !interactive) return;
    unlockAudio();

    if (userArrows.length > 0 || userHighlights.length > 0) {
      setUserArrows([]);
      setUserHighlights([]);
    }

    // Immediate move / premove queue on clicking a legal target square (no wait for pointerup)
    if (selectedSquare && selectedSquare !== sq && activeTargets.has(sq)) {
      submitOrQueueMove(selectedSquare, sq);
      return;
    }

    if (canControlSquare(sq)) {
      const wasSelected = selectedSquare === sq;
      const pCode = isPremoveMode ? displayPieceMap[sq] : pieceMap[sq];
      const sqSize = gridRef.current ? Math.round(gridRef.current.getBoundingClientRect().width / 8) : 58;
      setSelectedSquare(sq);
      if (!wasSelected) {
        soundFX.playPickup(soundEnabled);
      }
      latestPointerPosRef.current = { x: e.clientX, y: e.clientY };
      dragRef.current = {
        from: sq,
        piece: pCode,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        wasSelected,
        isPremove: isPremoveMode,
        size: sqSize,
      };
      return;
    }

    setSelectedSquare(null);
    if (isPremoveMode && premoveQueue && premoveQueue.length > 0) {
      onClearPremoves?.();
    }
  };

  // Global move & release tracking during active pointer gesture
  useEffect(() => {
    const handleMove = (e) => {
      const d = dragRef.current;
      if (!d) return;
      latestPointerPosRef.current = { x: e.clientX, y: e.clientY };

      if (!d.active) {
        const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
        if (dist < 3) return;
        d.active = true;
        const overSq = clientToSquare(e.clientX, e.clientY);
        setDragVisual({
          from: d.from,
          piece: d.piece,
          active: true,
          overSq,
          isPremove: d.isPremove,
          size: d.size,
        });
      } else {
        if (dragGhostRef.current) {
          dragGhostRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -52%) scale(1.12)`;
        }
        const overSq = clientToSquare(e.clientX, e.clientY);
        setDragVisual((prev) => {
          if (!prev || prev.overSq === overSq) return prev;
          return { ...prev, overSq };
        });
      }
    };

    const handleUp = (e) => {
      if (e.button === 2 && allowAnnotations && rightClickOriginRef.current) {
        const orig = rightClickOriginRef.current;
        rightClickOriginRef.current = null;
        const dropSq = clientToSquare(e.clientX, e.clientY);
        if (dropSq) {
          if (orig === dropSq) {
            setUserHighlights((prev) =>
              prev.includes(dropSq) ? prev.filter((item) => item !== dropSq) : [...prev, dropSq]
            );
          } else {
            setUserArrows((prev) => {
              const exists = prev.some((a) => a.from === orig && a.to === dropSq);
              return exists
                ? prev.filter((a) => !(a.from === orig && a.to === dropSq))
                : [...prev, { from: orig, to: dropSq, color: 'amber' }];
            });
          }
        }
      }

      const d = dragRef.current;
      if (!d) return;
      dragRef.current = null;

      if (d.active) {
        const targetSq = clientToSquare(e.clientX, e.clientY);
        const currentTargets = getTargetsForOrigin(d.from);
        if (targetSq && targetSq !== d.from && currentTargets.has(targetSq)) {
          skipNextGlideRef.current = true;
          submitOrQueueMove(d.from, targetSq);
        } else if (targetSq !== d.from) {
          setSelectedSquare(null);
        }
      } else if (d.wasSelected) {
        // Clicked already-selected piece without dragging -> deselect
        setSelectedSquare(null);
      }

      setDragVisual(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [allowAnnotations, clientToSquare, getTargetsForOrigin, submitOrQueueMove]);

  // Keyboard accessibility & programmatic .click() support (e.detail === 0 avoids double firing with pointerdown)
  const handleSquareClick = useCallback(
    (e, sq) => {
      if (!interactive || e.detail !== 0) return;
      if (selectedSquare && selectedSquare !== sq && activeTargets.has(sq)) {
        submitOrQueueMove(selectedSquare, sq);
        return;
      }
      if (selectedSquare === sq) {
        setSelectedSquare(null);
      } else if (canControlSquare(sq)) {
        setSelectedSquare(sq);
      } else {
        setSelectedSquare(null);
      }
    },
    [interactive, selectedSquare, activeTargets, submitOrQueueMove, canControlSquare]
  );

  const handleContextMenu = (e) => {
    if (allowAnnotations || allowPremoves) {
      e.preventDefault();
    }
  };

  // Precompute glide vector if lastMove is animated
  const glideStyle = useMemo(() => {
    if (!lastMove || !lastMove.from || !lastMove.to || moveAnimSeq === 0) return null;
    const fromC = squareToGridCoords(lastMove.from, orientation);
    const toC = squareToGridCoords(lastMove.to, orientation);
    const dxPct = ((fromC.col - toC.col) * 119.05).toFixed(2) + '%';
    const dyPct = ((fromC.row - toC.row) * 119.05).toFixed(2) + '%';
    return { '--glide-x': dxPct, '--glide-y': dyPct };
  }, [lastMove, orientation, moveAnimSeq]);

  const orderedFiles = orientation === 'w' ? FILES : [...FILES].reverse();
  const orderedRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();
  const premoveArrows = useMemo(
    () => (allowPremoves && premoveQueue ? premoveQueue.map((pm) => ({ from: pm.from, to: pm.to, color: 'terra' })) : []),
    [allowPremoves, premoveQueue]
  );
  const combinedArrows = [...arrows, ...premoveArrows, ...userArrows];

  return (
    <div className="board-stage">
      {rightSlot}
      <div
        id={boardId}
        className="chessboard-frame"
        onContextMenu={handleContextMenu}
      >
        <div
          ref={gridRef}
          className="chessboard-grid"
          role="grid"
          aria-label="Interactive chessboard"
          onPointerLeave={() => setHoveredSquare(null)}
        >
          {orderedRanks.map((rank, rowIdx) =>
            orderedFiles.map((file, colIdx) => {
              const sq = `${file}${rank}`;
              const fileNum = file.charCodeAt(0) - 97;
              const rankNum = Number(rank);
              const isLight = (fileNum + rankNum) % 2 === 1;
              const pieceCode = displayPieceMap[sq];
              const activeTarget = activeTargets.get(sq);
              const hoverTarget = !activeTarget ? hoverTargets.get(sq) : null;

              const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
              const isSelected = selectedSquare === sq;
              const isHoveredPiece =
                !dragVisual?.active && hoveredSquare === sq && canControlSquare(sq);
              const isDragOver =
                dragVisual?.active &&
                dragVisual.overSq === sq &&
                dragVisual.from !== sq &&
                activeTargets.has(sq);

              const premoveOrders = premoveToOrderMap.get(sq);
              const isPremoveFrom = premoveFromSet.has(sq);
              const isPremoveTo = Boolean(premoveOrders && premoveOrders.length > 0);
              const isInCheckSq = checkSquare === sq;
              const isAnnotated = userHighlights.includes(sq);
              const isHintFrom = hintSquares?.from === sq;
              const isHintTo = hintSquares?.to === sq;
              const isFeedback = feedback?.square === sq;

              const classes = [
                'board-square',
                isLight ? 'is-light' : 'is-dark',
                isLast ? 'is-last-move' : '',
                isSelected ? 'is-selected' : '',
                (isSelected || isHoveredPiece) && isPremoveMode ? 'is-premove-mode' : '',
                isHoveredPiece ? 'is-hovered-piece' : '',
                isDragOver ? (isPremoveMode ? 'is-drag-over-premove' : 'is-drag-over') : '',
                isPremoveFrom ? 'is-premove-from' : '',
                isPremoveTo ? 'is-premove-to' : '',
                isInCheckSq ? 'is-in-check' : '',
                isAnnotated ? 'is-annotated' : '',
                isHintFrom ? 'is-hint-from' : '',
                isHintTo ? 'is-hint-to' : '',
                isFeedback && feedback.status === 'good' ? 'is-feedback-good' : '',
                isFeedback && feedback.status === 'bad' ? 'is-feedback-bad' : '',
              ]
                .filter(Boolean)
                .join(' ');

              const showRankLabel = colIdx === 0;
              const showFileLabel = rowIdx === 7;
              const isDragOrigin = dragVisual?.active && dragVisual.from === sq;
              const shouldGlide =
                Boolean(glideStyle) &&
                lastMove?.to === sq &&
                !isDragOrigin &&
                !(isPremoveTo || isPremoveFrom);
              const showCaptureBurst =
                Boolean(lastMove?.captured) && lastMove?.to === sq && moveAnimSeq > 0;

              return (
                <button
                  key={sq}
                  type="button"
                  id={`${boardId}-sq-${sq}`}
                  data-square={sq}
                  data-piece={pieceCode || ''}
                  className={classes}
                  aria-label={`Square ${sq}${pieceCode ? ` ${pieceCode}` : ''}`}
                  onClick={(e) => handleSquareClick(e, sq)}
                  onPointerDown={(e) => handleSquarePointerDown(e, sq)}
                  onPointerEnter={() => setHoveredSquare(sq)}
                >
                  {showRankLabel && <span className="sq-coord-rank">{rank}</span>}
                  {showFileLabel && <span className="sq-coord-file">{file}</span>}

                  {pieceCode && (
                    <div
                      key={shouldGlide ? `glide-${moveAnimSeq}` : 'static'}
                      className={`piece-wrap ${isDragOrigin ? 'is-dragging-origin' : ''} ${
                        isPremoveTo ? 'is-premove-ghost' : ''
                      } ${shouldGlide ? 'is-gliding' : ''}`}
                      style={{
                        cursor: canControlSquare(sq) ? 'grab' : 'pointer',
                        ...(shouldGlide ? glideStyle : {}),
                      }}
                    >
                      <ChessPiece piece={pieceCode} pieceSet={pieceSet} />
                    </div>
                  )}

                  {activeTarget && !activeTarget.isCapture && (
                    <span className={activeTarget.isPremove ? 'premove-dot' : 'legal-dot'} />
                  )}
                  {activeTarget && activeTarget.isCapture && (
                    <span
                      className={activeTarget.isPremove ? 'premove-capture-ring' : 'legal-capture-ring'}
                    />
                  )}

                  {hoverTarget && !hoverTarget.isCapture && (
                    <span
                      className={hoverTarget.isPremove ? 'premove-dot is-hover' : 'legal-dot is-hover'}
                    />
                  )}
                  {hoverTarget && hoverTarget.isCapture && (
                    <span
                      className={
                        hoverTarget.isPremove
                          ? 'premove-capture-ring is-hover'
                          : 'legal-capture-ring is-hover'
                      }
                    />
                  )}

                  {showCaptureBurst && <span key={`burst-${moveAnimSeq}`} className="capture-burst-ring" />}

                  {premoveOrders && (
                    <span className="premove-order-badge" title={`Queued premove #${premoveOrders.join(',')}`}>
                      {premoveOrders.join(',')}
                    </span>
                  )}

                  {isFeedback && (
                    <span className={`sq-badge ${feedback.status}`}>
                      {feedback.status === 'good' ? '✓' : '✕'}
                    </span>
                  )}
                </button>
              );
            })
          )}

          {/* SVG Arrow Overlay */}
          {combinedArrows.length > 0 && (
            <svg className="board-arrows-svg" viewBox="0 0 800 800" aria-hidden="true">
              {combinedArrows.map((arrow, idx) => {
                if (!arrow.from || !arrow.to) return null;
                const g = buildArrowGeometry(arrow.from, arrow.to, orientation);
                const strokeColor = ARROW_COLORS[arrow.color] || ARROW_COLORS.amber;
                const headSize = 24;
                const perpX = -g.uy;
                const perpY = g.ux;
                const baseLeftX = g.tipX - g.ux * headSize + perpX * (headSize * 0.62);
                const baseLeftY = g.tipY - g.uy * headSize + perpY * (headSize * 0.62);
                const baseRightX = g.tipX - g.ux * headSize - perpX * (headSize * 0.62);
                const baseRightY = g.tipY - g.uy * headSize - perpY * (headSize * 0.62);

                return (
                  <g
                    key={`${arrow.from}-${arrow.to}-${idx}`}
                    opacity={arrow.color === 'terra' ? '0.68' : '0.86'}
                  >
                    <line
                      x1={g.sx}
                      y1={g.sy}
                      x2={g.ex}
                      y2={g.ey}
                      stroke={strokeColor}
                      strokeWidth="13"
                      strokeLinecap="round"
                    />
                    <polygon
                      points={`${g.tipX},${g.tipY} ${baseLeftX},${baseLeftY} ${baseRightX},${baseRightY}`}
                      fill={strokeColor}
                    />
                  </g>
                );
              })}
            </svg>
          )}

          {/* Promotion Modal */}
          {pendingPromotion && (
            <div className="promotion-overlay">
              <div className="promotion-card">
                <span className="eyebrow">Choose Promotion</span>
                <div className="promotion-options">
                  {['q', 'r', 'b', 'n'].map((p) => (
                    <button
                      key={p}
                      type="button"
                      id={`${boardId}-promo-${p}`}
                      className="promotion-btn"
                      aria-label={`Promote to ${p}`}
                      onClick={() => {
                        const { from, to } = pendingPromotion;
                        setPendingPromotion(null);
                        onMove?.({ from, to, promotion: p });
                      }}
                    >
                      <ChessPiece
                        piece={`${pendingPromotion.color}${p.toUpperCase()}`}
                        pieceSet={pieceSet}
                        size="42px"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating GPU Drag Ghost */}
      {dragVisual?.active && (
        <div
          ref={dragGhostRef}
          className="drag-ghost-piece"
          style={{
            width: dragVisual.size || 58,
            height: dragVisual.size || 58,
          }}
        >
          <ChessPiece piece={dragVisual.piece} pieceSet={pieceSet} />
        </div>
      )}
    </div>
  );
}
