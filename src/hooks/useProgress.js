import { useState, useEffect, useCallback, useMemo } from 'react';
import { OPENINGS } from '../data/openings';

const STORAGE_KEY = 'rookery_chess_state_v1';

export const AVIAN_RANKS = [
  { id: 'sparrow', name: 'Sparrow', minElo: 800, badge: '800–899', tagline: 'Building sight for loose pieces' },
  { id: 'starling', name: 'Starling', minElo: 900, badge: '900–999', tagline: 'Spotting forks & opening traps' },
  { id: 'kestrel', name: 'Kestrel', minElo: 1000, badge: '1000–1099', tagline: 'Sharp flanks & steady 3+0 clock' },
  { id: 'merlin', name: 'Merlin', minElo: 1100, badge: '1100–1199', tagline: 'Punishing blunders under 30s' },
  { id: 'peregrine', name: 'Peregrine', minElo: 1200, badge: '1200+', tagline: 'Blitz precision & hypermodern flow' },
];

export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createInitialState() {
  return {
    version: 1,
    settings: {
      theme: 'light',
      boardTheme: 'walnut',
      pieceSet: 'rookery',
      soundEnabled: true,
    },
    openingStats: {}, // { [lineId]: { attempts, perfectRuns, mastery, lastPracticed, nextReviewAt } }
    tacticsStats: {
      solvedIds: [],
      rushBestScore: 0,
      rushHistory: [],
      totalSolved: 0,
      totalAttempted: 0,
      currentStreak: 0,
      bestStreak: 0,
    },
    sparringStats: {
      gamesPlayed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      recentGames: [], // max 15
    },
    endgameStats: {}, // { [drillId]: { cleared, bestTimeRemaining, attempts } }
    lessonStats: {
      completedLessonIds: [],
      solvedClinicIds: [],
    },
    dailyWarmup: {}, // { [YYYY-MM-DD]: { openingDrill: bool, tactics: bool, endgame: bool, sparring: bool } }
  };
}

function loadInitialState() {
  const base = createInitialState();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      openingStats: parsed.openingStats || {},
      tacticsStats: { ...base.tacticsStats, ...(parsed.tacticsStats || {}) },
      sparringStats: { ...base.sparringStats, ...(parsed.sparringStats || {}) },
      endgameStats: parsed.endgameStats || {},
      lessonStats: { ...base.lessonStats, ...(parsed.lessonStats || {}) },
      dailyWarmup: parsed.dailyWarmup || {},
    };
  } catch {
    return base;
  }
}

export function computeAvianElo(state) {
  const allLineIds = OPENINGS.flatMap((o) => o.lines.map((l) => l.id));
  const totalLines = allLineIds.length || 24;
  const masterySum = allLineIds.reduce((sum, id) => sum + (state.openingStats[id]?.mastery || 0), 0);
  const avgOpeningMastery = masterySum / totalLines; // 0..100

  const solvedTacticsCount = Math.min(36, state.tacticsStats.solvedIds.length);
  const rushBonus = Math.min(40, (state.tacticsStats.rushBestScore || 0) * 3);
  const endgameCleared = Object.values(state.endgameStats).filter((e) => e?.cleared).length;
  const lessonsDone = (state.lessonStats.completedLessonIds?.length || 0) + (state.lessonStats.solvedClinicIds?.length || 0);
  const winPoints = Math.min(60, (state.sparringStats.wins || 0) * 12 + (state.sparringStats.draws || 0) * 4);

  const score =
    800 +
    Math.round(avgOpeningMastery * 1.45) +
    Math.round((solvedTacticsCount / 36) * 110) +
    rushBonus +
    Math.min(75, endgameCleared * 7) +
    Math.min(80, lessonsDone * 5) +
    winPoints;

  return Math.max(800, Math.min(1250, score));
}

export function getAvianRank(elo) {
  let rank = AVIAN_RANKS[0];
  for (const r of AVIAN_RANKS) {
    if (elo >= r.minElo) rank = r;
  }
  return rank;
}

export function getOpeningMastery(openingId, openingStats) {
  const op = OPENINGS.find((o) => o.id === openingId);
  if (!op || !op.lines.length) return { mastery: 0, dueCount: 0, masteredLines: 0 };
  const now = Date.now();
  let sum = 0;
  let dueCount = 0;
  let masteredLines = 0;
  for (const line of op.lines) {
    const stat = openingStats[line.id];
    const m = stat?.mastery || 0;
    sum += m;
    if (m >= 80) masteredLines += 1;
    if (stat && stat.nextReviewAt && stat.nextReviewAt <= now) {
      dueCount += 1;
    } else if (!stat) {
      dueCount += 1;
    }
  }
  return {
    mastery: Math.round(sum / op.lines.length),
    dueCount,
    masteredLines,
  };
}

export function useProgress() {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Apply theme & board attributes to root <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-theme', state.settings.theme);
    document.documentElement.setAttribute('data-board', state.settings.boardTheme);
  }, [state.settings.theme, state.settings.boardTheme]);

  const updateSettings = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const markWarmupTask = useCallback((taskKey, value = true) => {
    const today = getTodayKey();
    setState((prev) => ({
      ...prev,
      dailyWarmup: {
        ...prev.dailyWarmup,
        [today]: {
          ...(prev.dailyWarmup[today] || {}),
          [taskKey]: value,
        },
      },
    }));
  }, []);

  const recordOpeningDrill = useCallback((lineId, { mistakes = 0, usedHint = false, speedBonus = false } = {}) => {
    const now = Date.now();
    const today = getTodayKey();
    setState((prev) => {
      const existing = prev.openingStats[lineId] || {
        attempts: 0,
        perfectRuns: 0,
        mastery: 0,
        lastPracticed: null,
        nextReviewAt: null,
      };
      const isPerfect = mistakes === 0 && !usedHint;
      const gain = isPerfect ? (speedBonus ? 38 : 34) : mistakes <= 1 ? 18 : 8;
      const nextMastery = Math.min(100, Math.max(existing.mastery, 0) + gain);
      const nextPerfect = existing.perfectRuns + (isPerfect ? 1 : 0);
      // Spaced repetition interval: 4h -> 1d -> 3d -> 7d
      const intervalHours = nextMastery >= 90 ? 168 : nextMastery >= 70 ? 72 : nextMastery >= 40 ? 24 : 4;
      const nextReviewAt = now + intervalHours * 60 * 60 * 1000;

      return {
        ...prev,
        openingStats: {
          ...prev.openingStats,
          [lineId]: {
            attempts: existing.attempts + 1,
            perfectRuns: nextPerfect,
            mastery: nextMastery,
            lastPracticed: now,
            nextReviewAt,
          },
        },
        dailyWarmup: {
          ...prev.dailyWarmup,
          [today]: { ...(prev.dailyWarmup[today] || {}), openingDrill: true },
        },
      };
    });
  }, []);

  const recordTacticResult = useCallback((puzzleId, solved) => {
    const today = getTodayKey();
    setState((prev) => {
      const prevT = prev.tacticsStats;
      const solvedSet = new Set(prevT.solvedIds || []);
      if (solved && puzzleId) solvedSet.add(puzzleId);
      const nextStreak = solved ? (prevT.currentStreak || 0) + 1 : 0;
      const bestStreak = Math.max(prevT.bestStreak || 0, nextStreak);
      return {
        ...prev,
        tacticsStats: {
          ...prevT,
          solvedIds: Array.from(solvedSet),
          totalSolved: (prevT.totalSolved || 0) + (solved ? 1 : 0),
          totalAttempted: (prevT.totalAttempted || 0) + 1,
          currentStreak: nextStreak,
          bestStreak,
        },
        dailyWarmup: solved
          ? {
              ...prev.dailyWarmup,
              [today]: { ...(prev.dailyWarmup[today] || {}), tactics: true },
            }
          : prev.dailyWarmup,
      };
    });
  }, []);

  const recordRushScore = useCallback((score, accuracyPct) => {
    setState((prev) => {
      const prevT = prev.tacticsStats;
      const entry = { score, accuracyPct, date: Date.now() };
      return {
        ...prev,
        tacticsStats: {
          ...prevT,
          rushBestScore: Math.max(prevT.rushBestScore || 0, score),
          rushHistory: [entry, ...(prevT.rushHistory || [])].slice(0, 12),
        },
      };
    });
  }, []);

  const recordSparringGame = useCallback((gameSummary) => {
    const today = getTodayKey();
    setState((prev) => {
      const sp = prev.sparringStats;
      const isWin = gameSummary.result === 'win';
      const isDraw = gameSummary.result === 'draw';
      const isLoss = gameSummary.result === 'loss';
      return {
        ...prev,
        sparringStats: {
          gamesPlayed: (sp.gamesPlayed || 0) + 1,
          wins: (sp.wins || 0) + (isWin ? 1 : 0),
          draws: (sp.draws || 0) + (isDraw ? 1 : 0),
          losses: (sp.losses || 0) + (isLoss ? 1 : 0),
          recentGames: [
            { ...gameSummary, date: Date.now() },
            ...(sp.recentGames || []),
          ].slice(0, 15),
        },
        dailyWarmup: {
          ...prev.dailyWarmup,
          [today]: { ...(prev.dailyWarmup[today] || {}), sparring: true },
        },
      };
    });
  }, []);

  const recordEndgameAttempt = useCallback((drillId, cleared, timeRemaining = 0) => {
    const today = getTodayKey();
    setState((prev) => {
      const existing = prev.endgameStats[drillId] || { cleared: false, bestTimeRemaining: 0, attempts: 0 };
      return {
        ...prev,
        endgameStats: {
          ...prev.endgameStats,
          [drillId]: {
            cleared: existing.cleared || cleared,
            bestTimeRemaining: cleared
              ? Math.max(existing.bestTimeRemaining || 0, Math.round(timeRemaining * 10) / 10)
              : existing.bestTimeRemaining,
            attempts: existing.attempts + 1,
          },
        },
        dailyWarmup: cleared
          ? {
              ...prev.dailyWarmup,
              [today]: { ...(prev.dailyWarmup[today] || {}), endgame: true },
            }
          : prev.dailyWarmup,
      };
    });
  }, []);

  const recordLessonComplete = useCallback((lessonId) => {
    setState((prev) => {
      const setIds = new Set(prev.lessonStats.completedLessonIds || []);
      setIds.add(lessonId);
      return {
        ...prev,
        lessonStats: {
          ...prev.lessonStats,
          completedLessonIds: Array.from(setIds),
        },
      };
    });
  }, []);

  const recordClinicSolve = useCallback((clinicId) => {
    setState((prev) => {
      const setIds = new Set(prev.lessonStats.solvedClinicIds || []);
      setIds.add(clinicId);
      return {
        ...prev,
        lessonStats: {
          ...prev.lessonStats,
          solvedClinicIds: Array.from(setIds),
        },
      };
    });
  }, []);

  const exportProgressJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importProgressJson = useCallback((jsonText) => {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || parsed.version !== 1 || !parsed.settings) {
        return { ok: false, error: 'Invalid Rookery backup format (expected version 1 JSON).' };
      }
      const base = createInitialState();
      setState({
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        openingStats: parsed.openingStats || {},
        tacticsStats: { ...base.tacticsStats, ...(parsed.tacticsStats || {}) },
        sparringStats: { ...base.sparringStats, ...(parsed.sparringStats || {}) },
        endgameStats: parsed.endgameStats || {},
        lessonStats: { ...base.lessonStats, ...(parsed.lessonStats || {}) },
        dailyWarmup: parsed.dailyWarmup || {},
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON backup file.' };
    }
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...createInitialState(),
      settings: prev.settings,
    }));
  }, []);

  const avianElo = useMemo(() => computeAvianElo(state), [state]);
  const avianRank = useMemo(() => getAvianRank(avianElo), [avianElo]);
  const todayWarmup = useMemo(() => state.dailyWarmup[getTodayKey()] || {}, [state.dailyWarmup]);

  return {
    state,
    settings: state.settings,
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
  };
}
