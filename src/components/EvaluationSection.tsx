import React, { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileDown,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { EvaluationCase, EvaluationQuestion } from '../types/stock';
import {
  formatFrNumber,
  generateEvaluationCases,
  isNumericAnswerCorrect,
} from '../utils/calculations';

interface EvaluationSectionProps {
  teacherMode: boolean;
  onEvaluationSubmitted: (scoreOutOf20: number) => void;
}

type EvalPhase = 'intro' | 'cases' | 'results';

const CLASS_OPTIONS = [
  '2nd MRC (Métiers de la Relation Client)',
  '1ère Bac Professionnel MCV (Métiers du Commerce et de la Vente)',
  'Terminale MCV (Métiers du Commerce et de la Vente)',
  'CAP EPC (Employé Polyvalent de Commerce)',
];

const COMPETENCY_BY_CASE: {
  caseNumber: 1 | 2 | 3 | 4 | 5;
  label: string;
}[] = [
  {
    caseNumber: 1,
    label: 'Exercice n°1 — Maîtriser les notions et définitions des ratios de stock',
  },
  {
    caseNumber: 2,
    label: 'Exercice n°2 — Calculer et suivre le Stock Moyen (SM)',
  },
  {
    caseNumber: 3,
    label: 'Exercice n°3 — Calculer le Coefficient de Rotation (CR) et les commandes',
  },
  {
    caseNumber: 4,
    label: 'Exercice n°4 — Calculer la Vitesse de Rotation (VR) et diagnostiquer le risque',
  },
  {
    caseNumber: 5,
    label: 'Exercice n°5 — Analyser un cas complet et prendre une décision commerciale',
  },
];

type MasteryLevel =
  | 'non_maitrise'
  | 'insuffisant'
  | 'correct'
  | 'total';

function getMasteryInfo(earned: number, max: number): {
  level: MasteryLevel;
  label: string;
  badgeClass: string;
} {
  const pct = max > 0 ? (earned / max) * 100 : 0;
  if (pct >= 90) {
    return {
      level: 'total',
      label: 'Totalement maîtrisé',
      badgeClass: 'bg-emerald-700 text-white border border-emerald-700',
    };
  }
  if (pct >= 65) {
    return {
      level: 'correct',
      label: 'Correctement maîtrisé',
      badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
    };
  }
  if (pct >= 40) {
    return {
      level: 'insuffisant',
      label: 'Insuffisamment maîtrisé',
      badgeClass: 'bg-amber-100 text-amber-800 border border-amber-200',
    };
  }
  return {
    level: 'non_maitrise',
    label: 'Non maîtrisé',
    badgeClass: 'bg-rose-100 text-rose-800 border border-rose-200',
  };
}

const RATIO_TOKEN_REGEX =
  /(Stock Moyen \(SM\)|Stock Moyen|stock moyen|Coefficient de Rotation \(CR\)|Coefficient de Rotation|coefficient de rotation|Vitesse de Rotation \(VR\)|Vitesse de Rotation|vitesse de rotation|Stock Initial \(SI\)|Stock Initial|stock initial|Stock Final \(SF\)|Stock Final|stock final|\bSM\b|\bCR\b|\bVR\b|\bSI\b|\bSF\b)/g;

function renderStockColoredText(
  text: string,
  surface: 'light' | 'dark' = 'light'
): React.ReactNode {
  const parts = text.split(RATIO_TOKEN_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;
    const lower = part.toLowerCase();
    let cls = '';
    if (lower.startsWith('stock moyen') || part === 'SM') {
      cls = surface === 'dark' ? 'font-bold text-emerald-300' : 'font-bold text-emerald-700';
    } else if (lower.startsWith('coefficient de rotation') || part === 'CR') {
      cls = surface === 'dark' ? 'font-bold text-violet-300' : 'font-bold text-violet-700';
    } else if (lower.startsWith('vitesse de rotation') || part === 'VR') {
      cls = surface === 'dark' ? 'font-bold text-sky-300' : 'font-bold text-sky-700';
    } else if (lower.startsWith('stock initial') || part === 'SI') {
      cls = surface === 'dark' ? 'font-bold text-amber-300' : 'font-bold text-amber-700';
    } else if (lower.startsWith('stock final') || part === 'SF') {
      cls = surface === 'dark' ? 'font-bold text-fuchsia-300' : 'font-bold text-fuchsia-700';
    }
    if (!cls) return <React.Fragment key={idx}>{part}</React.Fragment>;
    return (
      <span key={idx} className={cls}>
        {part}
      </span>
    );
  });
}

function toPdfText(input: string): string {
  return input
    .replace(/[’‘]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/→/g, '->')
    .replace(/≈/g, '~')
    .replace(/€/g, 'EUR')
    .replace(/×/g, 'x')
    .replace(/÷/g, '/')
    .replace(/…/g, '...')
    .replace(/\u00a0|\u202f/g, ' ');
}

export const EvaluationSection: React.FC<EvaluationSectionProps> = ({
  teacherMode,
  onEvaluationSubmitted,
}) => {
  const [phase, setPhase] = useState<EvalPhase>('intro');
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [studentClass, setStudentClass] = useState(CLASS_OPTIONS[1]);
  const [introError, setIntroError] = useState('');

  const [cases, setCases] = useState<EvaluationCase[]>(() => generateEvaluationCases());
  const [currentCaseIndex, setCurrentCaseIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluationDateStr, setEvaluationDateStr] = useState<string>(() =>
    new Date().toLocaleDateString('fr-FR')
  );

  const setAnswer = (qId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const evaluateQuestion = (q: EvaluationQuestion) => {
    const userVal = answers[q.id] ?? '';
    let isCorrect = false;
    if (q.inputMode === 'numeric' && q.expectedNumeric !== undefined) {
      isCorrect = isNumericAnswerCorrect(userVal, q.expectedNumeric, {
        tolerance: q.tolerance ?? 0.15,
        acceptFloorCeil: q.alsoAcceptInt,
      });
    } else if (q.inputMode === 'mcq' && q.correctOptionId) {
      isCorrect = userVal === q.correctOptionId;
    }
    return {
      question: q,
      userVal,
      isCorrect,
      earned: isCorrect ? q.points : 0,
    };
  };

  const results = useMemo(() => {
    const perCase = cases.map((c) => {
      const items = c.questions.map(evaluateQuestion);
      const earned = items.reduce((a, b) => a + b.earned, 0);
      const max = items.reduce((a, b) => a + b.question.points, 0);
      return { evalCase: c, items, earned, max };
    });

    const allItems = perCase.flatMap((c) => c.items);
    const totalEarned = allItems.reduce((a, b) => a + b.earned, 0);
    const totalMax = allItems.reduce((a, b) => a + b.question.points, 0);
    const scoreOutOf20 = totalMax > 0 ? Number(((totalEarned / totalMax) * 20).toFixed(1)) : 0;

    const competencyMatrix = COMPETENCY_BY_CASE.map((row) => {
      const caseResult = perCase.find((c) => c.evalCase.caseNumber === row.caseNumber);
      const questionStatuses = (caseResult?.items ?? []).map((it, idx) => ({
        questionNumber: idx + 1,
        isCorrect: it.isCorrect,
        prompt: it.question.prompt,
      }));
      const earned = caseResult?.earned ?? 0;
      const max = caseResult?.max ?? 4;
      const mastery = getMasteryInfo(earned, max);
      return {
        caseNumber: row.caseNumber,
        label: row.label,
        questionStatuses,
        earned,
        max,
        mastery,
      };
    });

    return { perCase, totalEarned, totalMax, scoreOutOf20, competencyMatrix };
  }, [cases, answers]);

  const handleStartEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lastName.trim() || !firstName.trim()) {
      setIntroError('Veuillez saisir le nom et le prénom de l’élève avant de commencer.');
      return;
    }
    setIntroError('');
    setEvaluationDateStr(new Date().toLocaleDateString('fr-FR'));
    setCurrentCaseIndex(0);
    setPhase('cases');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleValidateCase = () => {
    if (currentCaseIndex < cases.length - 1) {
      setCurrentCaseIndex((idx) => idx + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setPhase('results');
      onEvaluationSubmitted(results.scoreOutOf20);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNewEvaluation = () => {
    setCases(generateEvaluationCases());
    setAnswers({});
    setCurrentCaseIndex(0);
    setEvaluationDateStr(new Date().toLocaleDateString('fr-FR'));
    setPhase('intro');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
    const margin = 14;
    const contentWidth = pageWidth - margin * 2; // 182mm
    let y = 16;

    const ensureSpace = (neededMm: number) => {
      if (y + neededMm > pageHeight - 16) {
        doc.addPage();
        y = 16;
      }
    };

    const studentFullName = `${firstName.trim() || 'Prénom'} ${lastName.trim() || 'Nom'}`;

    // Header band (dynamically sized for long class names)
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const metaLines = doc.splitTextToSize(
      toPdfText(`Élève : ${studentFullName}  |  Classe : ${studentClass}  |  Date : ${evaluationDateStr}`),
      contentWidth - 36
    );
    const headerHeight = Math.max(28, 17 + metaLines.length * 4.5 + 4);

    doc.setFillColor(22, 20, 82);
    doc.rect(0, 0, pageWidth, headerHeight, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(
      toPdfText('Évaluation par compétences - Ratios de gestion des stocks'),
      margin,
      12
    );
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(
      toPdfText(`Note : ${formatFrNumber(results.scoreOutOf20, 1)} / 20`),
      pageWidth - margin,
      12,
      { align: 'right' }
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(metaLines, margin, 19);

    y = headerHeight + 8;

    // Competency Matrix Table
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(toPdfText('Évaluation par compétences'), margin, y);
    y += 4;

    const colSkillW = 94;
    const colQW = 10;
    const colMasteryW = contentWidth - colSkillW - colQW * 4; // 48mm

    doc.setFillColor(15, 23, 42);
    doc.rect(margin, y, contentWidth, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.text(toPdfText("L'élève est capable de :"), margin + 2, y + 5.3);
    for (let q = 1; q <= 4; q++) {
      doc.text(`Q${q}`, margin + colSkillW + (q - 0.5) * colQW, y + 5.3, { align: 'center' });
    }
    doc.text(toPdfText('Niveau de maîtrise'), margin + colSkillW + colQW * 4 + colMasteryW / 2, y + 5.3, {
      align: 'center',
    });
    y += 8;

    results.competencyMatrix.forEach((row, idx) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      const labelLines = doc.splitTextToSize(toPdfText(row.label), colSkillW - 4);
      const rowH = Math.max(9, labelLines.length * 4 + 4);
      ensureSpace(rowH);

      doc.setFillColor(
        idx % 2 === 0 ? 248 : 255,
        idx % 2 === 0 ? 250 : 255,
        idx % 2 === 0 ? 252 : 255
      );
      doc.rect(margin, y, contentWidth, rowH, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(margin, y, contentWidth, rowH, 'S');

      doc.setTextColor(30, 41, 59);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(labelLines, margin + 2, y + 5);

      row.questionStatuses.forEach((qs, qIdx) => {
        const cx = margin + colSkillW + (qIdx + 0.5) * colQW;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        if (qs.isCorrect) {
          doc.setTextColor(4, 120, 87);
          doc.text('OK', cx, y + rowH / 2 + 1.2, { align: 'center' });
        } else {
          doc.setTextColor(190, 18, 60);
          doc.text('X', cx, y + rowH / 2 + 1.2, { align: 'center' });
        }
      });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      if (row.mastery.level === 'total') {
        doc.setTextColor(4, 120, 87);
      } else if (row.mastery.level === 'correct') {
        doc.setTextColor(5, 150, 105);
      } else if (row.mastery.level === 'insuffisant') {
        doc.setTextColor(180, 83, 9);
      } else {
        doc.setTextColor(190, 18, 60);
      }
      doc.text(
        toPdfText(row.mastery.label),
        margin + colSkillW + colQW * 4 + colMasteryW / 2,
        y + rowH / 2 + 1.2,
        { align: 'center' }
      );

      y += rowH;
    });

    y += 8;

    // Detailed Correction Case by Case
    results.perCase.forEach((caseBlock) => {
      // IMPORTANT: Set font & fontSize BEFORE splitTextToSize!
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      const caseTitleLines = doc.splitTextToSize(
        toPdfText(`${caseBlock.evalCase.headerTag} - ${caseBlock.evalCase.title}`),
        contentWidth - 22
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      const dataLine = caseBlock.evalCase.dataBadges
        .map((b) => `${b.label}: ${b.value}`)
        .join('  |  ');
      const dataLines = doc.splitTextToSize(toPdfText(dataLine), contentWidth - 6);

      const caseBoxHeight = 4 + caseTitleLines.length * 4.3 + dataLines.length * 3.9 + 2.5;
      ensureSpace(caseBoxHeight + 18);

      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, contentWidth, caseBoxHeight, 'F');
      doc.setDrawColor(203, 213, 225);
      doc.rect(margin, y, contentWidth, caseBoxHeight, 'S');

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text(caseTitleLines, margin + 3, y + 4.8);
      doc.text(
        toPdfText(`${caseBlock.earned}/${caseBlock.max}`),
        pageWidth - margin - 3,
        y + 4.8,
        { align: 'right' }
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(51, 65, 85);
      doc.text(dataLines, margin + 3, y + 4.8 + caseTitleLines.length * 4.3 + 0.5);

      y += caseBoxHeight + 4;

      caseBlock.items.forEach((item, qIdx) => {
        const q = item.question;
        const expectedDisplay =
          q.inputMode === 'numeric' && q.expectedNumeric !== undefined
            ? `${formatFrNumber(q.expectedNumeric, 2)} ${q.unitLabel ?? ''}`.trim()
            : q.options?.find((o) => o.id === q.correctOptionId)?.text ?? '';
        const userDisplay =
          q.inputMode === 'mcq'
            ? q.options?.find((o) => o.id === item.userVal)?.text ?? 'Sans réponse'
            : item.userVal.trim() || 'Sans réponse';

        // Set exact font & fontSize BEFORE calling splitTextToSize
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.8);
        const promptLines = doc.splitTextToSize(
          toPdfText(`${qIdx + 1}. ${q.prompt}`),
          contentWidth - 4
        );

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        const answerLines = doc.splitTextToSize(
          toPdfText(
            `Réponse élève : ${userDisplay} [${item.isCorrect ? 'Correct +1 pt' : 'Incorrect 0 pt'}] | Attendu : ${expectedDisplay}`
          ),
          contentWidth - 6
        );
        const explLines = doc.splitTextToSize(
          toPdfText(`Explication : ${q.explanation}`),
          contentWidth - 6
        );

        const blockHeight =
          promptLines.length * 4.2 + answerLines.length * 4.0 + explLines.length * 4.0 + 4.5;
        ensureSpace(blockHeight);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.8);
        doc.setTextColor(15, 23, 42);
        doc.text(promptLines, margin + 2, y);
        y += promptLines.length * 4.2;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        if (item.isCorrect) {
          doc.setTextColor(4, 120, 87);
        } else {
          doc.setTextColor(190, 18, 60);
        }
        doc.text(answerLines, margin + 4, y);
        y += answerLines.length * 4.0;

        doc.setTextColor(71, 85, 105);
        doc.text(explLines, margin + 4, y);
        y += explLines.length * 4.0 + 3.5;
      });

      y += 2;
    });

    // Subtle page numbers
    const totalPages = doc.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(`Page ${p} / ${totalPages}`, pageWidth - margin, pageHeight - 8, {
        align: 'right',
      });
    }

    const slugName = `${lastName}-${firstName}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    doc.save(`evaluation-ratios-stocks-${slugName || 'eleve'}.pdf`);
  };

  // ===========================================================================
  // RENDER : INTRO SCREEN
  // ===========================================================================
  if (phase === 'intro') {
    return (
      <div className="py-4">
        <form
          onSubmit={handleStartEvaluation}
          className="mx-auto max-w-xl bg-white border border-slate-200 rounded-2xl p-7 sm:p-9 shadow-xs space-y-6"
        >
          <div className="text-center space-y-2.5">
            <div className="w-14 h-14 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <Award className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Évaluation de 5 exercices de gestion de stock
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Test de compétences professionnelles évalué par compétences et noté sur 20 points (4
              questions par exercice).
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="eval-last-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nom de l’élève :
                </label>
                <input
                  id="eval-last-name"
                  type="text"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    if (introError) setIntroError('');
                  }}
                  placeholder="Ex : Dubois"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label
                  htmlFor="eval-first-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Prénom de l’élève :
                </label>
                <input
                  id="eval-first-name"
                  type="text"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (introError) setIntroError('');
                  }}
                  placeholder="Ex : Thomas"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="eval-class"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Classe / Section :
              </label>
              <select
                id="eval-class"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CLASS_OPTIONS.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {introError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {introError}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Commencer l’évaluation
          </button>
        </form>
      </div>
    );
  }

  // ===========================================================================
  // RENDER : CASE BY CASE (1 CASE PER PAGE)
  // ===========================================================================
  if (phase === 'cases') {
    const currentCase = cases[currentCaseIndex];
    const caseAnsweredCount = currentCase.questions.filter(
      (q) => (answers[q.id] ?? '').trim().length > 0
    ).length;

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Progress bar & Student identity */}
        <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-xs space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 tabular-nums">
            <span className="font-bold text-indigo-700">
              Exercice n°{currentCase.caseNumber} sur {cases.length}
            </span>
            <span>
              {firstName.trim()} {lastName.trim()} · {studentClass}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {cases.map((c, idx) => {
              const isCurrent = idx === currentCaseIndex;
              const isDone = idx < currentCaseIndex;
              return (
                <div
                  key={c.id}
                  className={`h-2 rounded-full transition-colors ${
                    isCurrent
                      ? 'bg-indigo-600'
                      : isDone
                      ? 'bg-emerald-500'
                      : 'bg-slate-200'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Active Case Card */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
          {/* Dark Navy Context Banner */}
          <div className="bg-slate-900 text-white p-6 sm:p-7 space-y-3">
            <p className="text-xs sm:text-sm font-bold text-amber-400">
              {currentCase.headerTag}
            </p>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">
                {currentCase.title}
              </h2>
              {currentCase.subtitle && (
                <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {renderStockColoredText(currentCase.subtitle, 'dark')}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2 tabular-nums">
              {currentCase.dataBadges.map((badge, i) => (
                <div
                  key={i}
                  className={`rounded-lg border px-3 py-1.5 text-xs ${
                    badge.highlight
                      ? 'border-amber-400/50 bg-amber-500/15 text-amber-300 font-semibold'
                      : 'border-slate-700 bg-slate-800/90 text-slate-200'
                  }`}
                >
                  <span className="opacity-80">{renderStockColoredText(badge.label, 'dark')} : </span>
                  <span className="font-bold">{renderStockColoredText(badge.value, 'dark')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Questions Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {currentCase.questions.map((q, qIdx) => {
              const userVal = answers[q.id] ?? '';
              return (
                <div
                  key={q.id}
                  className="pb-5 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-3"
                >
                  <label
                    htmlFor={q.inputMode === 'numeric' ? q.id : undefined}
                    className="block text-sm sm:text-base font-bold text-slate-900 leading-relaxed"
                  >
                    {qIdx + 1}. {renderStockColoredText(q.prompt)}
                  </label>

                  {q.inputMode === 'numeric' ? (
                    <div className="flex items-center gap-3">
                      <input
                        id={q.id}
                        type="text"
                        inputMode="decimal"
                        value={userVal}
                        onChange={(e) => setAnswer(q.id, e.target.value)}
                        placeholder={q.placeholder ?? 'Votre réponse...'}
                        className="w-full sm:w-64 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {q.unitLabel && (
                        <span className="text-xs sm:text-sm font-medium text-slate-500">
                          {q.unitLabel}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {q.options?.map((opt) => {
                        const selected = userVal === opt.id;
                        return (
                          <label
                            key={opt.id}
                            className={`flex items-start gap-3 p-3.5 rounded-xl border text-xs sm:text-sm cursor-pointer transition-colors ${
                              selected
                                ? 'border-indigo-600 bg-indigo-50/70 text-slate-950 font-medium'
                                : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 text-slate-800'
                            }`}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              checked={selected}
                              onChange={() => setAnswer(q.id, opt.id)}
                              className="mt-0.5 accent-indigo-600"
                            />
                            <span className="leading-relaxed">
                              {renderStockColoredText(opt.text)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {teacherMode && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950 tabular-nums">
                      <span className="font-bold">Corrigé enseignant : </span>
                      {q.inputMode === 'numeric' && q.expectedNumeric !== undefined
                        ? `${formatFrNumber(q.expectedNumeric, 2)} ${q.unitLabel ?? ''} — `
                        : `${q.options?.find((o) => o.id === q.correctOptionId)?.text ?? ''} — `}
                      {renderStockColoredText(q.explanation)}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-2 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                <span>
                  Réponses saisies sur cet exercice : {caseAnsweredCount} /{' '}
                  {currentCase.questions.length}
                </span>
              </div>
              <button
                type="button"
                onClick={handleValidateCase}
                className="w-full py-3.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>
                  {currentCaseIndex < cases.length - 1
                    ? 'Valider et passer à l’exercice suivant'
                    : 'Valider et voir les résultats'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===========================================================================
  // RENDER : RESULTS & COMPETENCY SUMMARY SCREEN
  // ===========================================================================
  const scoreBadgeClass =
    results.scoreOutOf20 >= 14
      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
      : results.scoreOutOf20 >= 10
      ? 'bg-amber-50 border-amber-200 text-amber-700'
      : 'bg-rose-50 border-rose-200 text-rose-700';

  const feedbackText =
    results.scoreOutOf20 >= 16
      ? 'Excellente maîtrise des calculs et de l’analyse commerciale des stocks.'
      : results.scoreOutOf20 >= 12
      ? 'Bonne maîtrise globale. Consultez le corrigé détaillé ci-dessous pour perfectionner certains points.'
      : results.scoreOutOf20 >= 10
      ? 'Maîtrise fragile. Revoyez les formules et entraînez-vous sur les exercices ciblés.'
      : 'Des difficultés persistent. Consultez le corrigé détaillé ci-dessous et reprenez le simulateur et les exercices.';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Main Results Summary Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-9 shadow-xs space-y-7">
        {/* Centered Header + Score / 20 */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Award className="w-7 h-7" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Résultats de l’évaluation</h2>
          <p className="text-sm text-slate-500">
            {firstName.trim()} {lastName.trim()} ({studentClass}) - {evaluationDateStr}
          </p>

          <div className="pt-1">
            <div
              className={`inline-flex items-center justify-center rounded-2xl border px-7 py-3 text-3xl sm:text-4xl font-extrabold tabular-nums ${scoreBadgeClass}`}
            >
              {formatFrNumber(results.scoreOutOf20, 1)} / 20
            </div>
          </div>

          <p className="mx-auto max-w-xl text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
            {feedbackText}
          </p>
        </div>

        {/* Competency Matrix Table */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">Évaluation par compétences</h3>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="rounded-md border border-rose-200 bg-rose-100 text-rose-800 px-2 py-0.5">
                Non maîtrisé
              </span>
              <span className="rounded-md border border-amber-200 bg-amber-100 text-amber-800 px-2 py-0.5">
                Insuffisamment maîtrisé
              </span>
              <span className="rounded-md border border-emerald-300 bg-emerald-100 text-emerald-800 px-2 py-0.5">
                Correctement maîtrisé
              </span>
              <span className="rounded-md border border-emerald-700 bg-emerald-700 text-white px-2 py-0.5">
                Totalement maîtrisé
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-xs sm:text-sm text-left border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="py-3 px-4 font-semibold">L’élève est capable de :</th>
                  <th className="py-3 px-2.5 text-center font-semibold whitespace-nowrap">Q1</th>
                  <th className="py-3 px-2.5 text-center font-semibold whitespace-nowrap">Q2</th>
                  <th className="py-3 px-2.5 text-center font-semibold whitespace-nowrap">Q3</th>
                  <th className="py-3 px-2.5 text-center font-semibold whitespace-nowrap">Q4</th>
                  <th className="py-3 px-4 text-center font-semibold whitespace-nowrap">
                    Niveau de maîtrise
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {results.competencyMatrix.map((row) => (
                  <tr key={row.caseNumber}>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{row.label}</td>
                    {row.questionStatuses.map((qs) => (
                      <td key={qs.questionNumber} className="py-3.5 px-2.5 text-center">
                        {qs.isCorrect ? (
                          <span
                            className="inline-flex items-center justify-center rounded-md border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800"
                            title={`Question ${qs.questionNumber} réussie`}
                          >
                            OK
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center justify-center rounded-md border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700"
                            title={`Question ${qs.questionNumber} non réussie`}
                          >
                            X
                          </span>
                        )}
                      </td>
                    ))}
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap ${row.mastery.badgeClass}`}
                      >
                        {row.mastery.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3 no-print">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>Télécharger l’évaluation et le corrigé (PDF)</span>
          </button>

          <button
            type="button"
            onClick={handleNewEvaluation}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-500 border border-amber-500 text-slate-950 text-sm font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Nouvelle évaluation</span>
          </button>
        </div>
      </div>

      {/* Detailed Correction Case by Case */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900 px-1">
          Corrigé détaillé des 5 exercices
        </h3>
        {results.perCase.map((caseBlock) => (
          <div
            key={caseBlock.evalCase.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
          >
            <div className="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-amber-400">
                  {caseBlock.evalCase.headerTag}
                </div>
                <div className="text-sm sm:text-base font-bold text-white">
                  {caseBlock.evalCase.title}
                </div>
              </div>
              <div className="text-sm font-bold tabular-nums text-white bg-slate-800 border border-slate-700 rounded-lg px-3 py-1">
                {caseBlock.earned} / {caseBlock.max}
              </div>
            </div>

            <div className="p-5 space-y-3.5">
              <div className="flex flex-wrap gap-2 text-xs text-slate-600 tabular-nums">
                {caseBlock.evalCase.dataBadges.map((b, i) => (
                  <span
                    key={i}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1"
                  >
                    <strong>{renderStockColoredText(b.label)} :</strong>{' '}
                    {renderStockColoredText(b.value)}
                  </span>
                ))}
              </div>

              <div className="space-y-3">
                {caseBlock.items.map((item, qIdx) => {
                  const q = item.question;
                  const expectedDisplay =
                    q.inputMode === 'numeric' && q.expectedNumeric !== undefined
                      ? `${formatFrNumber(q.expectedNumeric, 2)} ${q.unitLabel ?? ''}`.trim()
                      : q.options?.find((o) => o.id === q.correctOptionId)?.text ?? '';
                  const userDisplay =
                    q.inputMode === 'mcq'
                      ? q.options?.find((o) => o.id === item.userVal)?.text ?? 'Sans réponse'
                      : item.userVal.trim() || 'Sans réponse';

                  return (
                    <div
                      key={q.id}
                      className={`rounded-xl border p-4 space-y-1.5 text-xs sm:text-sm ${
                        item.isCorrect
                          ? 'border-emerald-200 bg-emerald-50/40'
                          : 'border-rose-200 bg-rose-50/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {qIdx + 1}. {renderStockColoredText(q.prompt)}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-bold text-xs whitespace-nowrap ${
                            item.isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {item.isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Correct (+1 pt)
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4" /> Incorrect (0 pt)
                            </>
                          )}
                        </span>
                      </div>

                      <p className="text-slate-700 tabular-nums">
                        <strong>Votre réponse :</strong> {renderStockColoredText(userDisplay)}
                        {!item.isCorrect && (
                          <>
                            {' '}
                            · <strong className="text-emerald-800">Attendu :</strong>{' '}
                            {renderStockColoredText(expectedDisplay)}
                          </>
                        )}
                      </p>

                      <p className="text-slate-600 tabular-nums">
                        <strong>Explication :</strong> {renderStockColoredText(q.explanation)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
