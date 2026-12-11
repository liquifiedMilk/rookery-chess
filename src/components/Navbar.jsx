import React from 'react';
import {
  Compass,
  BookOpen,
  Zap,
  Swords,
  Timer,
  GraduationCap,
  GitBranch,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  SlidersHorizontal,
} from 'lucide-react';
import { RookeryCrest } from './BirdBadges';

export const NAV_ITEMS = [
  { id: 'home', label: 'Perch', icon: Compass },
  { id: 'openings', label: 'Openings', icon: BookOpen },
  { id: 'tactics', label: 'Tactics', icon: Zap },
  { id: 'sparring', label: '3+0 Bot', icon: Swords },
  { id: 'endgames', label: 'Endgames', icon: Timer },
  { id: 'lessons', label: 'Lessons', icon: GraduationCap },
  { id: 'explorer', label: 'Explorer', icon: GitBranch },
];

export function Navbar({
  activeRoute,
  onNavigate,
  avianElo,
  avianRank,
  settings,
  onUpdateSettings,
  onOpenModal,
}) {
  const isDark = settings.theme === 'dark';

  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          id="nav-brand-home"
          className="brand-btn"
          onClick={() => onNavigate('home')}
        >
          <RookeryCrest size={34} />
          <div className="brand-wordmark">
            <span className="brand-title">ROOKERY</span>
            <span className="brand-sub">3+0 Blitz · 800–1200</span>
          </div>
        </button>

        <nav className="primary-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                id={`nav-${item.id}`}
                className={`nav-link ${active ? 'is-active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            id="btn-avian-rank-modal"
            className="elo-chip"
            onClick={onOpenModal}
            title="View progress, board palette & backup"
          >
            <span className="tag tag-amber" style={{ padding: '2px 7px' }}>
              {avianRank.name}
            </span>
            <span className="mono">{avianElo}</span>
            <span className="elo-chip-label" style={{ color: 'var(--text-muted)', fontSize: '0.74rem' }}>
              Elo
            </span>
          </button>

          <button
            type="button"
            id="btn-toggle-theme"
            className="btn btn-icon btn-ghost"
            onClick={() => onUpdateSettings({ theme: isDark ? 'light' : 'dark' })}
            aria-label={isDark ? 'Switch to Field Guide Light theme' : 'Switch to Nocturnal Owl Dark theme'}
            title={isDark ? 'Field Guide Light' : 'Nocturnal Owl Dark'}
          >
            {isDark ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            type="button"
            id="btn-toggle-sound"
            className="btn btn-icon btn-ghost"
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            aria-label={settings.soundEnabled ? 'Mute chess sounds' : 'Unmute chess sounds'}
            title={settings.soundEnabled ? 'Sound On' : 'Sound Muted'}
          >
            {settings.soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>

          <button
            type="button"
            id="btn-open-settings"
            className="btn btn-icon"
            onClick={onOpenModal}
            aria-label="Board themes and progress backup"
            title="Board Themes & Backup"
          >
            <SlidersHorizontal size={16} />
          </button>
        </div>
      </div>

      <nav className="mobile-nav-wrap" aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              id={`mobile-nav-${item.id}`}
              className={`nav-link ${active ? 'is-active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <Icon size={14} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
