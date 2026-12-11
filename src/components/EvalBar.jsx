import React from 'react';

export function EvalBar({ scoreCp = 0, label = '0.0', orientation = 'w' }) {
  // Convert centipawns to White percentage (clamped 5% to 95%)
  const clamped = Math.max(-900, Math.min(900, scoreCp));
  // Smooth sigmoid-like mapping
  const whiteRatio = Math.abs(scoreCp) > 50000
    ? (scoreCp > 0 ? 100 : 0)
    : Math.round(50 + 44 * (2 / (1 + Math.exp(-0.004 * clamped)) - 1));

  const whiteBottomPct = Math.max(4, Math.min(96, whiteRatio));
  const whiteAdv = scoreCp >= 0;

  return (
    <div
      className="eval-bar-wrap"
      aria-label={`Position evaluation ${label}`}
      style={{
        flexDirection: orientation === 'w' ? 'column' : 'column-reverse',
        justifyContent: 'flex-end',
      }}
    >
      <div
        className="eval-bar-white"
        style={{ height: `${whiteBottomPct}%` }}
      />
      <span
        className={`eval-bar-label ${whiteAdv ? 'is-white-adv' : 'is-black-adv'}`}
        style={
          orientation === 'b'
            ? { top: whiteAdv ? '4px' : 'auto', bottom: whiteAdv ? 'auto' : '4px' }
            : undefined
        }
      >
        {label}
      </span>
    </div>
  );
}
