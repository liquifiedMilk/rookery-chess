import React, { useState, useEffect, useCallback } from 'react';
import { Navbar, NAV_ITEMS } from './components/Navbar';
import { ProgressModal } from './components/ProgressModal';
import { HomePage } from './pages/HomePage';
import { OpeningsPage } from './pages/OpeningsPage';
import { TacticsPage } from './pages/TacticsPage';
import { SparringPage } from './pages/SparringPage';
import { EndgamePage } from './pages/EndgamePage';
import { LessonsPage } from './pages/LessonsPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { useProgress } from './hooks/useProgress';

const VALID_ROUTES = new Set(NAV_ITEMS.map((item) => item.id));

function readHashRoute() {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  return VALID_ROUTES.has(raw) ? raw : 'home';
}

export default function App() {
  const [route, setRoute] = useState(readHashRoute);
  const [openingFocusId, setOpeningFocusId] = useState('bird');
  const [sparringCustomStart, setSparringCustomStart] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    state,
    settings,
    avianElo,
    avianRank,
    todayWarmup,
    updateSettings,
    markWarmupTask,
    recordOpeningDrill,
    recordTacticResult,
    recordRushScore,
    recordSparringGame,
    recordEndgameAttempt,
    recordLessonComplete,
    recordClinicSolve,
    exportProgressJson,
    importProgressJson,
    resetProgress,
  } = useProgress();

  const navigate = useCallback((nextRoute) => {
    const clean = VALID_ROUTES.has(nextRoute) ? nextRoute : 'home';
    setRoute(clean);
    if (typeof window !== 'undefined') {
      window.location.hash = `#${clean}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(readHashRoute());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleStartOpeningDrill = useCallback(
    (openingId) => {
      setOpeningFocusId(openingId);
      navigate('openings');
    },
    [navigate]
  );

  const handleSparFromPosition = useCallback(
    (fen, side = 'w', label = 'Custom Position', initialMoves = []) => {
      setSparringCustomStart({
        fen: fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        side,
        label,
        initialMoves,
        ts: Date.now(),
      });
      navigate('sparring');
    },
    [navigate]
  );

  return (
    <div className="app-shell">
      <Navbar
        activeRoute={route}
        onNavigate={navigate}
        avianElo={avianElo}
        avianRank={avianRank}
        settings={settings}
        onUpdateSettings={updateSettings}
        onOpenModal={() => setModalOpen(true)}
      />

      <main className="main-content">
        <div className="container">
          {route === 'home' && (
            <HomePage
              state={state}
              avianElo={avianElo}
              avianRank={avianRank}
              todayWarmup={todayWarmup}
              onNavigate={navigate}
              onMarkWarmup={markWarmupTask}
              onStartOpeningDrill={handleStartOpeningDrill}
              onSparFromPosition={handleSparFromPosition}
            />
          )}

          {route === 'openings' && (
            <OpeningsPage
              initialOpeningId={openingFocusId}
              state={state}
              settings={settings}
              onRecordDrill={recordOpeningDrill}
              onSparFromPosition={handleSparFromPosition}
            />
          )}

          {route === 'tactics' && (
            <TacticsPage
              state={state}
              settings={settings}
              onRecordTactic={recordTacticResult}
              onRecordRush={recordRushScore}
            />
          )}

          {route === 'sparring' && (
            <SparringPage
              customStart={sparringCustomStart}
              state={state}
              settings={settings}
              onRecordGame={recordSparringGame}
            />
          )}

          {route === 'endgames' && (
            <EndgamePage
              state={state}
              settings={settings}
              onRecordEndgame={recordEndgameAttempt}
            />
          )}

          {route === 'lessons' && (
            <LessonsPage
              state={state}
              settings={settings}
              onCompleteLesson={recordLessonComplete}
              onSolveClinic={recordClinicSolve}
            />
          )}

          {route === 'explorer' && (
            <ExplorerPage
              settings={settings}
              onSparFromPosition={handleSparFromPosition}
            />
          )}
        </div>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>
            <strong>ROOKERY</strong> — 3+0 Blitz Chess Academy · Bird (1. f4), Nimzo-Larsen (1. b3), Alekhine (1. e4 Nf6), Owen’s (1. e4 b6)
          </span>
          <span>All progress saved locally in browser storage · Export anytime</span>
        </div>
      </footer>

      <ProgressModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        state={state}
        avianElo={avianElo}
        avianRank={avianRank}
        onExportJson={exportProgressJson}
        onImportJson={importProgressJson}
        onResetProgress={resetProgress}
      />
    </div>
  );
}
