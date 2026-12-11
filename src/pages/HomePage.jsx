import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Zap,
  Swords,
  Timer,
  GraduationCap,
  GitBranch,
  CheckCircle2,
  Circle,
  Clock,
} from 'lucide-react';
import { OPENINGS } from '../data/openings';
import { getOpeningMastery } from '../hooks/useProgress';
import { OpeningBirdBadge } from '../components/BirdBadges';
import rookeryEmblemImg from '../assets/rookery-emblem.jpg?inline';
import birdOpeningsPlateImg from '../assets/bird-openings-plate.jpg?inline';

export function HomePage({
  state,
  avianElo,
  avianRank,
  todayWarmup,
  onNavigate,
  onMarkWarmup,
  onStartOpeningDrill,
  onSparFromPosition,
}) {
  const warmupItems = [
    {
      key: 'openingDrill',
      label: 'Complete 1 Opening Drill (Bird, Nimzo-Larsen, Alekhine, or Owen’s)',
      actionLabel: 'Drill',
      onGo: () => onNavigate('openings'),
    },
    {
      key: 'tactics',
      label: 'Solve a 3-Minute Tactics Rush or Pattern Puzzle',
      actionLabel: 'Tactics',
      onGo: () => onNavigate('tactics'),
    },
    {
      key: 'endgame',
      label: 'Clear 1 Strict Endgame Sprint (1s–35s)',
      actionLabel: 'Sprint',
      onGo: () => onNavigate('endgames'),
    },
    {
      key: 'sparring',
      label: 'Play a 3+0 Blitz Game vs Sparrow–Peregrine Bot',
      actionLabel: 'Spar 3+0',
      onGo: () => onNavigate('sparring'),
    },
  ];

  const warmupDoneCount = warmupItems.filter((w) => Boolean(todayWarmup[w.key])).length;

  return (
    <div className="animate-rise">
      {/* Editorial Hero */}
      <section className="card hero-section">
        <div className="hero-copy">
          <span className="eyebrow">Avian Field Guide to 3+0 Blitz · 800–1200 Elo</span>
          <h1>Sharpen Your 3-Minute Blitz Instincts.</h1>
          <p className="hero-lead">
            Skip bloated grandmaster theory. Build a practical, surprise-filled 3+0 blitz repertoire around{' '}
            <strong>Bird’s Opening</strong>, <strong>Nimzo-Larsen</strong>, <strong>Alekhine’s Defense</strong>, and{' '}
            <strong>Owen’s Defense</strong>—backed by fast tactics, time-trouble endgames, and tunable sparring bots.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              id="hero-cta-openings"
              className="btn btn-primary"
              onClick={() => onNavigate('openings')}
            >
              <BookOpen size={16} />
              Start Opening Drills
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              id="hero-cta-sparring"
              className="btn btn-teal"
              onClick={() =>
                onSparFromPosition(
                  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
                  'w',
                  "Bird's Opening (1. f4)",
                  ['f4']
                )
              }
            >
              <Swords size={16} />
              Play 3+0 Bird’s vs Bot
            </button>
            <button
              type="button"
              id="hero-cta-tactics"
              className="btn"
              onClick={() => onNavigate('tactics')}
            >
              <Zap size={16} />
              3-Min Tactics Rush
            </button>
          </div>

          <div className="hero-stats-row">
            <div className="stat-cell">
              <span className="stat-value mono">{avianElo}</span>
              <span className="stat-label">{avianRank.name} Readiness ({avianRank.badge})</span>
            </div>
            <div className="stat-cell">
              <span className="stat-value mono">{state.tacticsStats.solvedIds.length}/36</span>
              <span className="stat-label">Blitz Tactics Solved</span>
            </div>
            <div className="stat-cell">
              <span className="stat-value mono">{state.tacticsStats.rushBestScore}</span>
              <span className="stat-label">Best 3-Min Rush Score</span>
            </div>
          </div>
        </div>

        <div className="hero-illustration">
          <img
            src={rookeryEmblemImg}
            alt="Archival ornithological illustration of a raven and peregrine falcon beside a carved walnut chess rook and brass blitz clock"
          />
        </div>
      </section>

      {/* 4 Signature Openings Strip */}
      <div className="section-head">
        <div>
          <span className="eyebrow">Signature Flank &amp; Hypermodern Repertoire</span>
          <h2 style={{ marginTop: 4 }}>Your 4 Core Blitz Openings</h2>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => onNavigate('explorer')}>
          <GitBranch size={14} /> Open Repertoire Tree
        </button>
      </div>

      <section className="openings-showcase-grid" aria-label="Four core blitz openings">
        {OPENINGS.map((op) => {
          const stats = getOpeningMastery(op.id, state.openingStats);
          return (
            <div key={op.id} className="card opening-card">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="opening-card-top">
                  <OpeningBirdBadge openingId={op.id} size={38} />
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <span className={`tag ${op.side === 'w' ? 'tag-white' : 'tag-black'}`}>
                      {op.side === 'w' ? 'White' : 'Black'}
                    </span>
                    <span className="opening-moves-pill">{op.firstMoveLabel}</span>
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-amber-ink)' }}>
                    {op.avianTitle} · {op.eco}
                  </div>
                  <h3 style={{ marginTop: 2 }}>{op.name}</h3>
                  <p style={{ fontSize: '0.86rem', marginTop: 6 }}>{op.summary}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border-subtle)' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 5 }}>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                      {stats.dueCount > 0 ? `${stats.dueCount} lines due` : 'All 6 lines fresh'}
                    </span>
                    <span className="mono" style={{ fontWeight: 700 }}>{stats.mastery}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${stats.mastery}%` }} />
                  </div>
                </div>

                <button
                  type="button"
                  id={`home-drill-${op.id}`}
                  className="btn btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => onStartOpeningDrill(op.id)}
                >
                  Practice 6 Lines <ArrowRight size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {/* Field Plate & Daily 5-Min Blitz Warmup */}
      <section className="card plate-feature">
        <div className="plate-img-wrap">
          <img
            src={birdOpeningsPlateImg}
            alt="Natural history field plate of Heron, Kingfisher, Peregrine Falcon, and Barn Owl paired with wooden Staunton chess pieces"
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <div>
              <span className="eyebrow"><Clock size={13} /> Daily 5-Minute Flight Plan</span>
              <h2 style={{ marginTop: 4 }}>Today’s Blitz Warmup</h2>
            </div>
            <span className="tag tag-teal mono">{warmupDoneCount}/4 done</span>
          </div>

          <p style={{ fontSize: '0.9rem' }}>
            The fastest way from 800 to 1200 in 3+0 isn’t memorizing move 18—it’s cutting 1-move blunders, knowing your first 6 moves on autopilot, and converting endgames before flagging.
          </p>

          <div className="warmup-list">
            {warmupItems.map((item) => {
              const checked = Boolean(todayWarmup[item.key]);
              return (
                <div key={item.key} className="warmup-item">
                  <button
                    type="button"
                    className="warmup-check-btn"
                    onClick={() => onMarkWarmup(item.key, !checked)}
                    aria-pressed={checked}
                  >
                    {checked ? (
                      <CheckCircle2 size={18} color="var(--accent-teal)" />
                    ) : (
                      <Circle size={18} color="var(--text-muted)" />
                    )}
                    <span style={{ textDecoration: checked ? 'line-through' : 'none', opacity: checked ? 0.7 : 1 }}>
                      {item.label}
                    </span>
                  </button>
                  <button type="button" className="btn btn-sm" onClick={item.onGo}>
                    {item.actionLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full Training Arena Modules */}
      <div className="section-head">
        <div>
          <span className="eyebrow">Complete 800–1200 Blitz Academy</span>
          <h2 style={{ marginTop: 4 }}>Training Grounds</h2>
        </div>
      </div>

      <section className="modules-grid">
        <button type="button" id="tile-tactics" className="card module-tile" onClick={() => onNavigate('tactics')}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="tag tag-amber"><Zap size={13} /> 3-Min Rush &amp; Studio</span>
              <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>36 Puzzles</span>
            </div>
            <h3>Blitz Tactics &amp; Opening Traps</h3>
            <p style={{ fontSize: '0.87rem' }}>
              Spot loose pieces, knight forks, back-rank mates, and real traps straight out of Bird, Nimzo-Larsen, Alekhine, and Owen’s.
            </p>
          </div>
          <span className="eyebrow" style={{ marginTop: 6 }}>Enter Tactics <ArrowRight size={13} /></span>
        </button>

        <button type="button" id="tile-sparring" className="card module-tile" onClick={() => onNavigate('sparring')}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="tag tag-teal"><Swords size={13} /> 3+0 Live Clock</span>
              <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>800–1250 Bot</span>
            </div>
            <h3>3+0 Blitz Sparring Bot</h3>
            <p style={{ fontSize: '0.87rem' }}>
              Play full 3+0 games or start directly in your 4 openings against Sparrow, Starling, Kestrel, or Peregrine—with instant post-game blunder review.
            </p>
          </div>
          <span className="eyebrow" style={{ marginTop: 6 }}>Launch Match <ArrowRight size={13} /></span>
        </button>

        <button type="button" id="tile-endgames" className="card module-tile" onClick={() => onNavigate('endgames')}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="tag tag-terra"><Timer size={13} /> Time Trouble</span>
              <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>12 Sprints</span>
            </div>
            <h3>Endgame &amp; Flagging Sprints</h3>
            <p style={{ fontSize: '0.87rem' }}>
              Convert two-rook ladders, Queen boxes, opposition pawns, and back-rank mates under a ticking 20–45 second clock without stalemating.
            </p>
          </div>
          <span className="eyebrow" style={{ marginTop: 6 }}>Run Sprints <ArrowRight size={13} /></span>
        </button>

        <button type="button" id="tile-lessons" className="card module-tile" onClick={() => onNavigate('lessons')}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="tag tag-amber"><GraduationCap size={13} /> Habits &amp; Blunders</span>
              <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>8 Lessons · 10 Traps</span>
            </div>
            <h3>800–1200 Curriculum &amp; Blunder Clinic</h3>
            <p style={{ fontSize: '0.87rem' }}>
              Interactive board lessons on clock management, the 3-second CCA check, simplifying ahead, plus a 10-position Blunder Clinic.
            </p>
          </div>
          <span className="eyebrow" style={{ marginTop: 6 }}>Study Lessons <ArrowRight size={13} /></span>
        </button>

        <button type="button" id="tile-explorer" className="card module-tile" onClick={() => onNavigate('explorer')}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="tag tag-teal"><GitBranch size={13} /> Eval &amp; Threats</span>
              <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Interactive Tree</span>
            </div>
            <h3>Repertoire Explorer &amp; Sandbox</h3>
            <p style={{ fontSize: '0.87rem' }}>
              Explore branching lines visually with a live evaluation bar, candidate arrows, immediate opponent threat warnings, and FEN/PGN tools.
            </p>
          </div>
          <span className="eyebrow" style={{ marginTop: 6 }}>Open Explorer <ArrowRight size={13} /></span>
        </button>

        <button type="button" id="tile-openings-all" className="card module-tile" onClick={() => onNavigate('openings')}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="tag"><BookOpen size={13} /> Spaced Repetition</span>
              <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>24 Lines</span>
            </div>
            <h3>Opening Speed-Drills</h3>
            <p style={{ fontSize: '0.87rem' }}>
              Practice Guided Study, Memory Recall Drill, or 60-Second Speed Recall across every variation of the four avian openings.
            </p>
          </div>
          <span className="eyebrow" style={{ marginTop: 6 }}>Open Studio <ArrowRight size={13} /></span>
        </button>
      </section>
    </div>
  );
}
