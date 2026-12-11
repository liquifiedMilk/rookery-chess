import React, { useState, useRef } from 'react';
import { X, Download, Upload, RotateCcw, Check } from 'lucide-react';
import { OPENINGS } from '../data/openings';
import { getOpeningMastery } from '../hooks/useProgress';

const BOARD_PALETTES = [
  { id: 'walnut', name: 'Woodpecker Walnut', light: '#ECDCC3', dark: '#966242' },
  { id: 'kingfisher', name: 'Kingfisher Club', light: '#EEEADF', dark: '#5E7F69' },
  { id: 'slate', name: 'Peregrine Slate', light: '#E4E2DC', dark: '#5D6973' },
  { id: 'cedar', name: 'Kestrel Cedar', light: '#E2C8A5', dark: '#7F4F36' },
];

export function ProgressModal({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  state,
  avianElo,
  avianRank,
  onExportJson,
  onImportJson,
  onResetProgress,
}) {
  const [importStatus, setImportStatus] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleDownloadBackup = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rookery-blitz-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setImportStatus({ ok: true, msg: 'Progress exported to JSON file.' });
  };

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = onImportJson(String(reader.result || ''));
      if (res.ok) {
        setImportStatus({ ok: true, msg: 'Progress restored successfully.' });
      } else {
        setImportStatus({ ok: false, msg: res.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Studio Preferences and Progress">
      <div className="modal-card animate-rise" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow">Club Studio &amp; Backup</span>
            <h2 style={{ marginTop: 4 }}>Board Craft &amp; Blitz Readiness</h2>
          </div>
          <button type="button" id="btn-close-modal" className="btn btn-icon" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Elo Summary */}
          <div className="card-subtle" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Current Avian Readiness</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span className="stat-value mono">{avianElo}</span>
                <span className="tag tag-amber">{avianRank.name} ({avianRank.badge})</span>
              </div>
              <p style={{ fontSize: '0.84rem', marginTop: 2 }}>{avianRank.tagline}</p>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <div>Tactics solved: <strong className="mono">{state.tacticsStats.solvedIds.length}/36</strong></div>
              <div>Rush PB: <strong className="mono">{state.tacticsStats.rushBestScore}</strong></div>
              <div>3+0 wins: <strong className="mono">{state.sparringStats.wins}</strong></div>
            </div>
          </div>

          {/* 4 Openings Mastery */}
          <div>
            <h3 style={{ marginBottom: 8 }}>4-Opening Repertoire Mastery</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
              {OPENINGS.map((op) => {
                const stats = getOpeningMastery(op.id, state.openingStats);
                return (
                  <div key={op.id} className="card-subtle" style={{ padding: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600 }}>
                      <span>{op.name}</span>
                      <span className="mono">{stats.mastery}%</span>
                    </div>
                    <div className="progress-track" style={{ marginTop: 6 }}>
                      <div className="progress-fill" style={{ width: `${stats.mastery}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Board Theme Swatches */}
          <div>
            <h3 style={{ marginBottom: 8 }}>Board Palette</h3>
            <div className="swatch-grid">
              {BOARD_PALETTES.map((pal) => {
                const active = settings.boardTheme === pal.id;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    id={`swatch-board-${pal.id}`}
                    className={`swatch-btn ${active ? 'is-active' : ''}`}
                    onClick={() => onUpdateSettings({ boardTheme: pal.id })}
                  >
                    <span className="swatch-preview" aria-hidden="true">
                      <span style={{ background: pal.light }} />
                      <span style={{ background: pal.dark }} />
                      <span style={{ background: pal.dark }} />
                      <span style={{ background: pal.light }} />
                    </span>
                    <span style={{ fontSize: '0.86rem', fontWeight: 600, flex: 1 }}>{pal.name}</span>
                    {active && <Check size={15} color="var(--accent-amber-ink)" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme + Piece Set */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
            <div>
              <h3 style={{ marginBottom: 8 }}>Color Theme</h3>
              <div className="segmented" style={{ width: '100%' }}>
                <button
                  type="button"
                  id="modal-theme-light"
                  className={`segmented-btn ${settings.theme === 'light' ? 'is-active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                >
                  Field Guide
                </button>
                <button
                  type="button"
                  id="modal-theme-dark"
                  className={`segmented-btn ${settings.theme === 'dark' ? 'is-active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                >
                  Nocturnal Owl
                </button>
              </div>
            </div>

            <div>
              <h3 style={{ marginBottom: 8 }}>Piece Style</h3>
              <div className="segmented" style={{ width: '100%' }}>
                <button
                  type="button"
                  id="modal-piece-rookery"
                  className={`segmented-btn ${settings.pieceSet === 'rookery' ? 'is-active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onUpdateSettings({ pieceSet: 'rookery' })}
                >
                  Rookery Crest
                </button>
                <button
                  type="button"
                  id="modal-piece-staunton"
                  className={`segmented-btn ${settings.pieceSet === 'staunton' ? 'is-active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => onUpdateSettings({ pieceSet: 'staunton' })}
                >
                  Staunton
                </button>
              </div>
            </div>
          </div>

          {/* Export / Import / Reset */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 14 }}>
            <h3 style={{ marginBottom: 8 }}>Progress Backup</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" id="btn-export-progress" className="btn btn-sm" onClick={handleDownloadBackup}>
                <Download size={14} /> Export JSON
              </button>
              <button type="button" id="btn-import-progress" className="btn btn-sm" onClick={() => fileInputRef.current?.click()}>
                <Upload size={14} /> Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={handleFileImport}
              />
              {!confirmReset ? (
                <button type="button" id="btn-reset-progress" className="btn btn-sm btn-danger" onClick={() => setConfirmReset(true)}>
                  <RotateCcw size={14} /> Reset Stats
                </button>
              ) : (
                <button
                  type="button"
                  id="btn-confirm-reset"
                  className="btn btn-sm btn-danger"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    setImportStatus({ ok: true, msg: 'All training stats cleared cleanly.' });
                  }}
                >
                  Confirm Reset?
                </button>
              )}
            </div>
            {importStatus && (
              <p
                style={{
                  marginTop: 8,
                  fontSize: '0.84rem',
                  color: importStatus.ok ? 'var(--accent-teal)' : 'var(--accent-terra)',
                  fontWeight: 600,
                }}
              >
                {importStatus.msg}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
