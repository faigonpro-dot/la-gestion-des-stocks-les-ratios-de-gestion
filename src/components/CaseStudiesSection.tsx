import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileDown,
  FileText,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { GuidedCaseStudy, RiskStatus } from '../types/stock';
import {
  downloadStandaloneHtml,
  formatFrNumber,
  generateRandomCaseStudy,
  getClassicCaseStudies,
  isNumericAnswerCorrect,
} from '../utils/calculations';

interface CaseStudiesSectionProps {
  teacherMode: boolean;
  onCaseCompleted: (caseId: string) => void;
}

interface RefInputs {
  sm: string;
  cr: string;
  vr: string;
  risk: RiskStatus | '';
}

export const CaseStudiesSection: React.FC<CaseStudiesSectionProps> = ({
  teacherMode,
  onCaseCompleted,
}) => {
  const classicCases = useMemo(() => getClassicCaseStudies(), []);
  const [activeCase, setActiveCase] = useState<GuidedCaseStudy>(classicCases[0]);
  const [caseCounter, setCaseCounter] = useState<number>(1);
  const [inputsByCode, setInputsByCode] = useState<Record<string, RefInputs>>({
    A: { sm: '', cr: '', vr: '', risk: '' },
    B: { sm: '', cr: '', vr: '', risk: '' },
  });
  const [selectedActionIds, setSelectedActionIds] = useState<string[]>([]);
  const [studentNote, setStudentNote] = useState<string>('');
  const [checked, setChecked] = useState<boolean>(false);

  const handleNewCase = () => {
    const nextNum = caseCounter + 1;
    const nextMode = Math.random() > 0.25 ? 'physique_comparatif' : 'omnicanal_delai';
    const nextCase = generateRandomCaseStudy(nextMode, {
      caseNumber: nextNum,
      excludeStoreName: activeCase.storeName,
    });
    setCaseCounter(nextNum);
    setActiveCase(nextCase);
    setInputsByCode({
      A: { sm: '', cr: '', vr: '', risk: '' },
      B: { sm: '', cr: '', vr: '', risk: '' },
    });
    setSelectedActionIds([]);
    setStudentNote('');
    setChecked(false);
  };

  const updateRefInput = (code: string, field: keyof RefInputs, value: string) => {
    setInputsByCode((prev) => ({
      ...prev,
      [code]: {
        ...prev[code],
        [field]: value,
      },
    }));
  };

  const toggleAction = (id: string) => {
    setSelectedActionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const refValidations = activeCase.references.map((ref) => {
    const inp = inputsByCode[ref.code] ?? { sm: '', cr: '', vr: '', risk: '' };
    const smOk = isNumericAnswerCorrect(inp.sm, ref.sm, { tolerance: 0.25 });
    const crOk = isNumericAnswerCorrect(inp.cr, ref.cr, { tolerance: 0.08 });
    const vrOk = isNumericAnswerCorrect(inp.vr, ref.vrExact, {
      tolerance: 0.25,
      acceptFloorCeil: true,
    });
    const riskOk = inp.risk === ref.risk;
    return { code: ref.code, smOk, crOk, vrOk, riskOk, allRefOk: smOk && crOk && vrOk && riskOk };
  });

  const recommendedIds = activeCase.actionPool.filter((a) => a.isRecommended).map((a) => a.id);
  const actionsOk =
    recommendedIds.length === selectedActionIds.length &&
    recommendedIds.every((id) => selectedActionIds.includes(id));

  const allCorrect = refValidations.every((v) => v.allRefOk) && actionsOk;

  const handleVerify = () => {
    setChecked(true);
    if (allCorrect) {
      onCaseCompleted(activeCase.id);
    }
  };

  const handleExportCaseHtml = () => {
    const rowsHtml = activeCase.references
      .map(
        (r) => `
        <tr>
          <td><strong>Réf. ${r.code} : ${r.product.name}</strong></td>
          <td>${r.si}</td>
          <td>${r.soldQty}</td>
          <td>${r.sf}</td>
          <td>Tous les ${r.orderFreqDays} j</td>
          <td>${formatFrNumber(r.sm, 1)}</td>
          <td>${formatFrNumber(r.cr, 2)}</td>
          <td>${formatFrNumber(r.vrExact, 2)} j (≈ ${r.vrRounded} j)</td>
        </tr>`
      )
      .join('');

    const html = `
      <h1>${activeCase.title}</h1>
      <p class="meta">${activeCase.storeName} · ${activeCase.periodLabel}</p>
      <div class="block"><p>${activeCase.contextText}</p></div>
      <h2>Tableau de synthèse &amp; Corrigé des ratios</h2>
      <table>
        <thead>
          <tr><th>Référence</th><th>SI</th><th>Ventes</th><th>SF</th><th>Délai / Fréq.</th><th>SM</th><th>CR</th><th>VR</th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <h2>Analyse et note de synthèse</h2>
      <div class="block">
        <ul>${activeCase.teacherExplanation.map((e) => `<li>${e}</li>`).join('')}</ul>
        <p><strong>Note modèle :</strong><br />${activeCase.modelNote.replace(/\n/g, '<br />')}</p>
      </div>
    `;
    downloadStandaloneHtml(
      `Étude de cas — ${activeCase.storeName}`,
      html,
      `etude-cas-${activeCase.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`
    );
  };

  const renderObjectiveWithColors = (text: string) => {
    const tokens = [
      { label: 'Stock Moyen (SM)', cls: 'bg-emerald-100 text-emerald-950 font-bold px-1.5 py-0.5 rounded-xs' },
      { label: 'Coefficient de Rotation (CR)', cls: 'bg-violet-100 text-violet-950 font-bold px-1.5 py-0.5 rounded-xs' },
      { label: 'Vitesse de Rotation (VR)', cls: 'bg-sky-100 text-sky-950 font-bold px-1.5 py-0.5 rounded-xs' },
    ];
    let parts: (string | React.ReactElement)[] = [text];
    tokens.forEach((tok) => {
      parts = parts.flatMap((part, idx) => {
        if (typeof part !== 'string') return [part];
        const segments = part.split(tok.label);
        return segments.flatMap((seg, sIdx) =>
          sIdx < segments.length - 1
            ? [
                seg,
                <span key={`${tok.label}-${idx}-${sIdx}`} className={tok.cls}>
                  {tok.label}
                </span>,
              ]
            : [seg]
        );
      });
    });
    return parts;
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900">Étude de cas d’entreprise</h2>
        <button
          type="button"
          onClick={handleNewCase}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Nouvelle étude de cas</span>
        </button>
      </div>

      {/* Case Context & Indicators Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h3 className="text-xl font-bold text-slate-900">{activeCase.title}</h3>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-4xl">
              {activeCase.contextText}
            </p>
            <div className="mt-2.5 text-sm text-indigo-950 font-medium leading-relaxed">
              <strong className="font-bold">Travail :</strong>{' '}
              {renderObjectiveWithColors(activeCase.objectiveText)}
            </div>
            <p className="mt-1 text-xs italic text-slate-500">*(nombre de fois)</p>
          </div>

          <button
            type="button"
            onClick={handleExportCaseHtml}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>Exporter le cas (HTML)</span>
          </button>
        </div>

        {/* Data & Student Calculation Table */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-3">
            1. Tableau des indicateurs et des calculs des ratios pour le {activeCase.periodLabel}.
          </h4>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-xs sm:text-sm text-left border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="py-3 px-3.5 font-semibold">Référence</th>
                  <th className="py-3 px-3 text-right font-semibold">SI</th>
                  <th className="py-3 px-3 text-right font-semibold">Ventes</th>
                  <th className="py-3 px-3 text-right font-semibold">SF</th>
                  <th className="py-3 px-3 text-right font-semibold">
                    {activeCase.mode === 'omnicanal_delai' ? 'Délai réappro.' : 'Fréq. commande'}
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    <span className="inline-block rounded-md border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-emerald-950 whitespace-nowrap">
                      SM (unités)
                    </span>
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    <span className="inline-block rounded-md border border-violet-200 bg-violet-100 px-2 py-0.5 text-violet-950 whitespace-nowrap">
                      CR (2 déc.)
                    </span>
                  </th>
                  <th className="py-3 px-3 font-semibold">
                    <span className="inline-block rounded-md border border-sky-200 bg-sky-100 px-2 py-0.5 text-sky-950 whitespace-nowrap">
                      VR (jours)
                    </span>
                  </th>
                  <th className="py-3 px-3 font-semibold">Diagnostic risque</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {activeCase.references.map((ref, idx) => {
                  const inp = inputsByCode[ref.code] ?? { sm: '', cr: '', vr: '', risk: '' };
                  const val = refValidations[idx];
                  return (
                    <tr key={ref.code} className="bg-white">
                      <td className="py-3 px-3.5">
                        <div className="font-bold text-slate-900">
                          {activeCase.references.length > 1 ? `Réf. ${ref.code} : ` : ''}
                          {ref.product.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {ref.product.sectorLabel} · {ref.product.unitPriceHT} € HT
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold">{ref.si}</td>
                      <td className="py-3 px-3 text-right font-mono font-semibold">{ref.soldQty}</td>
                      <td className="py-3 px-3 text-right font-mono font-semibold">{ref.sf}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">
                        {ref.orderFreqDays} j
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="text"
                          inputMode="decimal"
                          aria-label={`Stock Moyen Référence ${ref.code}`}
                          value={inp.sm}
                          onChange={(e) => updateRefInput(ref.code, 'sm', e.target.value)}
                          placeholder="SM"
                          className={`w-20 rounded-lg border px-2.5 py-1.5 font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                            checked
                              ? val.smOk
                                ? 'border-emerald-400 bg-emerald-50 focus:ring-emerald-500'
                                : 'border-rose-400 bg-rose-50 focus:ring-rose-500'
                              : 'border-emerald-300 bg-emerald-50/30 focus:ring-emerald-500'
                          }`}
                        />
                        {checked && !val.smOk && (
                          <div className="text-[11px] text-rose-700 font-mono mt-0.5">
                            Sol : {formatFrNumber(ref.sm, 1)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="text"
                          inputMode="decimal"
                          aria-label={`Coefficient de Rotation Référence ${ref.code}`}
                          value={inp.cr}
                          onChange={(e) => updateRefInput(ref.code, 'cr', e.target.value)}
                          placeholder="CR"
                          className={`w-20 rounded-lg border px-2.5 py-1.5 font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                            checked
                              ? val.crOk
                                ? 'border-emerald-400 bg-emerald-50 focus:ring-emerald-500'
                                : 'border-rose-400 bg-rose-50 focus:ring-rose-500'
                              : 'border-violet-300 bg-violet-50/30 focus:ring-violet-500'
                          }`}
                        />
                        {checked && !val.crOk && (
                          <div className="text-[11px] text-rose-700 font-mono mt-0.5">
                            Sol : {formatFrNumber(ref.cr, 2)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="text"
                          inputMode="decimal"
                          aria-label={`Vitesse de Rotation Référence ${ref.code}`}
                          value={inp.vr}
                          onChange={(e) => updateRefInput(ref.code, 'vr', e.target.value)}
                          placeholder="VR (j)"
                          className={`w-20 rounded-lg border px-2.5 py-1.5 font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                            checked
                              ? val.vrOk
                                ? 'border-emerald-400 bg-emerald-50 focus:ring-emerald-500'
                                : 'border-rose-400 bg-rose-50 focus:ring-rose-500'
                              : 'border-sky-300 bg-sky-50/30 focus:ring-sky-500'
                          }`}
                        />
                        {checked && !val.vrOk && (
                          <div className="text-[11px] text-rose-700 font-mono mt-0.5">
                            Sol : {formatFrNumber(ref.vrExact, 1)} ({ref.vrRounded} j)
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <select
                          aria-label={`Diagnostic risque Référence ${ref.code}`}
                          value={inp.risk}
                          onChange={(e) => updateRefInput(ref.code, 'risk', e.target.value)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                            checked
                              ? val.riskOk
                                ? 'border-emerald-400 bg-emerald-50'
                                : 'border-rose-400 bg-rose-50'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          <option value="">Choisir...</option>
                          <option value="rupture">Risque de rupture</option>
                          <option value="equilibre">Équilibre maîtrisé</option>
                          <option value="surstock">Risque de surstock</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Step 2: Action Proposals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-2.5">
              2. Sélectionnez les actions commerciales / d’approvisionnement pertinentes
            </h4>
            <div className="space-y-2">
              {activeCase.actionPool.map((act) => {
                const isChecked = selectedActionIds.includes(act.id);
                let style = 'border-slate-200 bg-slate-50/70 hover:bg-slate-100';
                if (isChecked && !checked) {
                  style = 'border-indigo-600 bg-indigo-50/70';
                } else if (checked && act.isRecommended) {
                  style = 'border-emerald-400 bg-emerald-50 text-emerald-950';
                } else if (checked && isChecked && !act.isRecommended) {
                  style = 'border-rose-400 bg-rose-50 text-rose-950';
                }
                return (
                  <label
                    key={act.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition-colors ${style}`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleAction(act.id)}
                      className="mt-0.5 accent-indigo-600"
                    />
                    <span className="leading-relaxed">{act.text}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Step 3: Note / Memo Redaction */}
          <div>
            <label
              htmlFor="case-student-note"
              className="block text-sm font-bold text-slate-900 mb-2.5"
            >
              3. Rédigez votre courte note de diagnostic au responsable (5 à 6 lignes)
            </label>
            <textarea
              id="case-student-note"
              rows={6}
              value={studentNote}
              onChange={(e) => setStudentNote(e.target.value)}
              placeholder="Destinataire, Objet, faits chiffrés (SM, CR, VR), analyse du risque face à la fréquence de commande, propositions d'action, formule de disponibilité et signature..."
              className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
            />
            <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 text-xs text-slate-700 space-y-1.5">
              <p className="font-bold text-indigo-950">
                Mémo technique pour rédiger une brève note de service :
              </p>
              <ul className="space-y-1 text-slate-700">
                <li>– Indiquez le nom du destinataire (M. ou Mme...).</li>
                <li>– Objet : une phrase courte qui indique le sujet.</li>
                <li>– Formulez les faits ou les constats.</li>
                <li>– Proposez votre analyse / vos propositions d’action.</li>
                <li>– Restez disponible pour de plus amples informations.</li>
                <li>– Signature.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleVerify}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Valider l’étude de cas</span>
            </button>

            {checked && (
              <button
                type="button"
                onClick={handleNewCase}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Nouvelle étude de cas</span>
              </button>
            )}
          </div>

          {checked && (
            <div
              className={`inline-flex items-center gap-2 text-sm font-semibold ${
                allCorrect ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {allCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Étude de cas validée avec succès !</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span>Vérifiez les valeurs surlignées en rouge et les actions choisies.</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Teacher Correction Panel */}
        {(checked || teacherMode) && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-800">
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Corrigé détaillé &amp; Note modèle (Enseignant)</span>
            </div>
            <ul className="space-y-1.5 text-sm text-slate-800 tabular-nums">
              {activeCase.teacherExplanation.map((line, i) => (
                <li key={i}>• {line}</li>
              ))}
            </ul>
            <div className="rounded-lg border border-indigo-200 bg-white p-4 text-sm text-slate-800 leading-relaxed space-y-1.5">
              <div className="font-bold text-indigo-900">Exemple de note de service attendue :</div>
              <div className="whitespace-pre-line">{activeCase.modelNote}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
