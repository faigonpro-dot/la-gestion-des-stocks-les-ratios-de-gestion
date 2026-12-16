import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  FileDown,
  HelpCircle,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { GeneratedExercise } from '../types/stock';
import {
  downloadStandaloneHtml,
  formatCurrencyHT,
  formatFrNumber,
  generateRandomExercise,
  isNumericAnswerCorrect,
} from '../utils/calculations';

type SingleRatioType = 'sm' | 'cr' | 'vr';

interface ExercisesSectionProps {
  teacherMode: boolean;
  onExerciseSolved: (exerciseId: string) => void;
  solvedCount: number;
}

const RATIO_BUTTONS: {
  id: SingleRatioType;
  label: string;
  activeClass: string;
  inactiveClass: string;
}[] = [
  {
    id: 'sm',
    label: 'Exercice sur le Stock Moyen (SM)',
    activeClass: 'bg-emerald-600 border-emerald-600 text-white shadow-xs',
    inactiveClass: 'bg-emerald-50 border-emerald-200 text-emerald-950 hover:bg-emerald-100',
  },
  {
    id: 'cr',
    label: 'Exercice sur le Coefficient de Rotation (CR)',
    activeClass: 'bg-violet-600 border-violet-600 text-white shadow-xs',
    inactiveClass: 'bg-violet-50 border-violet-200 text-violet-950 hover:bg-violet-100',
  },
  {
    id: 'vr',
    label: 'Exercice sur la vitesse/Durée de Rotation (VR)',
    activeClass: 'bg-sky-600 border-sky-600 text-white shadow-xs',
    inactiveClass: 'bg-sky-50 border-sky-200 text-sky-950 hover:bg-sky-100',
  },
];

export const ExercisesSection: React.FC<ExercisesSectionProps> = ({
  teacherMode,
  onExerciseSolved,
}) => {
  const [selectedType, setSelectedType] = useState<SingleRatioType>('sm');
  const [exercisesByType, setExercisesByType] = useState<
    Record<SingleRatioType, GeneratedExercise>
  >(() => ({
    sm: generateRandomExercise('sm', 'all'),
    cr: generateRandomExercise('cr', 'all'),
    vr: generateRandomExercise('vr', 'all'),
  }));

  // Student answer states
  const [smInput, setSmInput] = useState('');
  const [crQtyInput, setCrQtyInput] = useState('');
  const [crValInput, setCrValInput] = useState('');
  const [vrInput, setVrInput] = useState('');
  const [selectedQualId, setSelectedQualId] = useState('');
  const [checked, setChecked] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const activeExercise: GeneratedExercise = exercisesByType[selectedType];

  const resetInputs = () => {
    setSmInput('');
    setCrQtyInput('');
    setCrValInput('');
    setVrInput('');
    setSelectedQualId('');
    setChecked(false);
    setShowSolution(false);
  };

  const handleSelectRatio = (type: SingleRatioType) => {
    setSelectedType(type);
    resetInputs();
  };

  const handleNewExercise = (targetType: SingleRatioType = selectedType) => {
    setExercisesByType((prev) => ({
      ...prev,
      [targetType]: generateRandomExercise(targetType, 'all', prev[targetType].product.id),
    }));
    resetInputs();
  };

  // Validation logic per active exercise type
  const needsSm = activeExercise.type === 'sm';
  const needsCrQty = activeExercise.type === 'cr';
  const needsCrVal = activeExercise.type === 'cr';
  const needsVr = activeExercise.type === 'vr';

  const qualOptions =
    activeExercise.type === 'sm'
      ? activeExercise.trendOptions
      : activeExercise.type === 'cr'
      ? activeExercise.crMeaningOptions
      : activeExercise.justificationOptions;

  const isSmOk =
    !needsSm || isNumericAnswerCorrect(smInput, activeExercise.smQty, { tolerance: 0.25 });
  const isCrQtyOk =
    !needsCrQty || isNumericAnswerCorrect(crQtyInput, activeExercise.crQty, { tolerance: 0.08 });
  const isCrValOk =
    !needsCrVal || isNumericAnswerCorrect(crValInput, activeExercise.crValue, { tolerance: 0.08 });
  const isVrOk =
    !needsVr ||
    isNumericAnswerCorrect(vrInput, activeExercise.vrExact, {
      tolerance: 0.25,
      acceptFloorCeil: true,
    });
  const isQualOk =
    !qualOptions || qualOptions.some((opt) => opt.id === selectedQualId && opt.correct);

  const allCorrect = isSmOk && isCrQtyOk && isCrValOk && isVrOk && isQualOk;

  const handleVerify = () => {
    setChecked(true);
    if (allCorrect) {
      onExerciseSolved(activeExercise.id);
    }
  };

  const handleExportHtml = () => {
    const html = `
      <h1>${activeExercise.title}</h1>
      <p class="meta">Point de vente : ${activeExercise.storeName} · Réf. ${activeExercise.product.ref} · ${activeExercise.product.sectorLabel}</p>
      <div class="block">
        <p><strong>Période analysée :</strong> ${activeExercise.periodLabel}</p>
        <p><strong>Stock Initial (SI) :</strong> ${activeExercise.si} ${activeExercise.product.unitPlural}</p>
        <p><strong>Stock Final (SF) :</strong> ${activeExercise.sf} ${activeExercise.product.unitPlural}</p>
        <p><strong>Quantités vendues :</strong> ${activeExercise.soldQty} ${activeExercise.product.unitPlural} (CA HT : ${formatCurrencyHT(activeExercise.caHT)})</p>
        <p><strong>Intervalle entre deux commandes :</strong> tous les ${activeExercise.orderFreqDays} jours</p>
      </div>
      <h2>Corrigé détaillé</h2>
      <div class="block">
        <ul>${activeExercise.solutionSteps.map((s) => `<li>${s}</li>`).join('')}</ul>
      </div>
    `;
    downloadStandaloneHtml(
      `Exercice — ${activeExercise.product.name}`,
      html,
      `exercice-${activeExercise.product.ref.toLowerCase()}.html`
    );
  };

  return (
    <div className="space-y-6">
      {/* Control Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Entraînement progressif
            </p>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              Exercices d’application du cours
            </h2>
          </div>

          <button
            type="button"
            onClick={() => handleNewExercise()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Nouvel exercice (autre produit / période)</span>
          </button>
        </div>

        {/* 3 Full-width Course-colored Ratio Selector Buttons */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {RATIO_BUTTONS.map((btn) => {
            const isActive = selectedType === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleSelectRatio(btn.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer transition-colors text-center ${
                  isActive ? btn.activeClass : btn.inactiveClass
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Exercise Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Statement / Data Card (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
          <div>
            <h3
              className={`text-lg sm:text-xl font-bold ${
                activeExercise.type === 'sm'
                  ? 'text-emerald-700'
                  : activeExercise.type === 'cr'
                  ? 'text-violet-700'
                  : 'text-sky-700'
              }`}
            >
              {activeExercise.type === 'sm'
                ? 'Calcul et analyse du Stock Moyen'
                : activeExercise.type === 'cr'
                ? 'Calcul et analyse du Coefficient de Rotation'
                : 'Calcul et analyse de la Vitesse de Rotation'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-700">
              Produit : <strong className="text-slate-900">{activeExercise.product.name}</strong>
            </p>
            <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
              {activeExercise.type === 'sm' && activeExercise.trendSeries ? (
                <>
                  Vous analysez les données de gestion sur une période d’étude de{' '}
                  <strong>{activeExercise.periodLabel}</strong>. Vous allez calculer le stock moyen{' '}
                  <strong>
                    {activeExercise.periodDays === 360
                      ? 'de l’Année N'
                      : `du ${activeExercise.trendSeries[2].label}`}
                  </strong>{' '}
                  afin de le comparer{' '}
                  <strong>
                    {activeExercise.periodDays === 30
                      ? 'aux Mois 1 et 2'
                      : activeExercise.periodDays === 90
                      ? 'aux Trimestres 1 et 2'
                      : activeExercise.periodDays === 180
                      ? 'aux Semestres 1 et 2'
                      : 'aux Années N-2 et N-1'}
                  </strong>{' '}
                  et de comprendre la dynamique commerciale actuelle sur la référence{' '}
                  <strong>« {activeExercise.product.name} »</strong>.
                </>
              ) : (
                <>
                  Vous analysez les données de gestion de la référence{' '}
                  <strong>« {activeExercise.product.name} »</strong> sur une période d’étude de{' '}
                  <strong>{activeExercise.periodLabel}</strong>.
                </>
              )}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 overflow-hidden tabular-nums">
            <table className="w-full text-sm text-left border-collapse">
              <tbody className="divide-y divide-slate-200">
                {activeExercise.type === 'sm' && (
                  <>
                    <tr className="bg-slate-50/70">
                      <td className="py-2.5 px-4 text-slate-600">
                        Stock Initial (SI) —{' '}
                        {activeExercise.trendSeries?.[2]?.label ?? 'Période actuelle'}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                        {activeExercise.si} {activeExercise.product.unitPlural}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 text-slate-600">
                        Stock Final (SF) —{' '}
                        {activeExercise.trendSeries?.[2]?.label ?? 'Période actuelle'}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                        {activeExercise.sf} {activeExercise.product.unitPlural}
                      </td>
                    </tr>
                  </>
                )}

                {activeExercise.type === 'cr' && (
                  <>
                    <tr className="bg-slate-50/70">
                      <td className="py-2.5 px-4 text-slate-600">Quantité vendue</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                        {activeExercise.soldQty} {activeExercise.product.unitPlural}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 text-slate-600">Chiffre d’affaires HT</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                        {formatCurrencyHT(activeExercise.caHT)}
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/50">
                      <td className="py-2.5 px-4 text-slate-700 font-medium">
                        Stock Moyen (<span className="text-emerald-800 font-bold">SM</span>) en
                        quantité
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-700">
                        {formatFrNumber(activeExercise.smQty, 1)} {activeExercise.product.unitPlural}
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/30">
                      <td className="py-2.5 px-4 text-slate-700 font-medium">
                        Stock Moyen (<span className="text-emerald-800 font-bold">SM</span>) en
                        valeur HT
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-700">
                        {formatCurrencyHT(activeExercise.smValueHT)}
                      </td>
                    </tr>
                  </>
                )}

                {activeExercise.type === 'vr' && (
                  <>
                    <tr className="bg-violet-50/50">
                      <td className="py-2.5 px-4 text-slate-700 font-medium">
                        Coefficient de Rotation (<span className="text-violet-800 font-bold">CR</span>)
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-violet-700">
                        {formatFrNumber(activeExercise.crQty, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 text-slate-600">Durée de la période</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                        {activeExercise.periodDays} jours
                      </td>
                    </tr>
                    <tr className="bg-slate-50/70">
                      <td className="py-2.5 px-4 text-slate-600">Intervalle entre deux commandes</td>
                      <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                        Tous les {activeExercise.orderFreqDays} jours
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>

          {activeExercise.type === 'sm' && activeExercise.trendSeries && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 tabular-nums">
              <div className="text-xs font-bold text-slate-800">
                Fiches de stock des trois{' '}
                {activeExercise.periodDays === 30
                  ? 'mois observés'
                  : activeExercise.periodDays === 90
                  ? 'trimestres observés'
                  : activeExercise.periodDays === 180
                  ? 'semestres observés'
                  : 'années observées'}{' '}
                (<span className="text-emerald-800">Stock Moyen</span>) :
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {activeExercise.trendSeries.map((pt, idx) => {
                  const revealValue = idx < 2 || checked || showSolution || teacherMode;
                  return (
                    <div
                      key={pt.label}
                      className="bg-white border border-slate-200 rounded-lg px-2 py-2.5 text-center"
                    >
                      <div className="text-[11px] font-semibold text-slate-700">{pt.label}</div>
                      {pt.si !== undefined && pt.sf !== undefined && (
                        <div className="text-[10px] text-slate-500 mt-0.5 font-mono whitespace-nowrap">
                          SI {pt.si} · SF {pt.sf}
                        </div>
                      )}
                      <div className="font-mono font-bold text-xs sm:text-sm text-slate-900 mt-1.5 flex items-center justify-center gap-1 whitespace-nowrap">
                        <span className="bg-emerald-200/80 text-emerald-950 font-bold px-1.5 py-0.5 rounded-xs">
                          SM
                        </span>
                        <span>= {revealValue ? formatFrNumber(pt.sm, 1) : '? (Q1)'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={handleExportHtml}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-700 cursor-pointer"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              <span>Exporter cet exercice (HTML)</span>
            </button>
          </div>
        </div>

        {/* Right: Answer Form & Correction (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Travail demandé
          </h3>

          <div className="space-y-5">
            {needsSm && (
              <div>
                <label htmlFor="ex-sm" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  1. Calculez le{' '}
                  <span className="bg-emerald-100 text-emerald-950 px-1.5 py-0.5 rounded-xs font-bold">
                    Stock Moyen (SM)
                  </span>{' '}
                  en quantités :
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    id="ex-sm"
                    type="text"
                    inputMode="decimal"
                    value={smInput}
                    onChange={(e) => setSmInput(e.target.value)}
                    placeholder="Indiquez votre réponse"
                    className="w-52 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-sm text-slate-500">{activeExercise.product.unitPlural}</span>
                  {checked && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        isSmOk ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isSmOk ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" /> Attendu :{' '}
                          {formatFrNumber(activeExercise.smQty, 1)}
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            )}

            {needsCrQty && (
              <div>
                <label
                  htmlFor="ex-cr-qty"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  1. Calculez le{' '}
                  <span className="bg-violet-100 text-violet-950 px-1.5 py-0.5 rounded-xs font-bold">
                    Coefficient de Rotation (CR)
                  </span>{' '}
                  en quantité{' '}
                  <span className="font-normal text-slate-500">(arrondi à 2 décimales)</span> :
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    id="ex-cr-qty"
                    type="text"
                    inputMode="decimal"
                    value={crQtyInput}
                    onChange={(e) => setCrQtyInput(e.target.value)}
                    placeholder="Indiquez votre réponse"
                    className="w-52 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  <span className="text-sm text-slate-500">renouvellements</span>
                  {checked && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        isCrQtyOk ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCrQtyOk ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" /> Attendu :{' '}
                          {formatFrNumber(activeExercise.crQty, 2)}
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            )}

            {needsCrVal && (
              <div>
                <label
                  htmlFor="ex-cr-val"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  2. Calculez le{' '}
                  <span className="bg-violet-100 text-violet-950 px-1.5 py-0.5 rounded-xs font-bold">
                    Coefficient de Rotation (CR)
                  </span>{' '}
                  en valeur (€ HT) :
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    id="ex-cr-val"
                    type="text"
                    inputMode="decimal"
                    value={crValInput}
                    onChange={(e) => setCrValInput(e.target.value)}
                    placeholder="Indiquez votre réponse"
                    className="w-52 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                  <span className="text-sm text-slate-500">renouvellements</span>
                  {checked && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        isCrValOk ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCrValOk ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" /> Attendu :{' '}
                          {formatFrNumber(activeExercise.crValue, 2)}
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            )}

            {needsVr && (
              <div>
                <label htmlFor="ex-vr" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  1. Calculez la{' '}
                  <span className="bg-sky-100 text-sky-950 px-1.5 py-0.5 rounded-xs font-bold">
                    Vitesse de Rotation (VR)
                  </span>{' '}
                  en jours{' '}
                  <span className="font-normal text-slate-500">
                    (base {activeExercise.periodDays} j, arrondi à l’entier ou 1 décimale)
                  </span>{' '}
                  :
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    id="ex-vr"
                    type="text"
                    inputMode="decimal"
                    value={vrInput}
                    onChange={(e) => setVrInput(e.target.value)}
                    placeholder="Indiquez votre réponse"
                    className="w-52 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="text-sm text-slate-500">jours</span>
                  {checked && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        isVrOk ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isVrOk ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" /> Attendu :{' '}
                          {formatFrNumber(activeExercise.vrExact, 1)} j (ou {activeExercise.vrCeil}{' '}
                          j)
                        </>
                      )}
                    </span>
                  )}
                </div>
              </div>
            )}

            {qualOptions && (
              <div className="pt-2">
                <p className="text-sm font-semibold text-slate-800 mb-2.5">
                  {activeExercise.type === 'sm'
                    ? `2. ${activeExercise.trendQuestion}`
                    : activeExercise.type === 'cr'
                    ? '3. Expliquez concrètement ce que signifie ce coefficient de rotation :'
                    : `2. ${activeExercise.riskQuestionLabel}`}
                </p>
                <div className="space-y-2">
                  {qualOptions.map((opt) => {
                    const isSelected = selectedQualId === opt.id;
                    let borderClass = 'border-slate-200 bg-slate-50/70 hover:bg-slate-100';
                    if (isSelected && !checked) {
                      borderClass = 'border-indigo-600 bg-indigo-50/70 text-indigo-950';
                    } else if (checked && opt.correct) {
                      borderClass = 'border-emerald-400 bg-emerald-50 text-emerald-950';
                    } else if (checked && isSelected && !opt.correct) {
                      borderClass = 'border-rose-400 bg-rose-50 text-rose-950';
                    }
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border text-sm cursor-pointer transition-colors ${borderClass}`}
                      >
                        <input
                          type="radio"
                          name={`qual-${activeExercise.id}`}
                          checked={isSelected}
                          onChange={() => setSelectedQualId(opt.id)}
                          className="mt-1 accent-indigo-600"
                        />
                        <span className="leading-relaxed">
                          {opt.text.split('[votre résultat]').map((part, idx, arr) => (
                            <React.Fragment key={idx}>
                              {part}
                              {idx < arr.length - 1 && (
                                <strong
                                  className={`font-bold ${
                                    activeExercise.type === 'vr'
                                      ? 'text-sky-700'
                                      : 'text-violet-700'
                                  }`}
                                >
                                  [votre résultat]
                                </strong>
                              )}
                            </React.Fragment>
                          ))}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleVerify}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Vérifier mes réponses</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span>{showSolution ? 'Masquer le corrigé' : 'Afficher le corrigé'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleNewExercise()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Passer à un autre produit</span>
            </button>
          </div>

          {/* Global feedback banner */}
          {checked && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                allCorrect
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              <div className="font-bold flex items-center gap-2">
                {allCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Excellent travail ! Toutes vos réponses sont exactes.</span>
                  </>
                ) : (
                  <>
                    <HelpCircle className="w-4 h-4 text-amber-700" />
                    <span>
                      Certaines réponses méritent d’être revues. Consultez le corrigé ci-dessous.
                    </span>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Teacher / Detailed Correction */}
          {(showSolution || checked || teacherMode) && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-800">
                Corrigé détaillé (Méthode enseignant)
              </div>
              <ul className="space-y-1.5 text-sm text-slate-800 tabular-nums">
                {activeExercise.solutionSteps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    • {step}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
