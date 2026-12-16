import { useState } from 'react';
import { CourseSection } from './components/CourseSection';
import { SimulatorSection } from './components/SimulatorSection';
import { ExercisesSection } from './components/ExercisesSection';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { EvaluationSection } from './components/EvaluationSection';
import { HeaderBanner } from './components/HeaderBanner';
import { TabId } from './types/stock';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('course');
  const [teacherMode, setTeacherMode] = useState<boolean>(false);
  const [solvedExerciseIds, setSolvedExerciseIds] = useState<string[]>([]);
  const [completedCaseIds, setCompletedCaseIds] = useState<string[]>([]);
  const [bestScore, setBestScore] = useState<number | null>(null);

  const handleExerciseSolved = (id: string) => {
    setSolvedExerciseIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleCaseCompleted = (id: string) => {
    setCompletedCaseIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleEvaluationSubmitted = (score: number) => {
    setBestScore((prev) => (prev === null ? score : Math.max(prev, score)));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <HeaderBanner
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        teacherMode={teacherMode}
        onToggleTeacherMode={() => setTeacherMode((t) => !t)}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-8 py-8">
        {activeTab === 'course' && <CourseSection />}
        {activeTab === 'simulator' && <SimulatorSection />}
        {activeTab === 'exercises' && (
          <ExercisesSection
            teacherMode={teacherMode}
            onExerciseSolved={handleExerciseSolved}
            solvedCount={solvedExerciseIds.length}
          />
        )}
        {activeTab === 'cases' && (
          <CaseStudiesSection
            teacherMode={teacherMode}
            onCaseCompleted={handleCaseCompleted}
          />
        )}
        {activeTab === 'evaluation' && (
          <EvaluationSection
            teacherMode={teacherMode}
            onEvaluationSubmitted={handleEvaluationSubmitted}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 px-4 sm:px-8 no-print">
        <div className="mx-auto max-w-7xl text-center space-y-1 text-xs sm:text-sm text-slate-600">
          <p className="font-semibold text-slate-800">
            Réalisé par F. AIGON - Enseignant Éco-Gestion pour les sections de Commerce &amp; de
            Vente en formation professionnelle
          </p>
          <p className="text-slate-500">
            Cette application permet aux élèves de s’entraîner à calculer et à comprendre l’intérêt
            des ratios de gestion des stocks.
          </p>
        </div>
      </footer>
    </div>
  );
}
