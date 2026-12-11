import React, { useState, useMemo, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';
import {
  RotateCw,
  Undo2,
  RotateCcw,
  Swords,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
  GitBranch,
} from 'lucide-react';
import { OPENINGS, buildOpeningTree } from '../data/openings';
import { evaluatePosition, findImmediateThreats } from '../engine/analyzer';
import { ChessBoard } from '../components/ChessBoard';
import { EvalBar } from '../components/EvalBar';
import { OpeningBirdBadge } from '../components/BirdBadges';
import { playSoundForMove } from '../utils/sound';

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function ExplorerPage({ settings, onSparFromPosition }) {
  const [selectedOpeningId, setSelectedOpeningId] = useState('bird');
  const [fen, setFen] = useState(START_FEN);
  const [historySans, setHistorySans] = useState([]);
  const [lastMove, setLastMove] = useState(null);
  const [orientation, setOrientation] = useState('w');

  const [showEngineArrows, setShowEngineArrows] = useState(true);
  const [showThreats, setShowThreats] = useState(true);
  const [fenInput, setFenInput] = useState(START_FEN);
  const [fenError, setFenError] = useState('');
  const [copiedFlag, setCopiedFlag] = useState('');

  const gameRef = useRef(new Chess());

  const activeOpening = useMemo(
    () => OPENINGS.find((o) => o.id === selectedOpeningId) || OPENINGS[0],
    [selectedOpeningId]
  );

  const treeRoot = useMemo(() => buildOpeningTree(selectedOpeningId), [selectedOpeningId]);

  // Walk repertoire tree along current historySans
  const activeTreeNode = useMemo(() => {
    if (!treeRoot) return null;
    let cursor = treeRoot;
    for (const san of historySans) {
      const next = cursor.children.find((c) => c.san === san);
      if (!next) return null;
      cursor = next;
    }
    return cursor;
  }, [treeRoot, historySans]);

  // Live Position Eval & Threats
  const evaluation = useMemo(() => evaluatePosition(fen, 2), [fen]);
  const threats = useMemo(() => (showThreats ? findImmediateThreats(fen) : []), [fen, showThreats]);

  const syncFromGame = useCallback((g) => {
    const nextFen = g.fen();
    const hist = g.history({ verbose: true });
    const last = hist.length > 0 ? hist[hist.length - 1] : null;
    setFen(nextFen);
    setFenInput(nextFen);
    setFenError('');
    setHistorySans(g.history());
    setLastMove(
      last
        ? {
            from: last.from,
            to: last.to,
            captured: Boolean(last.captured || last.flags?.includes('e')),
          }
        : null
    );
  }, []);

  const handleSelectOpening = (op) => {
    setSelectedOpeningId(op.id);
    setOrientation(op.side);
    const g = new Chess();
    // Auto-play the defining first move (or 1. e4 + reply for Black openings) so tree sits right at signature position
    if (op.id === 'bird') g.move('f4');
    else if (op.id === 'nimzo-larsen') g.move('b3');
    else if (op.id === 'alekhine') {
      g.move('e4');
      g.move('Nf6');
    } else if (op.id === 'owens') {
      g.move('e4');
      g.move('b6');
    }
    gameRef.current = g;
    syncFromGame(g);
  };

  const handleMove = useCallback(
    ({ from, to, promotion }) => {
      const g = gameRef.current;
      let played;
      try {
        played = g.move({ from, to, promotion: promotion || 'q' });
      } catch {
        return;
      }
      if (!played) return;
      playSoundForMove(played, g.inCheck(), settings.soundEnabled);
      syncFromGame(g);
    },
    [settings.soundEnabled, syncFromGame]
  );

  const handlePlaySan = (san) => {
    const g = gameRef.current;
    try {
      const played = g.move(san);
      if (played) {
        playSoundForMove(played, g.inCheck(), settings.soundEnabled);
        syncFromGame(g);
      }
    } catch {
      // ignore
    }
  };

  const handleUndo = () => {
    const g = gameRef.current;
    g.undo();
    syncFromGame(g);
  };

  const handleReset = () => {
    const g = new Chess();
    gameRef.current = g;
    syncFromGame(g);
  };

  const handleLoadFen = (e) => {
    e.preventDefault();
    try {
      const g = new Chess(fenInput.trim());
      gameRef.current = g;
      syncFromGame(g);
    } catch {
      setFenError('Invalid FEN string—check piece counts and turn field.');
    }
  };

  const handleCopy = (label, text) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedFlag(label);
    setTimeout(() => setCopiedFlag(''), 1600);
  };

  const boardArrows = useMemo(() => {
    const arr = [];
    if (showEngineArrows) {
      if (evaluation.topMoves[0]) {
        arr.push({ from: evaluation.topMoves[0].from, to: evaluation.topMoves[0].to, color: 'teal' });
      }
      if (evaluation.topMoves[1]) {
        arr.push({ from: evaluation.topMoves[1].from, to: evaluation.topMoves[1].to, color: 'slate' });
      }
    }
    if (showThreats) {
      for (const t of threats) {
        arr.push({ from: t.from, to: t.to, color: t.color });
      }
    }
    if (activeTreeNode?.arrows) {
      for (const a of activeTreeNode.arrows) {
        arr.push(a);
      }
    }
    return arr;
  }, [showEngineArrows, showThreats, evaluation.topMoves, threats, activeTreeNode]);

  const moveRows = useMemo(() => {
    const rows = [];
    for (let i = 0; i < historySans.length; i += 2) {
      rows.push({ num: Math.floor(i / 2) + 1, w: historySans[i], b: historySans[i + 1] || '' });
    }
    return rows;
  }, [historySans]);

  return (
    <div className="animate-rise">
      <div className="page-header">
        <div className="page-header-copy">
          <span className="eyebrow">Branching Repertoire Tree &amp; Analysis Sandbox</span>
          <h1>Repertoire Explorer &amp; Threat Radar</h1>
          <p>
            Walk every branch of Bird’s, Nimzo-Larsen, Alekhine’s, and Owen’s, test sidelines freely, spot hanging-piece threats, and right-click to draw your own arrows.
          </p>
        </div>

        <button
          type="button"
          id="explorer-spar-btn"
          className="btn btn-teal"
          onClick={() => onSparFromPosition(fen, orientation, `Explorer: ${activeOpening.name}`)}
        >
          <Swords size={15} /> Spar 3+0 From Here
        </button>
      </div>

      {/* Opening Switcher Strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
        {OPENINGS.map((op) => {
          const active = op.id === selectedOpeningId;
          return (
            <button
              key={op.id}
              type="button"
              id={`explorer-op-${op.id}`}
              className={`btn btn-sm ${active ? 'btn-primary' : ''}`}
              onClick={() => handleSelectOpening(op)}
            >
              <OpeningBirdBadge openingId={op.id} size={20} />
              <span>{op.name}</span>
              <span className="mono" style={{ opacity: 0.78 }}>{op.firstMoveLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="studio-grid-wide">
        {/* Left Sidebar: Repertoire Tree Branches */}
        <aside className="card tree-sidebar" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <GitBranch size={16} color="var(--accent-amber-ink)" />
            <h3>{activeOpening.name} Tree</h3>
          </div>

          {activeTreeNode ? (
            <>
              <div className="coach-note">
                <strong style={{ display: 'block', fontSize: '0.82rem', marginBottom: 3 }}>
                  {activeTreeNode.ply === 0 ? 'Starting Position' : `After ${activeTreeNode.san}`}
                </strong>
                <p style={{ fontSize: '0.84rem' }}>{activeTreeNode.comment}</p>
                {activeTreeNode.lineNames?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                    {activeTreeNode.lineNames.map((ln) => (
                      <span key={ln} className="tag" style={{ fontSize: '0.68rem', padding: '2px 6px' }}>
                        {ln}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  REPERTOIRE CONTINUATIONS ({activeTreeNode.children.length})
                </div>
                {activeTreeNode.children.length > 0 ? (
                  <div className="tree-branch-list">
                    {activeTreeNode.children.map((child) => (
                      <button
                        key={child.id}
                        type="button"
                        id={`tree-branch-${child.san}`}
                        className="tree-node-btn"
                        onClick={() => handlePlaySan(child.san)}
                      >
                        <strong className="mono" style={{ fontSize: '0.88rem' }}>{child.san}</strong>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {child.lineNames[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.82rem' }}>
                    End of curated repertoire line. Continue playing freely or click Spar 3+0!
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="coach-note is-teal">
              <strong style={{ display: 'block', fontSize: '0.82rem', marginBottom: 3 }}>Off-Book / Sideline</strong>
              <p style={{ fontSize: '0.84rem' }}>
                You stepped outside the 24 curated lines. Use the Engine Eval bar and Threat Radar to evaluate this position!
              </p>
            </div>
          )}
        </aside>

        {/* Center Column: EvalBar + ChessBoard */}
        <div className="board-column">
          <ChessBoard
            boardId="explorer-board"
            fen={fen}
            orientation={orientation}
            interactive={true}
            allowedColor="both"
            pieceSet={settings.pieceSet}
            onMove={handleMove}
            lastMove={lastMove}
            arrows={boardArrows}
            allowAnnotations={true}
            soundEnabled={settings.soundEnabled}
            rightSlot={
              <EvalBar
                scoreCp={evaluation.scoreCp}
                label={evaluation.label}
                orientation={orientation}
              />
            }
          />

          <div className="board-controls">
            <div className="board-controls-group">
              <button type="button" id="explorer-undo-btn" className="btn btn-sm" onClick={handleUndo} disabled={historySans.length === 0}>
                <Undo2 size={14} /> Undo
              </button>
              <button type="button" id="explorer-reset-btn" className="btn btn-sm" onClick={handleReset}>
                <RotateCcw size={14} /> Reset
              </button>
              <button
                type="button"
                id="explorer-flip-btn"
                className="btn btn-sm"
                onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}
              >
                <RotateCw size={14} /> Flip
              </button>
            </div>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Right-click drag to draw arrows
            </span>
          </div>
        </div>

        {/* Right Column: Engine Candidates, Threat Radar, PGN/FEN */}
        <div className="panel-column">
          <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Engine &amp; Threat Radar</h3>
              <span className="tag tag-amber mono">Eval {evaluation.label}</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                id="toggle-engine-arrows"
                className={`btn btn-sm ${showEngineArrows ? 'btn-teal' : ''}`}
                onClick={() => setShowEngineArrows((v) => !v)}
              >
                <Sparkles size={14} /> {showEngineArrows ? 'Best Arrows On' : 'Best Arrows Off'}
              </button>
              <button
                type="button"
                id="toggle-threat-arrows"
                className={`btn btn-sm ${showThreats ? 'btn-danger' : ''}`}
                onClick={() => setShowThreats((v) => !v)}
              >
                <AlertTriangle size={14} /> {showThreats ? 'Threats On' : 'Threats Off'}
              </button>
            </div>

            {/* Candidate Moves */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                TOP CANDIDATES
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {evaluation.topMoves.map((cm) => {
                  const cpStr = Math.abs(cm.scoreCp) > 50000
                    ? (cm.scoreCp > 0 ? '+M' : '-M')
                    : `${cm.scoreCp >= 0 ? '+' : ''}${(cm.scoreCp / 100).toFixed(1)}`;
                  return (
                    <button
                      key={cm.san}
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handlePlaySan(cm.san)}
                    >
                      <strong className="mono">{cm.san}</strong>
                      <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {cpStr}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Opponent Threats */}
            {showThreats && (
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>
                  OPPONENT IMMEDIATE THREATS
                </div>
                {threats.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {threats.map((t, i) => (
                      <div key={i} className="tag tag-terra" style={{ justifyContent: 'space-between' }}>
                        <span>{t.label}</span>
                        <span className="mono">{t.from}→{t.to}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '0.82rem' }}>No immediate hanging-piece captures or checks detected.</p>
                )}
              </div>
            )}
          </div>

          {/* Moves List & FEN/PGN */}
          <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>Line Notation</h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => handleCopy('pgn', gameRef.current.pgn())}
              >
                {copiedFlag === 'pgn' ? <Check size={13} /> : <Copy size={13} />} Copy PGN
              </button>
            </div>

            <div className="moves-table-scroll" style={{ maxHeight: 150 }}>
              {moveRows.length === 0 ? (
                <p style={{ fontSize: '0.82rem', padding: 4 }}>Starting position — play moves on the board or click tree branches.</p>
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

            <form onSubmit={handleLoadFen} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="explorer-fen-input" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                POSITION FEN
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  id="explorer-fen-input"
                  type="text"
                  className="mono"
                  value={fenInput}
                  onChange={(e) => setFenInput(e.target.value)}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '6px 9px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-strong)',
                    background: 'var(--bg-surface)',
                    fontSize: '0.76rem',
                  }}
                />
                <button type="submit" className="btn btn-sm">Load</button>
                <button
                  type="button"
                  className="btn btn-sm btn-icon"
                  onClick={() => handleCopy('fen', fen)}
                  aria-label="Copy FEN"
                  title="Copy FEN"
                >
                  {copiedFlag === 'fen' ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
              {fenError && <span style={{ fontSize: '0.78rem', color: 'var(--accent-terra)' }}>{fenError}</span>}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
