import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
  RotateCcw,
  Shuffle,
  TrendingUp,
} from 'lucide-react';
import { PRODUCT_CATALOG } from '../data/catalog';
import { PeriodDays, ProductItem } from '../types/stock';
import {
  calculateStockRatios,
  formatCurrencyHT,
  formatFrNumber,
} from '../utils/calculations';

export const SimulatorSection: React.FC = () => {
  const [selectedProduct, setSelectedProduct] = useState<ProductItem>(PRODUCT_CATALOG[1]); // Sac à dos 20L
  const [analysisMode, setAnalysisMode] = useState<'quantite' | 'valeur'>('quantite');
  const [periodDays, setPeriodDays] = useState<PeriodDays>(30);
  const [si, setSi] = useState<number>(90);
  const [sf, setSf] = useState<number>(70);
  const [soldQty, setSoldQty] = useState<number>(320);
  const [orderFreqDays, setOrderFreqDays] = useState<number>(10);

  const ratios = useMemo(
    () =>
      calculateStockRatios({
        si,
        sf,
        soldQty,
        unitPriceHT: selectedProduct.unitPriceHT,
        periodDays,
        orderFreqDays,
      }),
    [si, sf, soldQty, selectedProduct.unitPriceHT, periodDays, orderFreqDays]
  );

  const loadPreset = (presetId: string) => {
    if (presetId === 'atelier_a') {
      const p = PRODUCT_CATALOG.find((x) => x.ref === 'SP-02')!;
      setSelectedProduct(p);
      setPeriodDays(30);
      setSi(90);
      setSf(70);
      setSoldQty(320);
      setOrderFreqDays(10);
    } else if (presetId === 'atelier_b') {
      const p = PRODUCT_CATALOG.find((x) => x.ref === 'SP-03')!;
      setSelectedProduct(p);
      setPeriodDays(30);
      setSi(40);
      setSf(60);
      setSoldQty(25);
      setOrderFreqDays(30);
    } else if (presetId === 'maison_douceur') {
      const p = PRODUCT_CATALOG.find((x) => x.ref === 'MA-01')!;
      setSelectedProduct(p);
      setPeriodDays(30);
      setSi(120);
      setSf(80);
      setSoldQty(350);
      setOrderFreqDays(12);
    } else if (presetId === 'papeterie') {
      const p = PRODUCT_CATALOG.find((x) => x.ref === 'PA-01')!;
      setSelectedProduct(p);
      setPeriodDays(30);
      setSi(180);
      setSf(120);
      setSoldQty(600);
      setOrderFreqDays(10);
    }
  };

  const handleRandomProduct = () => {
    const p = PRODUCT_CATALOG[Math.floor(Math.random() * PRODUCT_CATALOG.length)];
    const randSi = Math.floor(Math.random() * 14 + 4) * 10;
    const randSf = Math.floor(Math.random() * 12 + 2) * 10;
    const randSm = (randSi + randSf) / 2;
    const mult = [0.5, 1.2, 2, 2.5, 3.5, 4][Math.floor(Math.random() * 6)];
    setSelectedProduct(p);
    setSi(randSi);
    setSf(randSf);
    setSoldQty(Math.round(randSm * mult));
    setOrderFreqDays(p.typicalOrderFreqDays);
  };

  // Timeline visualization scaling
  const timelineMax = Math.max(45, orderFreqDays * 1.6, Math.min(90, ratios.vrExact * 1.15));
  const vrBarPct = Math.min(100, Math.round((ratios.vrExact / timelineMax) * 100));
  const freqBarPct = Math.min(100, Math.round((orderFreqDays / timelineMax) * 100));

  const statusStyles = {
    rupture: {
      container: 'bg-rose-50 border-rose-200 text-rose-950',
      badge: 'text-rose-700',
      bar: 'bg-rose-600',
      icon: AlertTriangle,
    },
    surstock: {
      container: 'bg-amber-50 border-amber-200 text-amber-950',
      badge: 'text-amber-800',
      bar: 'bg-amber-500',
      icon: AlertTriangle,
    },
    equilibre: {
      container: 'bg-emerald-50 border-emerald-200 text-emerald-950',
      badge: 'text-emerald-700',
      bar: 'bg-emerald-600',
      icon: CheckCircle2,
    },
  }[ratios.risk];

  const StatusIcon = statusStyles.icon;

  return (
    <div className="space-y-6">
      {/* Top workspace toolbar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
          Testez l’impact des variations de stock sur vos ratios SM, CR et VR
        </h2>
      </div>

      {/* Product & Period Selection Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900">
            Choisissez votre produit et la période d’analyse :
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => loadPreset('atelier_a')}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              Cas Sac à dos 20L
            </button>
            <button
              type="button"
              onClick={() => loadPreset('atelier_b')}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              Cas Tente 2 places
            </button>
            <button
              type="button"
              onClick={() => loadPreset('maison_douceur')}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
            >
              Cas Coffret Hiver
            </button>
            <button
              type="button"
              onClick={handleRandomProduct}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Produit aléatoire (105 réf.)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-7">
            <label
              htmlFor="sim-product-select"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Produit du catalogue (105 références)
            </label>
            <select
              id="sim-product-select"
              value={selectedProduct.id}
              onChange={(e) => {
                const found = PRODUCT_CATALOG.find((p) => p.id === e.target.value);
                if (found) {
                  setSelectedProduct(found);
                  setOrderFreqDays(found.typicalOrderFreqDays);
                }
              }}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {PRODUCT_CATALOG.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.ref}] {p.name} — {p.unitPriceHT} € HT
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-5">
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Période d’analyse
            </span>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {([30, 90, 360] as PeriodDays[]).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setPeriodDays(days)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    periodDays === days
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {days === 30 ? 'Mois (30 j)' : days === 90 ? 'Trim. (90 j)' : 'Année (360 j)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Two-zone sandbox layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Interactive Stage (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active product banner */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs text-slate-500 font-medium">
                  Réf. <span className="font-mono">{selectedProduct.ref}</span> ·{' '}
                  {selectedProduct.sectorLabel} · Prix unitaire HT :{' '}
                  <span className="font-mono tabular-nums">{selectedProduct.unitPriceHT} €</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">{selectedProduct.name}</h3>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setAnalysisMode('quantite')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    analysisMode === 'quantite'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Analyse en quantités
                </button>
                <button
                  type="button"
                  onClick={() => setAnalysisMode('valeur')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    analysisMode === 'valeur'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Analyse en valeur (€ HT)
                </button>
              </div>
            </div>

            {/* 3 Primary Ratio Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 p-4">
                <div className="text-xs font-bold text-emerald-950">Stock Moyen (SM)</div>
                <div className="mt-1.5 text-2xl font-extrabold text-emerald-700 font-mono">
                  {analysisMode === 'quantite'
                    ? `${formatFrNumber(ratios.sm, 1)}`
                    : formatCurrencyHT(ratios.smValueHT)}
                </div>
                <div className="text-xs text-emerald-900/80 mt-1">
                  {analysisMode === 'quantite'
                    ? `${selectedProduct.unitPlural} en moyenne`
                    : `soit ${formatFrNumber(ratios.sm, 1)} ${selectedProduct.unitPlural}`}
                </div>
              </div>

              <div className="rounded-xl border border-violet-200 bg-violet-50/90 p-4">
                <div className="text-xs font-bold text-violet-950">
                  Coefficient de Rotation (CR)
                </div>
                <div className="mt-1.5 text-2xl font-extrabold text-violet-700 font-mono">
                  {formatFrNumber(ratios.cr, 2)}
                </div>
                <div className="text-xs text-violet-900/80 mt-1">
                  ≈ {ratios.recommendedOrders}{' '}
                  {ratios.recommendedOrders > 1 ? 'commandes à prévoir' : 'commande à prévoir'}
                </div>
              </div>

              <div className="rounded-xl border border-sky-200 bg-sky-50/90 p-4">
                <div className="text-xs font-bold text-sky-950">Vitesse de Rotation (VR)</div>
                <div className="mt-1.5 text-2xl font-extrabold text-sky-700 font-mono">
                  {formatFrNumber(ratios.vrExact, 1)} j
                </div>
                <div className="text-xs text-sky-900/80 mt-1">
                  Arrondi entier sup. : {ratios.vrCeil} jours
                </div>
              </div>
            </div>

            {/* Visual Timeline Comparison: VR vs Order Frequency */}
            <div className="rounded-xl border border-slate-200 p-5 space-y-4 tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900">
                  Comparaison visuelle : Temps moyen des produits en stock (
                  <span className="bg-sky-200/85 text-sky-950 px-1 py-0.5 rounded-xs font-mono">
                    VR
                  </span>
                  ) / Rythme de commande
                </h4>
                <span className="text-xs font-mono text-slate-500 shrink-0">
                  Base {periodDays} jours
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between items-center text-xs font-semibold mb-1 gap-2">
                    <span className="text-slate-700">
                      <span className="bg-sky-200/85 text-sky-950 font-bold px-1.5 py-0.5 rounded-xs">
                        Vitesse de rotation
                      </span>{' '}
                      (durée moyenne de stockage des produits)
                    </span>
                    <span className="font-mono text-slate-900 shrink-0">
                      {formatFrNumber(ratios.vrExact, 1)} jours
                    </span>
                  </div>
                  <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${statusStyles.bar}`}
                      style={{ width: `${Math.max(4, vrBarPct)}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs font-semibold mb-1 gap-2">
                    <span className="text-slate-700">Fréquence de commande :</span>
                    <span className="font-mono text-indigo-700 shrink-0">
                      tous les {orderFreqDays} jours
                    </span>
                  </div>
                  <div className="h-4 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all duration-200"
                      style={{ width: `${Math.max(4, freqBarPct)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Diagnostic Result */}
              <div className={`rounded-xl border p-4 ${statusStyles.container}`}>
                <div className={`flex items-center gap-2 font-bold text-sm ${statusStyles.badge}`}>
                  <StatusIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{ratios.riskLabel}</span>
                </div>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed">{ratios.riskExplanation}</p>
              </div>
            </div>

            {/* Step-by-step live math verification */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-2.5 tabular-nums">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                <TrendingUp className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                <span>Détail des calculs en direct</span>
              </div>
              <div className="grid grid-cols-1 gap-2 text-xs sm:text-sm font-mono text-slate-800">
                {analysisMode === 'quantite' ? (
                  <>
                    <div className="bg-white border border-slate-200 rounded-lg px-3 py-2">
                      <span className="bg-emerald-200/80 text-emerald-950 font-bold px-1.5 py-0.5 rounded-xs">
                        SM
                      </span>{' '}
                      = ({si} + {sf}) ÷ 2 ={' '}
                      <strong className="font-bold text-emerald-700">
                        {formatFrNumber(ratios.sm, 1)}
                      </strong>{' '}
                      {selectedProduct.unitPlural}
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg px-3 py-2">
                      <span className="bg-violet-200/80 text-violet-950 font-bold px-1.5 py-0.5 rounded-xs">
                        CR
                      </span>{' '}
                      = {soldQty} ÷{' '}
                      <span className="bg-emerald-200/80 text-emerald-950 font-bold px-1.5 py-0.5 rounded-xs">
                        {formatFrNumber(ratios.sm, 1)}
                      </span>{' '}
                      ={' '}
                      <strong className="font-bold text-violet-700">
                        {formatFrNumber(ratios.cr, 2)}
                      </strong>{' '}
                      renouvellements
                    </div>
                  </>
                ) : (
                  <>
                    <div className="bg-white border border-slate-200 rounded-lg px-3 py-2">
                      <span className="bg-emerald-200/80 text-emerald-950 font-bold px-1.5 py-0.5 rounded-xs">
                        SM HT
                      </span>{' '}
                      = ({formatCurrencyHT(si * selectedProduct.unitPriceHT)} +{' '}
                      {formatCurrencyHT(sf * selectedProduct.unitPriceHT)}) ÷ 2 ={' '}
                      <strong className="font-bold text-emerald-700">
                        {formatCurrencyHT(ratios.smValueHT)}
                      </strong>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg px-3 py-2">
                      <span className="bg-violet-200/80 text-violet-950 font-bold px-1.5 py-0.5 rounded-xs">
                        CR
                      </span>{' '}
                      = {formatCurrencyHT(soldQty * selectedProduct.unitPriceHT)} ÷{' '}
                      <span className="bg-emerald-200/80 text-emerald-950 font-bold px-1.5 py-0.5 rounded-xs">
                        {formatCurrencyHT(ratios.smValueHT)}
                      </span>{' '}
                      ={' '}
                      <strong className="font-bold text-violet-700">
                        {formatFrNumber(ratios.crValue, 2)}
                      </strong>
                    </div>
                  </>
                )}
                <div className="bg-white border border-slate-200 rounded-lg px-3 py-2">
                  <span className="bg-sky-200/85 text-sky-950 font-bold px-1.5 py-0.5 rounded-xs">
                    VR
                  </span>{' '}
                  = {periodDays} jours ÷{' '}
                  <span className="bg-violet-200/80 text-violet-950 font-bold px-1.5 py-0.5 rounded-xs">
                    {formatFrNumber(ratios.cr, 2)}
                  </span>{' '}
                  ={' '}
                  <strong className="font-bold text-sky-700">
                    {formatFrNumber(ratios.vrExact, 2)} jours
                  </strong>{' '}
                  (soit {ratios.vrCeil} jours)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Zone: Parameter Control Deck (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Paramètres du stock</h3>
            <button
              type="button"
              onClick={() => loadPreset('atelier_a')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          </div>

          {/* SI slider */}
          <div className="tabular-nums">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
              <label htmlFor="sim-si">Stock Initial (SI)</label>
              <span className="font-mono text-indigo-700">
                {si} {selectedProduct.unitPlural} ({formatCurrencyHT(si * selectedProduct.unitPriceHT)})
              </span>
            </div>
            <input
              id="sim-si"
              type="range"
              min={10}
              max={400}
              step={5}
              value={si}
              onChange={(e) => setSi(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* SF slider */}
          <div className="tabular-nums">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
              <label htmlFor="sim-sf">Stock Final (SF)</label>
              <span className="font-mono text-indigo-700">
                {sf} {selectedProduct.unitPlural} ({formatCurrencyHT(sf * selectedProduct.unitPriceHT)})
              </span>
            </div>
            <input
              id="sim-sf"
              type="range"
              min={10}
              max={400}
              step={5}
              value={sf}
              onChange={(e) => setSf(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* Sold Qty slider */}
          <div className="tabular-nums">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
              <label htmlFor="sim-sold">Quantités vendues sur la période</label>
              <span className="font-mono text-indigo-700">
                {soldQty} {selectedProduct.unitPlural} (CA :{' '}
                {formatCurrencyHT(soldQty * selectedProduct.unitPriceHT)})
              </span>
            </div>
            <input
              id="sim-sold"
              type="range"
              min={10}
              max={1200}
              step={10}
              value={soldQty}
              onChange={(e) => setSoldQty(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* Order frequency slider */}
          <div className="tabular-nums">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
              <label htmlFor="sim-freq">Fréquence de commande / Délai fournisseur</label>
              <span className="font-mono text-indigo-700">Tous les {orderFreqDays} jours</span>
            </div>
            <input
              id="sim-freq"
              type="range"
              min={3}
              max={45}
              step={1}
              value={orderFreqDays}
              onChange={(e) => setOrderFreqDays(Number(e.target.value))}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          {/* Commercial action advice */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-800">
              <PackageCheck className="w-4 h-4 text-indigo-600" aria-hidden="true" />
              <span>Recommandation commerciale</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {ratios.risk === 'rupture'
                ? 'Raccourcissez l’intervalle entre deux commandes, passez un réassort anticipé ou augmentez le stock de sécurité avant une opération promotionnelle.'
                : ratios.risk === 'surstock'
                ? 'Freinez ou suspendez temporairement les commandes fournisseurs et dynamisez l’écoulement (tête de gondole, mise en avant, offre promotionnelle ciblée).'
                : 'Maintenez ce rythme de réapprovisionnement tout en surveillant les variations saisonnières sur les prochains mois.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
