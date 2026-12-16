import React from 'react';
import { Award, BookOpen, Calculator, FileText, GraduationCap, SlidersHorizontal } from 'lucide-react';
import { TabId } from '../types/stock';

interface HeaderBannerProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'course', label: 'Présentation et cours', icon: BookOpen },
  { id: 'simulator', label: 'Simulateur interactif', icon: SlidersHorizontal },
  { id: 'exercises', label: "Exercices d'entraînement", icon: Calculator },
  { id: 'cases', label: 'Études de cas guidées', icon: FileText },
  { id: 'evaluation', label: 'Évaluation des compétences', icon: Award },
];

export const HeaderBanner: React.FC<HeaderBannerProps> = ({
  activeTab,
  onSelectTab,
  teacherMode,
  onToggleTeacherMode,
}) => {
  return (
    <div className="no-print">
      {/* Hero Banner matching reference aesthetic */}
      <header
        className="relative overflow-hidden text-white"
        style={{
          background: 'linear-gradient(125deg, #161452 0%, #27227a 48%, #1e3a8a 100%)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8 py-9 sm:py-11 text-center">
          <p className="text-xs sm:text-sm font-medium tracking-wide text-indigo-200">
            Workspace pédagogique · Bac Pro MCV · Option A &amp; B
          </p>
          <h1 className="mt-2.5 text-2xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
            La gestion des stocks : Les ratios de gestion
          </h1>
          <p className="mt-2.5 mx-auto max-w-2xl text-sm sm:text-base text-indigo-100/90 leading-relaxed">
            Maîtrisez le Stock Moyen, le Coefficient de Rotation et la Vitesse de Rotation grâce à
            des cas variés sur plus de 100 produits commerciaux.
          </p>
        </div>
      </header>

      {/* Clean single-row navigation bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 flex items-center justify-between gap-4 py-2.5 overflow-x-auto">
          <nav
            aria-label="Navigation principale"
            className="flex items-center gap-1.5 sm:gap-2 shrink-0"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onToggleTeacherMode}
            title="Afficher ou masquer les corrigés détaillés enseignant dans l'application"
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              teacherMode
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{teacherMode ? 'Mode Enseignant : Actif' : 'Mode Enseignant'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
