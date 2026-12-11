import React, { useState, useMemo, useCallback } from 'react';
import { Chess } from 'chess.js';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Eye,
  GraduationCap,
  AlertOctagon,
} from 'lucide-react';
import { LESSONS, BLUNDER_CLINIC } from '../data/lessons';
import { ChessBoard } from '../components/ChessBoard';
import { playSoundForMove, soundFX } from '../utils/sound';

export function LessonsPage({ state, settings, onCompleteLesson, onSolveClinic }) {
  const [subTab, setSubTab] = useState('curriculum'); // 'curriculum' | 'clinic'

  // Curriculum State
  const [lessonIdx, setLessonIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [stepSolved, setStepSolved] = useState(false);
  const [stepFeedback, setStepFeedback] = useState(null);
  const [lessonLastMove, setLessonLastMove] = useState(null);
  const [lessonBoardFen, setLessonBoardFen] = useState(() => LESSONS[0].steps[0].fen);
  const [showSolutionArrow, setShowSolutionArrow] = useState(false);

  // Blunder Clinic State
  const [clinicIdx, setClinicIdx] = useState(0);
  const [clinicStatus, setClinicStatus] = useState('unsolved'); // 'unsolved' | 'blunder' | 'solved'
  const [clinicFen, setClinicFen] = useState(() => BLUNDER_CLINIC[0].fen);
  const [clinicLastMove, setClinicLastMove] = useState(null);
  const [clinicFeedback, setClinicFeedback] = useState(null);
  const [clinicCompareArrows, setClinicCompareArrows] = useState([]);

  const activeLesson = LESSONS[lessonIdx];
  const activeStep = activeLesson.steps[stepIdx];
  const activeClinic = BLUNDER_CLINIC[clinicIdx];

  const loadLessonStep = useCallback((lIdx, sIdx) => {
    const l = LESSONS[lIdx];
    const s = l.steps[sIdx];
    setLessonIdx(lIdx);
    setStepIdx(sIdx);
    setLessonBoardFen(s.fen);
    setLessonLastMove(null);
    setStepSolved(false);
    setStepFeedback(null);
    setShowSolutionArrow(false);
  }, []);

  const loadClinicItem = useCallback((idx) => {
    const item = BLUNDER_CLINIC[idx];
    setClinicIdx(idx);
    setClinicFen(item.fen);
    setClinicStatus('unsolved');
    setClinicLastMove(null);
    setClinicFeedback(null);
    setClinicCompareArrows([]);
  }, []);

  const lessonTurn = useMemo(() => {
    try {
      return new Chess(activeStep.fen).turn();
    } catch {
      return 'w';
    }
  }, [activeStep.fen]);

  const clinicTurn = useMemo(() => {
    try {
      return new Chess(activeClinic.fen).turn();
    } catch {
      return 'w';
    }
  }, [activeClinic.fen]);

  const handleLessonMove = useCallback(
    ({ from, to, promotion }) => {
      if (stepSolved) return;
      const g = new Chess(activeStep.fen);
      let played;
      try {
        played = g.move({ from, to, promotion: promotion || 'q' });
      } catch {
        return;
      }
      if (!played) return;

      if (activeStep.validMoves.includes(played.san)) {
        playSoundForMove(played, g.inCheck(), settings.soundEnabled);
        soundFX.playCorrect(settings.soundEnabled);
        setLessonBoardFen(g.fen());
        setLessonLastMove({
          from: played.from,
          to: played.to,
          captured: Boolean(played.captured || played.flags?.includes('e')),
        });
        setStepSolved(true);
        setStepFeedback({ square: to, status: 'good' });
        if (stepIdx + 1 >= activeLesson.steps.length) {
          onCompleteLesson(activeLesson.id);
        }
      } else {
        soundFX.playError(settings.soundEnabled);
        setStepFeedback({ square: to, status: 'bad' });
      }
    },
    [stepSolved, activeStep, settings.soundEnabled, stepIdx, activeLesson, onCompleteLesson]
  );

  const handleClinicMove = useCallback(
    ({ from, to, promotion }) => {
      if (clinicStatus === 'solved') return;
      const g = new Chess(activeClinic.fen);
      let played;
      try {
        played = g.move({ from, to, promotion: promotion || 'q' });
      } catch {
        return;
      }
      if (!played) return;

      if (played.san === activeClinic.bestMove) {
        playSoundForMove(played, g.inCheck(), settings.soundEnabled);
        soundFX.playCorrect(settings.soundEnabled);
        setClinicFen(g.fen());
        setClinicLastMove({
          from: played.from,
          to: played.to,
          captured: Boolean(played.captured || played.flags?.includes('e')),
        });
        setClinicFeedback({ square: to, status: 'good' });
        setClinicStatus('solved');
        onSolveClinic(activeClinic.id);
      } else if (played.san === activeClinic.blunderMove) {
        soundFX.playError(settings.soundEnabled);
        setClinicFen(g.fen());
        setClinicLastMove({
          from: played.from,
          to: played.to,
          captured: Boolean(played.captured || played.flags?.includes('e')),
        });
        setClinicFeedback({ square: to, status: 'bad' });
        setClinicStatus('blunder');
      } else {
        soundFX.playError(settings.soundEnabled);
        setClinicFeedback({ square: to, status: 'bad' });
      }
    },
    [clinicStatus, activeClinic, settings.soundEnabled, onSolveClinic]
  );

  const previewClinicComparison = () => {
    const g1 = new Chess(activeClinic.fen);
    const g2 = new Chess(activeClinic.fen);
    const mBest = g1.move(activeClinic.bestMove);
    const mBlunder = g2.move(activeClinic.blunderMove);
    const arrows = [];
    if (mBlunder) arrows.push({ from: mBlunder.from, to: mBlunder.to, color: 'terra' });
    if (mBest) arrows.push({ from: mBest.from, to: mBest.to, color: 'teal' });
    setClinicFen(activeClinic.fen);
    setClinicCompareArrows(arrows);
    setClinicFeedback(null);
  };

  const completedLessonsCount = state.lessonStats.completedLessonIds?.length || 0;
  const solvedClinicCount = state.lessonStats.solvedClinicIds?.length || 0;

  return (
    <div className="animate-rise">
      <div className="page-header">
        <div className="page-header-copy">
          <span className="eyebrow">Practical 800–1200 Blitz Academy</span>
          <h1>Interactive Lessons &amp; Blunder Clinic</h1>
          <p>
            Build rock-solid 3+0 habits on the board and spot the exact traps that cost 800–1200 players hundreds of rating points.
          </p>
        </div>

        <div className="segmented" role="tablist" aria-label="Lessons or Blunder Clinic">
          <button
            type="button"
            id="lessons-tab-curriculum"
            className={`segmented-btn ${subTab === 'curriculum' ? 'is-active' : ''}`}
            onClick={() => setSubTab('curriculum')}
          >
            8 Blitz Lessons ({completedLessonsCount}/8)
          </button>
          <button
            type="button"
            id="lessons-tab-clinic"
            className={`segmented-btn ${subTab === 'clinic' ? 'is-active' : ''}`}
            onClick={() => setSubTab('clinic')}
          >
            Blunder Clinic ({solvedClinicCount}/10)
          </button>
        </div>
      </div>

      {subTab === 'curriculum' ? (
        <div className="studio-grid">
          <div className="board-column">
            <ChessBoard
              boardId="lessons-board"
              fen={lessonBoardFen}
              orientation={lessonTurn}
              interactive={!stepSolved}
              allowedColor={lessonTurn}
              pieceSet={settings.pieceSet}
              onMove={handleLessonMove}
              lastMove={lessonLastMove}
              arrows={showSolutionArrow || !stepSolved ? activeStep.arrows || [] : []}
              feedback={stepFeedback}
              soundEnabled={settings.soundEnabled}
            />

            <div className="board-controls">
              <div className="board-controls-group">
                <button
                  type="button"
                  id="lesson-hint-btn"
                  className="btn btn-sm"
                  onClick={() => setShowSolutionArrow(true)}
                >
                  <Eye size={14} /> Show Plan Arrow
                </button>
                <button
                  type="button"
                  id="lesson-reset-step-btn"
                  className="btn btn-sm"
                  onClick={() => loadLessonStep(lessonIdx, stepIdx)}
                >
                  <RotateCcw size={14} /> Reset Step
                </button>
              </div>

              <div className="board-controls-group">
                {stepIdx + 1 < activeLesson.steps.length ? (
                  <button
                    type="button"
                    id="lesson-next-step-btn"
                    className="btn btn-sm btn-primary"
                    onClick={() => loadLessonStep(lessonIdx, stepIdx + 1)}
                  >
                    Next Step <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    id="lesson-next-lesson-btn"
                    className="btn btn-sm btn-primary"
                    onClick={() => loadLessonStep((lessonIdx + 1) % LESSONS.length, 0)}
                  >
                    Next Lesson <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="panel-column">
            <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="tag tag-amber">{activeLesson.level} Elo</span>
                  <span className="tag">{activeLesson.duration}</span>
                </div>
                <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Step {stepIdx + 1} / {activeLesson.steps.length}
                </span>
              </div>

              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-teal)' }}>
                  {activeLesson.title}
                </div>
                <h2 style={{ marginTop: 4 }}>{activeStep.title}</h2>
                <p style={{ marginTop: 8, fontSize: '0.93rem' }}>{activeStep.body}</p>
              </div>

              <div className={`coach-note ${stepSolved ? 'is-teal' : ''}`}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.86rem', marginBottom: 4 }}>
                  {stepSolved ? <CheckCircle2 size={15} color="var(--accent-teal)" /> : <GraduationCap size={15} />}
                  {stepSolved ? 'Step Complete!' : 'Interactive Board Challenge'}
                </strong>
                <p style={{ fontSize: '0.88rem' }}>
                  {stepSolved ? activeStep.feedbackGood : activeStep.challengePrompt}
                </p>
                {stepFeedback?.status === 'bad' && !stepSolved && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--accent-terra)', fontWeight: 600, marginTop: 6 }}>
                    Not quite—check the highlighted plan arrows or look for a safer developing/tactical move!
                  </p>
                )}
              </div>
            </div>

            {/* 8 Lessons Syllabus List */}
            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ marginBottom: 10 }}>8-Lesson Curriculum</h3>
              <div className="lines-list">
                {LESSONS.map((les, idx) => {
                  const done = state.lessonStats.completedLessonIds?.includes(les.id);
                  const active = idx === lessonIdx;
                  return (
                    <button
                      key={les.id}
                      type="button"
                      id={`lesson-select-${les.id}`}
                      className={`line-item ${active ? 'is-active' : ''}`}
                      onClick={() => loadLessonStep(idx, 0)}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.87rem', color: 'var(--text-primary)' }}>
                          {idx + 1}. {les.title}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {les.level} Elo · {les.steps.length} interactive steps
                        </div>
                      </div>
                      {done && <CheckCircle2 size={16} color="var(--accent-teal)" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="studio-grid">
          <div className="board-column">
            <ChessBoard
              boardId="clinic-board"
              fen={clinicFen}
              orientation={clinicTurn}
              interactive={clinicStatus !== 'solved'}
              allowedColor={clinicTurn}
              pieceSet={settings.pieceSet}
              onMove={handleClinicMove}
              lastMove={clinicLastMove}
              arrows={clinicCompareArrows}
              feedback={clinicFeedback}
              soundEnabled={settings.soundEnabled}
            />

            <div className="board-controls">
              <div className="board-controls-group">
                <button
                  type="button"
                  id="clinic-compare-btn"
                  className="btn btn-sm"
                  onClick={previewClinicComparison}
                >
                  <Eye size={14} /> Compare Trap vs Sound Move
                </button>
                <button
                  type="button"
                  id="clinic-reset-btn"
                  className="btn btn-sm"
                  onClick={() => loadClinicItem(clinicIdx)}
                >
                  <RotateCcw size={14} /> Retry
                </button>
              </div>
              <button
                type="button"
                id="clinic-next-btn"
                className="btn btn-sm btn-primary"
                onClick={() => loadClinicItem((clinicIdx + 1) % BLUNDER_CLINIC.length)}
              >
                Next Trap <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="panel-column">
            <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="tag tag-terra">{activeClinic.openingTag}</span>
                  <span className="tag mono">{activeClinic.rating} Elo</span>
                </div>
                <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Trap #{clinicIdx + 1} / {BLUNDER_CLINIC.length}
                </span>
              </div>

              <h2>{activeClinic.title}</h2>
              <p style={{ fontSize: '0.93rem' }}>{activeClinic.prompt}</p>

              {clinicCompareArrows.length > 0 && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.82rem' }}>
                  <span className="tag tag-terra">Red Arrow: {activeClinic.blunderMove} (Trap)</span>
                  <span className="tag tag-teal">Teal Arrow: {activeClinic.bestMove} (Sound)</span>
                </div>
              )}

              {clinicStatus === 'blunder' && (
                <div className="coach-note is-terra">
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-terra)', marginBottom: 4 }}>
                    <AlertOctagon size={16} /> Blunder! You fell for {activeClinic.blunderMove}
                  </strong>
                  <p style={{ fontSize: '0.88rem' }}>{activeClinic.blunderReason}</p>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ marginTop: 10 }}
                    onClick={() => loadClinicItem(clinicIdx)}
                  >
                    Try Again to Find the Sound Move
                  </button>
                </div>
              )}

              {clinicStatus === 'solved' && (
                <div className="coach-note is-teal">
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-teal)', marginBottom: 4 }}>
                    <CheckCircle2 size={16} /> Clean Choice! {activeClinic.bestMove}
                  </strong>
                  <p style={{ fontSize: '0.88rem' }}>{activeClinic.bestReason}</p>
                  <p style={{ fontSize: '0.82rem', marginTop: 6, color: 'var(--text-muted)' }}>
                    Why {activeClinic.blunderMove} fails: {activeClinic.blunderReason}
                  </p>
                </div>
              )}

              {clinicFeedback?.status === 'bad' && clinicStatus === 'unsolved' && (
                <div className="coach-note is-terra">
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--accent-terra)' }}>
                    <XCircle size={15} /> Try evaluating {activeClinic.blunderMove} vs {activeClinic.bestMove}!
                  </strong>
                </div>
              )}
            </div>

            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ marginBottom: 10 }}>10 Common 800–1200 Traps</h3>
              <div className="lines-list">
                {BLUNDER_CLINIC.map((item, idx) => {
                  const solved = state.lessonStats.solvedClinicIds?.includes(item.id);
                  const active = idx === clinicIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      id={`clinic-select-${item.id}`}
                      className={`line-item ${active ? 'is-active' : ''}`}
                      onClick={() => loadClinicItem(idx)}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                          {idx + 1}. {item.title}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {item.openingTag} · {item.rating} Elo
                        </div>
                      </div>
                      {solved && <CheckCircle2 size={16} color="var(--accent-teal)" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
