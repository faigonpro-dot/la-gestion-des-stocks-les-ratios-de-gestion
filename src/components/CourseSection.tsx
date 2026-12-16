import React, { useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Package,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

export const CourseSection: React.FC = () => {
  const [highlightedRow, setHighlightedRow] = useState<'si' | 'sf' | 'both'>('both');
  const [glaciereScenario, setGlaciereScenario] = useState<'saisonnier' | 'ralentissement'>('saisonnier');
  const [ballonTarget, setBallonTarget] = useState<number>(100);
  const [vrDemoFreq, setVrDemoFreq] = useState<number>(15);
  const [vrDemoDays, setVrDemoDays] = useState<number>(10);

  const ballonCr = ballonTarget / 40;
  const ballonOrders = Math.ceil(ballonCr);

  const quarters =
    glaciereScenario === 'saisonnier'
      ? [
          { label: '1er trimestre', sm: 120, note: 'Avant-saison' },
          { label: '2e trimestre', sm: 80, note: 'Arrivée des beaux jours' },
          { label: '3e trimestre', sm: 30, note: 'Pic de demande estival' },
          { label: '4e trimestre', sm: 110, note: 'Reconstitution hors-saison' },
        ]
      : [
          { label: '1er trimestre', sm: 60, note: 'Niveau initial sain' },
          { label: '2e trimestre', sm: 95, note: 'Les sorties freinent' },
          { label: '3e trimestre', sm: 135, note: 'Accumulation en réserve' },
          { label: '4e trimestre', sm: 175, note: 'Surstock critique' },
        ];


  const vrDiagnosis =
    vrDemoDays < vrDemoFreq
      ? {
          status: 'Risque de rupture de stock',
          tone: 'text-rose-700 bg-rose-50 border-rose-200',
          detail: `Vous commandez tous les ${vrDemoFreq} jours mais le stock est vendu en ${vrDemoDays} jours : le point de vente risque de manquer de marchandise avant la livraison.`,
        }
      : vrDemoDays > vrDemoFreq * 1.8
      ? {
          status: 'Risque de surstock',
          tone: 'text-amber-800 bg-amber-50 border-amber-200',
          detail: `Le produit reste ${vrDemoDays} jours en stock alors que vous commandez tous les ${vrDemoFreq} jours : le coût de stockage et le risque d'invendus augmentent.`,
        }
      : {
          status: 'Rotation maîtrisée',
          tone: 'text-emerald-800 bg-emerald-50 border-emerald-200',
          detail: `La durée de stockage (${vrDemoDays} j) reste cohérente avec votre rythme de commande (${vrDemoFreq} j).`,
        };

  return (
    <div className="space-y-10">
      {/* Section 1: Introduction & 3 Pillars */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Pourquoi calculer les ratios de gestion des stocks ?
          </h2>
          <p className="mt-2 text-slate-600 w-full text-justify leading-relaxed">
            En point de vente ou en e-commerce, gérer un stock consiste à trouver le juste équilibre
            entre <strong>disponibilité produit</strong> et <strong>maîtrise des coûts</strong>.
            Les ratios permettent de piloter l’activité à partir de la fiche de stock et des
            tableaux de bord commerciaux. Et voici les principaux objectifs d’une bonne gestion de
            stock :
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="flex items-center gap-2.5 text-rose-700 font-semibold text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Éviter les ruptures de stock</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Un produit manquant entraîne une perte de chiffre d’affaires immédiate, une
              insatisfaction client et un risque de perte de fidélité.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="flex items-center gap-2.5 text-amber-700 font-semibold text-sm">
              <Package className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Éviter les surstocks</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Un stock trop élevé immobilise de la trésorerie, occupe de l’espace (réserve ou
              linéaire) et augmente le risque de démarque (casse, vol, péremption).
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="flex items-center gap-2.5 text-indigo-700 font-semibold text-sm">
              <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Piloter approvisionnements &amp; promos</span>
            </div>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Anticiper les commandes auprès des fournisseurs ou de la centrale d’achat et ajuster
              les quantités lors des opérations promotionnelles ou saisonnières.
            </p>
          </div>
        </div>

        {/* Interactive Fiche de Stock directly inspired by Slide 2 */}
        <div className="mt-8 pt-6 border-t border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Repérer le Stock Initial (SI) et le Stock Final (SF) sur une fiche de stock
              </h3>
              <p className="text-sm text-slate-600">
                Cliquez sur <span className="font-bold text-amber-700">SI</span> ou{' '}
                <span className="font-bold text-fuchsia-700">SF</span> pour visualiser comment les
                données de la fiche alimentent le calcul du Stock Moyen.
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg shrink-0">
              <button
                type="button"
                onClick={() => setHighlightedRow('si')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  highlightedRow === 'si'
                    ? 'bg-amber-300 border-amber-500 text-amber-950 shadow-xs'
                    : 'bg-amber-100 border-amber-300 text-amber-950 hover:bg-amber-200'
                }`}
              >
                Repérer SI
              </button>
              <button
                type="button"
                onClick={() => setHighlightedRow('sf')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  highlightedRow === 'sf'
                    ? 'bg-fuchsia-300 border-fuchsia-500 text-fuchsia-950 shadow-xs'
                    : 'bg-fuchsia-100 border-fuchsia-300 text-fuchsia-950 hover:bg-fuchsia-200'
                }`}
              >
                Repérer SF
              </button>
              <button
                type="button"
                onClick={() => setHighlightedRow('both')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  highlightedRow === 'both'
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Voir SI + SF
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-xs sm:text-sm text-left border-collapse tabular-nums">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="py-2.5 px-3 font-semibold" colSpan={5}>
                    Référence : <span className="font-mono">X512</span> · Désignation :{' '}
                    <span className="font-semibold">Produit A</span>
                  </th>
                </tr>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 text-xs">
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-3">Libellé</th>
                  <th className="py-2 px-3 text-right">Qté entrées</th>
                  <th className="py-2 px-3 text-right">Qté sorties</th>
                  <th className="py-2 px-3 text-right">Stock Q.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr
                  className={
                    highlightedRow === 'si' || highlightedRow === 'both'
                      ? 'bg-amber-200/85 text-slate-950 font-semibold'
                      : 'bg-white text-slate-700'
                  }
                >
                  <td className="py-2.5 px-3 font-mono">01/01/N</td>
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-amber-950 mr-1.5">[SI]</span> En stock
                  </td>
                  <td className="py-2.5 px-3 text-right">—</td>
                  <td className="py-2.5 px-3 text-right">—</td>
                  <td className="py-2.5 px-3 text-right font-bold">100</td>
                </tr>
                <tr className="bg-white text-slate-600">
                  <td className="py-2.5 px-3 font-mono">03/01/N</td>
                  <td className="py-2.5 px-3">Ventes réalisées</td>
                  <td className="py-2.5 px-3 text-right">—</td>
                  <td className="py-2.5 px-3 text-right">50</td>
                  <td className="py-2.5 px-3 text-right">50</td>
                </tr>
                <tr className="bg-white text-slate-600">
                  <td className="py-2.5 px-3 font-mono">07/01/N</td>
                  <td className="py-2.5 px-3">Livraison</td>
                  <td className="py-2.5 px-3 text-right">310</td>
                  <td className="py-2.5 px-3 text-right">—</td>
                  <td className="py-2.5 px-3 text-right">360</td>
                </tr>
                <tr
                  className={
                    highlightedRow === 'sf' || highlightedRow === 'both'
                      ? 'bg-fuchsia-200/85 text-slate-950 font-semibold'
                      : 'bg-white text-slate-700'
                  }
                >
                  <td className="py-2.5 px-3 font-mono">10/01/N</td>
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-fuchsia-950 mr-1.5">[SF]</span> En stock
                  </td>
                  <td className="py-2.5 px-3 text-right">—</td>
                  <td className="py-2.5 px-3 text-right">100</td>
                  <td className="py-2.5 px-3 text-right font-bold">260</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2.5 text-xs sm:text-sm text-slate-600 tabular-nums">
            Lecture directe : en quantités,{' '}
            <span className="font-bold text-amber-700">SI = 100</span> et{' '}
            <span className="font-bold text-fuchsia-700">SF = 260</span> →{' '}
            <span className="font-bold text-emerald-700">SM</span> = (
            <span className="font-bold text-amber-700">100</span> +{' '}
            <span className="font-bold text-fuchsia-700">260</span>) / 2 ={' '}
            <span className="font-bold text-emerald-700">180 unités</span>.
          </p>
        </div>
      </section>

      {/* Section 2: 1er RATIO — Le Stock Moyen (SM) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              1<sup>er</sup> RATIO :{' '}
              <span className="text-emerald-700">Le Stock Moyen (SM)</span>
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Le stock moyen représente la quantité moyenne (ou la valeur moyenne HT) détenue en
              stock sur une période donnée (mois, trimestre, année). Il est particulièrement utile
              pour observer les produits à forte saisonnalité.
            </p>

            {/* Formula box */}
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-5 text-center">
              <div className="text-xs font-semibold uppercase tracking-wide text-indigo-700 mb-3">
                Formule du Stock Moyen
              </div>
              <div className="inline-flex flex-wrap items-center justify-center gap-2 font-mono text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                <span className="bg-emerald-200/80 text-emerald-950 px-2 py-0.5 rounded-sm">
                  Stock Moyen (SM)
                </span>
                <span>=</span>
                <div className="inline-flex flex-col items-center">
                  <div className="flex flex-wrap items-center justify-center gap-1.5 pb-1.5">
                    <span className="bg-amber-200/90 text-amber-950 px-2 py-0.5 rounded-sm">
                      Stock Initial
                    </span>
                    <span>+</span>
                    <span className="bg-fuchsia-200/90 text-fuchsia-950 px-2 py-0.5 rounded-sm">
                      Stock Final
                    </span>
                  </div>
                  <div className="w-full border-t-2 border-slate-800 pt-1 text-center">2</div>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-600">
                S’exprime en quantités (unités) ou en valeur (€ HT) selon l’objectif d’analyse.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 space-y-1.5">
              <p className="font-semibold text-slate-900">À quoi sert-il ?</p>
              <p>
                • Si le SM <strong>diminue</strong> à l’approche d’une saison : les sorties
                s’accélèrent avec la demande (ex. glacières en été).
              </p>
              <p>
                • Si le SM <strong>augmente sur plusieurs périodes consécutives</strong> alors que
                les ventes ne suivent pas : le produit se vend mal (risque de surstock, il faut réagir).
              </p>
            </div>
          </div>

          {/* Interactive Glacieres / Trend Visualizer */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Exemple interactif : Suivi des glacières sur 4 trimestres
                </h3>
                <p className="text-xs text-slate-500">Basculez entre deux comportements de demande</p>
              </div>
              <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setGlaciereScenario('saisonnier')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    glaciereScenario === 'saisonnier'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Saisonnalité été
                </button>
                <button
                  type="button"
                  onClick={() => setGlaciereScenario('ralentissement')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    glaciereScenario === 'ralentissement'
                      ? 'bg-amber-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Ralentissement ventes
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 tabular-nums">
              {quarters.map((q) => {
                const heightPct = Math.min(100, Math.round((q.sm / 180) * 100));
                return (
                  <div key={q.label} className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col justify-between">
                    <div className="text-xs font-medium text-slate-500">{q.label}</div>
                    <div className="my-3 h-24 flex items-end">
                      <div
                        className={`w-full rounded-t-md transition-all duration-200 ${
                          glaciereScenario === 'saisonnier' ? 'bg-indigo-600' : 'bg-amber-500'
                        }`}
                        style={{ height: `${Math.max(16, heightPct)}%` }}
                      />
                    </div>
                    <div className="text-sm font-bold text-slate-900">SM = {q.sm}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{q.note}</div>
                  </div>
                );
              })}
            </div>

            <div
              className={`rounded-lg border p-3.5 text-xs sm:text-sm flex items-start gap-2.5 ${
                glaciereScenario === 'saisonnier'
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-950'
                  : 'bg-amber-50 border-amber-200 text-amber-950'
              }`}
            >
              {glaciereScenario === 'saisonnier' ? (
                <TrendingDown className="w-4 h-4 shrink-0 mt-0.5 text-indigo-700" aria-hidden="true" />
              ) : (
                <TrendingUp className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
              )}
              <p>
                {glaciereScenario === 'saisonnier'
                  ? 'Le SM baisse durant les 2e et 3e trimestres (120 → 80 → 30) : c’est la conséquence logique de l’arrivée des beaux jours. Le stock diminue selon la demande.'
                  : 'Attention : si le SM ne fait qu’augmenter sur plusieurs trimestres (60 → 95 → 135 → 175), le produit ne se vend plus au rythme prévu. Il faut freiner les commandes et animer les ventes.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: 2ème RATIO — Le Coefficient de Rotation (CR) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              2<sup>ème</sup> RATIO :{' '}
              <span className="text-violet-600">Le Coefficient de Rotation (CR)</span>
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Il indique le nombre de <strong>renouvellements complets</strong> du stock sur une
              période donnée (mois, trimestre, année).
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-center">
                <div className="text-xs font-semibold text-indigo-700 mb-2">En quantité</div>
                <div className="font-mono text-sm font-bold text-slate-900 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="bg-violet-200/80 text-violet-950 px-1.5 py-0.5 rounded-sm">
                    CR
                  </span>
                  <span>= Quantité vendue ÷</span>
                  <span className="bg-emerald-200/80 text-emerald-950 px-1.5 py-0.5 rounded-sm">
                    SM
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-center">
                <div className="text-xs font-semibold text-indigo-700 mb-2">En valeur (€ HT)</div>
                <div className="font-mono text-sm font-bold text-slate-900 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="bg-violet-200/80 text-violet-950 px-1.5 py-0.5 rounded-sm">
                    CR
                  </span>
                  <span>= CA HT ÷</span>
                  <span className="bg-emerald-200/80 text-emerald-950 px-1.5 py-0.5 rounded-sm">
                    SM HT
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 space-y-2">
              <p className="font-semibold text-slate-900">Comment l’interpréter ?</p>
              <p>
                • <strong>CR élevé</strong> : rotation rapide du stock sur une période, les produits
                se vendent très bien (produits courants, saisonniers ou en promotion).
              </p>
              <p>
                • <strong>CR faible</strong> : rotation lente du stock sur une période, les produits
                se vendent moins bien (produits techniques, coûteux ou peu demandés, saison...).
              </p>
            </div>
          </div>

          {/* Interactive Ballons Example */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Exemple : Opération promotionnelle sur des ballons
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Stock moyen constaté : <strong>40 ballons</strong>. Ajustez votre objectif de vente
                mensuel pour déterminer votre coefficient :
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5 tabular-nums">
                <span>Prévision des ventes sur le mois :</span>
                <span className="text-indigo-700 font-mono text-sm">{ballonTarget} ballons</span>
              </div>
              <input
                type="range"
                min={20}
                max={200}
                step={10}
                value={ballonTarget}
                onChange={(e) => setBallonTarget(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
                aria-label="Prévision des ventes de ballons"
              />
              <div className="flex justify-between text-[11px] text-slate-400 tabular-nums mt-1">
                <span>20</span>
                <span>100 (exemple cours)</span>
                <span>200</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-500">Coefficient de rotation</div>
                <div className="mt-1 text-xl font-bold text-violet-700 font-mono">
                  {ballonCr.toLocaleString('fr-FR', { maximumFractionDigits: 2 })}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {ballonTarget} ÷ 40 renouvellements
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-500">Commandes à prévoir</div>
                <div className="mt-1 text-xl font-bold text-slate-900 font-mono">
                  {ballonOrders} {ballonOrders > 1 ? 'commandes' : 'commande'}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Arrondi à l’entier supérieur
                </div>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 bg-white border border-slate-200 rounded-lg p-3 tabular-nums">
              Avec un <strong>stock moyen</strong> de 40 ballons et {ballonTarget} ventes prévues,
              le stock doit être renouvelé{' '}
              <strong className="text-violet-700">
                {ballonCr.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} fois
              </strong>{' '}
              dans le mois : vous devez donc prévoir de passer{' '}
              <strong>
                {ballonOrders} {ballonOrders > 1 ? 'commandes' : 'commande'}
              </strong>
              .
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: 3ème RATIO — La Vitesse/Durée de Rotation (VR/DR) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            3<sup>ème</sup> RATIO :{' '}
            <span className="text-sky-600">La Vitesse/Durée de Rotation (VR/DR)</span>
          </h2>
          <p className="text-slate-600 leading-relaxed">
            La vitesse de rotation (ou durée de rotation) correspond au{' '}
            <strong>nombre de jours</strong> pendant lesquels un produit reste en stock avant d’être
            vendu.
          </p>
        </div>

        {/* Centered Formula Box */}
        <div className="max-w-2xl mx-auto rounded-xl border border-sky-200 bg-sky-50/60 p-5 text-center">
          <div className="text-xs font-semibold uppercase tracking-wide text-sky-700 mb-2.5">
            Formule de la Vitesse de Rotation
          </div>
          <div className="font-mono text-sm sm:text-base font-bold text-slate-900 flex flex-wrap items-center justify-center gap-1.5">
            <span className="bg-sky-200/85 text-sky-950 px-1.5 py-0.5 rounded-sm">VR</span>
            <span>(en jours) = Nombre de jours de la période ÷</span>
            <span className="bg-violet-200/80 text-violet-950 px-1.5 py-0.5 rounded-sm">CR</span>
          </div>
          <p className="mt-2.5 text-xs text-slate-600 tabular-nums">
            Repères commerciaux courants : Mois = <strong>30 jours</strong> · Trimestre ={' '}
            <strong>90 jours</strong> · Année = <strong>360 jours</strong>
          </p>
        </div>

        {/* Full-width Interpretation Box */}
        <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4 sm:p-5 text-sm text-slate-700 space-y-2.5">
          <p className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Plus la durée est longue</strong>, plus le coût de stockage est important
              (immobilisation, espace, démarque). L’entreprise perd de l’argent.
            </span>
          </p>
          <p className="flex items-start gap-2.5">
            <RefreshCw className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Plus la durée est courte</strong>, plus le risque de rupture de stock est
              élevé si les réapprovisionnements ne suivent pas. Les produits se vendent bien mais
              il faut commander régulièrement.
            </span>
          </p>
        </div>

        {/* Full-width Interactive VR Simulator at the bottom */}
        <div className="w-full rounded-xl border border-slate-200 bg-slate-50/60 p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Comprendre l’effet de la vitesse de rotation sur le stock
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
              Déplacez les curseurs pour voir comment le risque de rupture de stock apparaît quand le
              stock s’écoule plus vite que le rythme de passation de commande.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 tabular-nums">
            <div>
              <div className="flex justify-between text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                <span>Commande tous les :</span>
                <span className="font-mono text-indigo-700">{vrDemoFreq} jours</span>
              </div>
              <input
                type="range"
                min={5}
                max={30}
                step={5}
                value={vrDemoFreq}
                onChange={(e) => setVrDemoFreq(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
                aria-label="Fréquence de commande en jours"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                <span>Vitesse de rotation (VR) :</span>
                <span className="font-mono text-sky-700">{vrDemoDays} jours</span>
              </div>
              <input
                type="range"
                min={5}
                max={75}
                step={5}
                value={vrDemoDays}
                onChange={(e) => setVrDemoDays(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
                aria-label="Vitesse de rotation en jours"
              />
            </div>
          </div>

          <div className={`rounded-xl border p-4 ${vrDiagnosis.tone}`}>
            <div className="flex items-center gap-2 font-bold text-sm">
              {vrDemoDays < vrDemoFreq ? (
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{vrDiagnosis.status}</span>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed">{vrDiagnosis.detail}</p>
          </div>
        </div>
      </section>
    </div>
  );
};
