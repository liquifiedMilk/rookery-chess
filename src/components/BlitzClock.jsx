import React from 'react';

export function formatClock(totalSeconds, { showTenthsUnder = 10 } = {}) {
  const val = Math.max(0, Number(totalSeconds) || 0);
  if (val < showTenthsUnder) {
    const tenthsTotal = Math.floor(val * 10 + 1e-6);
    const totalWhole = Math.floor(tenthsTotal / 10);
    const tenth = tenthsTotal % 10;
    const mins = Math.floor(totalWhole / 60);
    const rem = totalWhole % 60;
    return `${mins}:${String(rem).padStart(2, '0')}.${tenth}`;
  }
  const sec = Math.ceil(val);
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function BlitzClock({
  name,
  subtitle,
  seconds,
  isActive = false,
  capturedIcons = '',
  materialDiff = 0,
}) {
  const isLow = isActive && seconds <= 10;

  return (
    <div className="clock-strip">
      <div className="clock-player-meta">
        <div style={{ minWidth: 0 }}>
          <div className="clock-name">{name}</div>
          <div className="clock-captures">
            {subtitle && <span>{subtitle}</span>}
            {capturedIcons && <span className="mono">{capturedIcons}</span>}
            {materialDiff > 0 && (
              <span className="tag tag-amber" style={{ padding: '1px 6px', fontSize: '0.7rem' }}>
                +{materialDiff}
              </span>
            )}
          </div>
        </div>
      </div>
      <div
        className={`clock-time ${isActive ? 'is-active' : ''} ${isLow ? 'is-low' : ''}`}
        aria-live="off"
      >
        {formatClock(seconds)}
      </div>
    </div>
  );
}
