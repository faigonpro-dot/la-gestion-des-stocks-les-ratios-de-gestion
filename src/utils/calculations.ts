import { PRODUCT_CATALOG, STORE_BRANDS } from '../data/catalog';
import {
  CaseReferenceProduct,
  EvaluationCase,
  EvaluationQuestion,
  ExerciseType,
  GeneratedExercise,
  GuidedCaseStudy,
  PeriodDays,
  ProductItem,
  RiskStatus,
  SectorId,
  StockRatiosResult,
} from '../types/stock';

export function formatFrNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  const rounded = Number(value.toFixed(decimals));
  return rounded.toLocaleString('fr-FR', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : Math.min(decimals, 2),
    maximumFractionDigits: decimals,
  });
}

export function formatCurrencyHT(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `${Math.round(value).toLocaleString('fr-FR')} € HT`;
}

export function parseFrenchNumber(raw: string): number | null {
  if (!raw || !raw.trim()) return null;
  const normalized = raw
    .trim()
    .replace(/\s+/g, '')
    .replace(',', '.')
    .replace(/[^\d.-]/g, '');
  if (!normalized || normalized === '-' || normalized === '.') return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function isNumericAnswerCorrect(
  input: string,
  expectedExact: number,
  options?: { tolerance?: number; acceptFloorCeil?: boolean }
): boolean {
  const val = parseFrenchNumber(input);
  if (val === null) return false;
  const tol = options?.tolerance ?? 0.12;
  if (Math.abs(val - expectedExact) <= tol) return true;
  if (options?.acceptFloorCeil) {
    const rounded = Math.round(expectedExact);
    const ceiled = Math.ceil(expectedExact);
    if (Math.abs(val - rounded) <= 0.05 || Math.abs(val - ceiled) <= 0.05) return true;
  }
  return false;
}

export function calculateStockRatios(params: {
  si: number;
  sf: number;
  soldQty: number;
  unitPriceHT: number;
  periodDays: PeriodDays;
  orderFreqDays: number;
}): StockRatiosResult {
  const { si, sf, soldQty, unitPriceHT, periodDays, orderFreqDays } = params;
  const sm = Math.max(0.5, (si + sf) / 2);
  const smValueHT = sm * unitPriceHT;
  const caHT = soldQty * unitPriceHT;
  const cr = soldQty / sm;
  const crValue = smValueHT > 0 ? caHT / smValueHT : 0;
  const vrExact = cr > 0 ? periodDays / cr : 999;
  const vrRounded = Math.round(vrExact);
  const vrCeil = Math.ceil(vrExact);
  const recommendedOrders = Math.max(1, Math.ceil(cr));

  let risk: RiskStatus = 'equilibre';
  let riskLabel = 'Gestion maîtrisée';
  let riskExplanation =
    'La vitesse de rotation est cohérente avec l’intervalle de jours entre deux commandes : le stock tourne sans tension majeure ni immobilisation excessive.';

  if (cr <= 0 || vrExact >= Math.max(orderFreqDays * 1.65, 45)) {
    risk = 'surstock';
    riskLabel = 'Risque de surstock';
    riskExplanation = `La durée moyenne de stockage (${formatFrNumber(vrExact, 1)} j) est nettement supérieure à l’intervalle de jours entre deux commandes (${orderFreqDays} j) : le produit dort en réserve, ce qui immobilise la trésorerie et augmente le risque de démarque.`;
  } else if (vrExact < orderFreqDays) {
    risk = 'rupture';
    riskLabel = 'Risque de rupture de stock';
    riskExplanation = `La vitesse de rotation (${formatFrNumber(vrExact, 1)} j) est inférieure à l’intervalle de jours entre deux commandes (${orderFreqDays} j) : le stock risque de s’épuiser avant l’arrivée de la livraison.`;
  }

  return {
    sm,
    smValueHT,
    cr,
    crValue,
    vrExact,
    vrRounded,
    vrCeil,
    recommendedOrders,
    risk,
    riskLabel,
    riskExplanation,
  };
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickNonRoundInt(min: number, max: number): number {
  let n = randomInt(min, max);
  if (n % 10 === 0 || n % 5 === 0) {
    const offset = pickRandom([1, 2, 3, 4, 6, 7, 8, 9]);
    n = n + offset <= max ? n + offset : Math.max(min, n - offset);
  }
  return n;
}

const MONTHS_FR = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

export function getClassicExercises(): GeneratedExercise[] {
  const gourdes = PRODUCT_CATALOG.find((p) => p.ref === 'SP-01') ?? PRODUCT_CATALOG[0];
  const cahiers = PRODUCT_CATALOG.find((p) => p.ref === 'PA-01') ?? PRODUCT_CATALOG[12];
  const ballon = PRODUCT_CATALOG.find((p) => p.ref === 'SP-04') ?? PRODUCT_CATALOG[3];

  const ex1: GeneratedExercise = {
    id: 'classic-ex-1',
    isClassic: true,
    classicLabel: 'Exercice 1 (Sujet type) — Maîtriser le Stock Moyen (SM)',
    type: 'sm',
    title: 'Suivi saisonnier des gourdes isothermes',
    product: gourdes,
    storeName: "L'Atelier du Sport",
    periodLabel: 'mois d’avril (30 jours)',
    periodDays: 30,
    si: 180,
    sf: 120,
    soldQty: 260,
    unitPriceHT: 18,
    caHT: 4680,
    smQty: 150,
    smValueHT: 2700,
    crQty: 1.73,
    crValue: 1.73,
    vrExact: 17.3,
    vrCeil: 18,
    orderFreqDays: 15,
    expectedRisk: 'equilibre',
    trendSeries: [
      { label: 'Avril', sm: 150 },
      { label: 'Mai', sm: 95 },
      { label: 'Juin', sm: 45 },
    ],
    trendDirection: 'baisse',
    trendQuestion: 'Que traduit cette baisse progressive du stock moyen à l’approche de l’été ?',
    trendOptions: [
      {
        id: 'a',
        text: 'Les sorties sont soutenues et le stock diminue face à une demande saisonnière croissante à l’approche des beaux jours.',
        correct: true,
      },
      {
        id: 'b',
        text: 'Le produit ne se vend plus du tout et s’accumule en réserve.',
        correct: false,
      },
      {
        id: 'c',
        text: 'Le prix de vente HT a été divisé par trois sur le trimestre.',
        correct: false,
      },
    ],
    riskQuestionLabel: 'Diagnostic de stock moyen',
    solutionSteps: [
      'Formule : SM = (Stock Initial + Stock Final) / 2',
      'Application : SM = (180 + 120) / 2 = 300 / 2 = 150 unités.',
      'Analyse de tendance : La baisse régulière du SM (150 → 95 → 45 unités) traduit des sorties soutenues face à une demande croissante liée aux beaux jours (produit saisonnier). Il faut anticiper les réapprovisionnements pour éviter la rupture en plein été.',
    ],
  };

  const ex2: GeneratedExercise = {
    id: 'classic-ex-2',
    isClassic: true,
    classicLabel: 'Exercice 2 (Sujet type) — Maîtriser le Coefficient de Rotation (CR)',
    type: 'cr',
    title: 'Rotation du rayon papeterie en septembre',
    product: cahiers,
    storeName: 'Plume & Encre',
    periodLabel: 'mois de septembre (30 jours)',
    periodDays: 30,
    si: 180,
    sf: 120,
    soldQty: 600,
    unitPriceHT: 3,
    caHT: 1800,
    smQty: 150,
    smValueHT: 450,
    crQty: 4,
    crValue: 4,
    vrExact: 7.5,
    vrCeil: 8,
    orderFreqDays: 10,
    expectedRisk: 'rupture',
    crMeaningOptions: [
      {
        id: 'a',
        text: 'En moyenne, le stock de cahiers a été entièrement vendu et renouvelé 4 fois sur le mois de septembre.',
        correct: true,
      },
      {
        id: 'b',
        text: 'Il reste 4 cahiers invendus dans le rayon à la fin du mois.',
        correct: false,
      },
      {
        id: 'c',
        text: 'Chaque cahier reste 4 jours exactement chez le fournisseur avant livraison.',
        correct: false,
      },
    ],
    riskQuestionLabel: 'Interprétation du coefficient de rotation',
    solutionSteps: [
      'CR (en quantité) = Quantité vendue / SM en quantité = 600 / 150 = 4.',
      'CR (en valeur) = Chiffre d’affaires HT / SM en valeur HT = 1 800 / 450 = 4.',
      'Signification : Le stock moyen de cahiers a été entièrement vendu et renouvelé 4 fois durant le mois de septembre pour répondre aux ventes de la rentrée.',
    ],
  };

  const ex3: GeneratedExercise = {
    id: 'classic-ex-3',
    isClassic: true,
    classicLabel: 'Exercice 3 (Sujet type) — Maîtriser la Vitesse de Rotation (VR)',
    type: 'vr',
    title: 'Couverture de stock et fréquence fournisseur',
    product: ballon,
    storeName: 'Galerie Active',
    periodLabel: 'mois de 30 jours',
    periodDays: 30,
    si: 50,
    sf: 30,
    soldQty: 100,
    unitPriceHT: 15,
    caHT: 1500,
    smQty: 40,
    smValueHT: 600,
    crQty: 2.5,
    crValue: 2.5,
    vrExact: 12,
    vrCeil: 12,
    orderFreqDays: 20,
    expectedRisk: 'rupture',
    riskQuestionLabel:
      'Le magasin commande auprès du fournisseur tous les 20 jours. Quel risque encourt le point de vente ?',
    justificationOptions: [
      {
        id: 'a',
        text: 'Risque de rupture de stock : la VR (12 jours) est inférieure au délai entre deux commandes (20 jours), le stock s’épuise avant la livraison suivante.',
        correct: true,
      },
      {
        id: 'b',
        text: 'Risque de surstock : les produits restent bloqués plus longtemps que la fréquence de commande.',
        correct: false,
      },
      {
        id: 'c',
        text: 'Aucun risque : 20 jours de délai couvrent largement 12 jours de stock.',
        correct: false,
      },
    ],
    solutionSteps: [
      'Formule : VR = Nombre de jours de la période / Coefficient de rotation (CR).',
      'Application : VR = 30 / 2,5 = 12 jours (en moyenne, un produit reste 12 jours en stock).',
      'Analyse du risque : Le magasin passe commande tous les 20 jours alors que le stock s’écoule en 12 jours. Le délai entre commandes étant supérieur à la durée d’écoulement, il existe un risque élevé de rupture de stock.',
    ],
  };

  return [ex1, ex2, ex3];
}

export function generateRandomExercise(
  type: ExerciseType,
  sectorFilter: SectorId | 'all' = 'all',
  excludeProductId?: string
): GeneratedExercise {
  const sectorPool =
    sectorFilter === 'all'
      ? PRODUCT_CATALOG
      : PRODUCT_CATALOG.filter((p) => p.sector === sectorFilter);
  const basePool = sectorPool.length > 0 ? sectorPool : PRODUCT_CATALOG;
  const filteredPool = excludeProductId
    ? basePool.filter((p) => p.id !== excludeProductId)
    : basePool;
  const product = pickRandom(filteredPool.length > 0 ? filteredPool : basePool);
  const matchingStores = STORE_BRANDS.filter((s) => s.sectors.includes(product.sector));
  const store = pickRandom(matchingStores.length > 0 ? matchingStores : STORE_BRANDS);

  const periodChoices: { days: PeriodDays; label: string }[] = [
    { days: 30, label: '1 mois (30 jours)' },
    { days: 90, label: '1 trimestre (90 jours)' },
    { days: 180, label: '1 semestre (180 jours)' },
    { days: 360, label: '1 année (360 jours)' },
  ];
  const period = pickRandom(periodChoices);

  const isDrop = Math.random() > 0.45;

  // For SM trend series across 3 consecutive periods moving forward in time (P1 -> P2 -> target P3)
  const seriesLabelsByPeriod: Record<PeriodDays, [string, string, string]> = {
    30: ['Mois 1', 'Mois 2', 'Mois 3'],
    90: ['Trimestre 1', 'Trimestre 2', 'Trimestre 3'],
    180: ['Semestre 1', 'Semestre 2', 'Semestre 3'],
    360: ['Année N-2', 'Année N-1', 'Année N'],
  };
  const [l1, l2, l3] = seriesLabelsByPeriod[period.days];

  // Construct varied, realistic, non-round SI & SF values across different magnitudes
  const rangeTier = pickRandom([
    { min: 32, max: 148 },
    { min: 95, max: 395 },
    { min: 240, max: 895 },
  ]);
  let si = pickNonRoundInt(rangeTier.min, rangeTier.max);
  let sf = pickNonRoundInt(rangeTier.min, rangeTier.max);
  if (sf === si) {
    sf = sf + 7 <= rangeTier.max ? sf + 7 : Math.max(rangeTier.min, sf - 7);
  }

  let trendSeries: { label: string; si: number; sf: number; sm: number }[];
  if (type === 'sm') {
    if (isDrop) {
      const si1 = pickNonRoundInt(240, 890);
      const sf1 = pickNonRoundInt(Math.round(si1 * 0.55), Math.round(si1 * 0.85));
      const sm1 = (si1 + sf1) / 2;
      const si2 = sf1;
      const sf2 = pickNonRoundInt(Math.round(si2 * 0.5), Math.round(si2 * 0.82));
      const sm2 = (si2 + sf2) / 2;
      const si3 = sf2;
      const sf3 = pickNonRoundInt(
        Math.max(12, Math.round(si3 * 0.42)),
        Math.max(18, Math.round(si3 * 0.78))
      );
      const sm3 = (si3 + sf3) / 2;
      si = si3;
      sf = sf3;
      trendSeries = [
        { label: l1, si: si1, sf: sf1, sm: sm1 },
        { label: l2, si: si2, sf: sf2, sm: sm2 },
        { label: l3, si: si3, sf: sf3, sm: sm3 },
      ];
    } else {
      const si1 = pickNonRoundInt(32, 240);
      const sf1 = pickNonRoundInt(Math.round(si1 * 1.15), Math.round(si1 * 1.48));
      const sm1 = (si1 + sf1) / 2;
      const si2 = sf1;
      const sf2 = pickNonRoundInt(Math.round(si2 * 1.15), Math.round(si2 * 1.45));
      const sm2 = (si2 + sf2) / 2;
      const si3 = sf2;
      const sf3 = pickNonRoundInt(Math.round(si3 * 1.15), Math.round(si3 * 1.45));
      const sm3 = (si3 + sf3) / 2;
      si = si3;
      sf = sf3;
      trendSeries = [
        { label: l1, si: si1, sf: sf1, sm: sm1 },
        { label: l2, si: si2, sf: sf2, sm: sm2 },
        { label: l3, si: si3, sf: sf3, sm: sm3 },
      ];
    }
  } else {
    const tempSm = (si + sf) / 2;
    trendSeries = [
      { label: l1, si, sf, sm: tempSm },
      { label: l2, si: sf, sf: sf, sm: sf },
      { label: l3, si: sf, sf: sf, sm: sf },
    ];
  }

  const smQty = (si + sf) / 2;

  // Pick desired scenario: rupture, surstock, or equilibre
  const targetScenario = pickRandom<RiskStatus>(['rupture', 'surstock', 'equilibre']);
  let orderFreqDays = product.typicalOrderFreqDays;
  if (period.days === 90) orderFreqDays = Math.min(30, orderFreqDays * 2);
  if (period.days === 180) orderFreqDays = Math.min(45, Math.round(orderFreqDays * 2.5));
  if (period.days === 360) orderFreqDays = Math.min(60, Math.max(30, orderFreqDays * 3));

  // Choose realistic CR multipliers adapted to period duration
  const multipliersByPeriod: Record<PeriodDays, number[]> = {
    30: [0.6, 0.85, 1.25, 1.6, 2.2, 2.5, 3.2, 3.8, 4.5, 5.5],
    90: [1.2, 1.6, 2.2, 2.75, 3.4, 4.2, 5.5, 6.5, 8.2, 9.5],
    180: [1.6, 2.4, 3.2, 4.2, 5.4, 6.5, 8.2, 9.5, 11.2, 13.5, 15.5],
    360: [2.4, 3.4, 4.5, 5.8, 7.2, 8.6, 10.5, 12.5, 15.2, 18.5, 21.5, 24.5],
  };

  let crMultiplierChoices = multipliersByPeriod[period.days];
  if (targetScenario === 'rupture') {
    crMultiplierChoices = crMultiplierChoices.filter((c) => period.days / c < orderFreqDays * 0.85);
  } else if (targetScenario === 'surstock') {
    crMultiplierChoices = crMultiplierChoices.filter((c) => period.days / c > orderFreqDays * 1.75);
  } else {
    crMultiplierChoices = crMultiplierChoices.filter(
      (c) => period.days / c >= orderFreqDays * 1.05 && period.days / c <= orderFreqDays * 1.55
    );
  }
  const chosenCr =
    crMultiplierChoices.length > 0
      ? pickRandom(crMultiplierChoices)
      : pickRandom(multipliersByPeriod[period.days]);

  const soldQty = Math.max(12, Math.round(smQty * chosenCr));
  const caHT = soldQty * product.unitPriceHT;
  const ratios = calculateStockRatios({
    si,
    sf,
    soldQty,
    unitPriceHT: product.unitPriceHT,
    periodDays: period.days,
    orderFreqDays,
  });

  const trendOptions = shuffleArray(
    isDrop
      ? [
          {
            id: 'a',
            text: 'Une baisse continue du stock moyen montre que les sorties dépassent les entrées, ce qui peut venir soit d’une accélération des ventes, soit de réapprovisionnements insuffisants par rapport au rythme d’écoulement.',
            correct: true,
          },
          {
            id: 'b',
            text: 'Le produit s’accumule en réserve faute d’acheteurs, ce qui crée un risque croissant de surstock.',
            correct: false,
          },
          {
            id: 'c',
            text: 'La baisse du stock moyen entraîne automatiquement une baisse de la rentabilité commerciale du point de vente.',
            correct: false,
          },
        ]
      : [
          {
            id: 'a',
            text: 'Une hausse continue du stock moyen traduit un gonflement du stock par rapport à l’écoulement, qui peut venir soit d’un ralentissement des ventes, soit de commandes trop élevées par rapport au rythme de vente.',
            correct: true,
          },
          {
            id: 'b',
            text: 'Le point de vente est en situation de rupture de stock imminente car les sorties dépassent les réapprovisionnements.',
            correct: false,
          },
          {
            id: 'c',
            text: 'La hausse du stock moyen entraîne automatiquement une hausse de la rentabilité et du chiffre d’affaires du rayon.',
            correct: false,
          },
        ]
  );

  const crMeaningOptions = shuffleArray([
    {
      id: 'a',
      text: `Le stock moyen de ${product.unitPlural} a été entièrement vendu et renouvelé [votre résultat] fois sur la période.`,
      correct: true,
    },
    {
      id: 'b',
      text: `Un client achète en moyenne [votre résultat] ${product.unitPlural} lors de chaque passage en caisse.`,
      correct: false,
    },
    {
      id: 'c',
      text: `Le magasin doit attendre [votre résultat] mois avant de pouvoir vendre sa première unité.`,
      correct: false,
    },
  ]);

  const justificationOptions = shuffleArray([
    {
      id: 'rupture',
      text: `Risque de rupture de stock : la VR ([votre résultat] j) est inférieure à l’intervalle de jours entre deux commandes (${orderFreqDays} j), le rayon risque d’être vide avant la livraison.`,
      correct: ratios.risk === 'rupture',
    },
    {
      id: 'surstock',
      text: `Risque de surstock : la VR ([votre résultat] j) dépasse largement l’intervalle de jours entre deux commandes (${orderFreqDays} j), entraînant coût de stockage et immobilisation.`,
      correct: ratios.risk === 'surstock',
    },
    {
      id: 'equilibre',
      text: `Gestion maîtrisée : la VR ([votre résultat] j) est cohérente avec l’intervalle de jours entre deux commandes (${orderFreqDays} j), assurant une couverture saine sans excès.`,
      correct: ratios.risk === 'equilibre',
    },
  ]);

  const solutionSteps: string[] = [];
  if (type === 'sm') {
    solutionSteps.push(
      `Stock Moyen (SM) ${period.days === 360 ? 'de l’Année N' : `du ${l3}`} = (${si} + ${sf}) / 2 = ${formatFrNumber(ratios.sm, 1)} ${product.unitPlural}.`
    );
    solutionSteps.push(
      `Comparaison avec les périodes précédentes : ${l1} = (${trendSeries[0].si} + ${trendSeries[0].sf}) / 2 = ${formatFrNumber(trendSeries[0].sm, 1)} ${product.unitPlural} ; ${l2} = (${trendSeries[1].si} + ${trendSeries[1].sf}) / 2 = ${formatFrNumber(trendSeries[1].sm, 1)} ${product.unitPlural}.`
    );
  } else if (type === 'synthese') {
    solutionSteps.push(
      `Stock Moyen (SM) = (${si} + ${sf}) / 2 = ${formatFrNumber(ratios.sm, 1)} ${product.unitPlural} (soit ${formatCurrencyHT(ratios.smValueHT)}).`
    );
  }
  if (type === 'cr' || type === 'synthese') {
    solutionSteps.push(
      `CR (quantité) = ${soldQty} / ${formatFrNumber(ratios.sm, 1)} = ${formatFrNumber(ratios.cr, 2)} renouvellements.`
    );
    solutionSteps.push(
      `CR (valeur) = ${formatCurrencyHT(caHT)} / ${formatCurrencyHT(ratios.smValueHT)} = ${formatFrNumber(ratios.crValue, 2)}.`
    );
  }
  if (type === 'vr' || type === 'synthese') {
    solutionSteps.push(
      `VR (jours) = ${period.days} / ${formatFrNumber(ratios.cr, 2)} = ${formatFrNumber(ratios.vrExact, 2)} jours (soit ${ratios.vrCeil} jours arrondi à l'entier supérieur).`
    );
    solutionSteps.push(
      `Diagnostic face à la commande tous les ${orderFreqDays} jours : ${ratios.riskLabel}. ${ratios.riskExplanation}`
    );
  }
  if (type === 'sm') {
    solutionSteps.push(
      isDrop
        ? 'Analyse et action commerciale : Cette baisse continue montre que les sorties dépassent les entrées. Avant d’ajuster, il faut d’abord vérifier les ventes réelles et les commandes en cours ; si le rythme d’écoulement se confirme, il convient d’anticiper les prochains réapprovisionnements pour éviter une rupture de stock.'
        : 'Analyse et action commerciale : Cette hausse continue traduit un gonflement du stock par rapport à l’écoulement. Avant de conclure à un simple ralentissement de la demande, il faut d’abord vérifier les ventes réelles et les commandes en cours. Si le gonflement se confirme, il convient de freiner les prochains réapprovisionnements et de dynamiser l’écoulement (mise en avant produit, promotion).'
    );
  }

  const titleByType: Record<ExerciseType, string> = {
    sm: `Calcul et suivi du Stock Moyen — ${product.name}`,
    cr: `Coefficient de Rotation — ${product.name}`,
    vr: `Vitesse de Rotation & Risque — ${product.name}`,
    synthese: `Analyse complète (SM, CR, VR) — ${product.name}`,
  };

  return {
    id: `rand-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    isClassic: false,
    type,
    title: titleByType[type],
    product,
    storeName: store.name,
    periodLabel: period.label,
    periodDays: period.days,
    si,
    sf,
    soldQty,
    unitPriceHT: product.unitPriceHT,
    caHT,
    smQty: ratios.sm,
    smValueHT: ratios.smValueHT,
    crQty: Number(ratios.cr.toFixed(2)),
    crValue: Number(ratios.crValue.toFixed(2)),
    vrExact: Number(ratios.vrExact.toFixed(2)),
    vrCeil: ratios.vrCeil,
    orderFreqDays,
    expectedRisk: ratios.risk,
    trendSeries,
    trendDirection: isDrop ? 'baisse' : 'hausse',
    trendQuestion: `Sur les trois ${
      period.days === 30
        ? 'mois observés'
        : period.days === 90
        ? 'trimestres observés'
        : period.days === 180
        ? 'semestres observés'
        : 'années observées'
    } (${l1}, ${l2} et ${l3}), le Stock Moyen évolue ainsi : ${formatFrNumber(trendSeries[0].sm, 1)} (${l1}), ${formatFrNumber(trendSeries[1].sm, 1)} (${l2}), puis votre résultat calculé pour ${
      period.days === 360 ? 'l’Année N' : `le ${l3}`
    }. Comment interpréter cette tendance ?`,
    trendOptions,
    crMeaningOptions,
    riskQuestionLabel: `Une commande est passée au fournisseur tous les ${orderFreqDays} jours. Quel est le diagnostic pour cette référence ?`,
    justificationOptions,
    solutionSteps,
  };
}

export function getClassicCaseStudies(): GuidedCaseStudy[] {
  const sac = PRODUCT_CATALOG.find((p) => p.ref === 'SP-02')!;
  const tente = PRODUCT_CATALOG.find((p) => p.ref === 'SP-03')!;
  const coffret = PRODUCT_CATALOG.find((p) => p.ref === 'MA-01')!;

  const atelierDuSport: GuidedCaseStudy = {
    id: 'classic-atelier-sport',
    isClassic: true,
    mode: 'physique_comparatif',
    title: "Étude de cas n°1 — « L'Atelier du Sport »",
    storeName: "L'Atelier du Sport",
    optionLabel: 'Option A — Animation et gestion de l’espace commercial',
    roleTitle: 'Vendeur-conseil',
    contextText:
      "Vous êtes vendeur-conseil au sein du magasin « L'Atelier du Sport », spécialisé dans les équipements de plein air. Votre responsable de rayon vous demande d'analyser la gestion de deux références phares sur le mois de mars (30 jours) afin d'anticiper les réapprovisionnements du mois d'avril.",
    periodLabel: 'mois de mars',
    periodDays: 30,
    objectiveText:
      'Calculez le Stock Moyen (SM), le Coefficient de Rotation (CR) et la Vitesse de Rotation (VR) pour chaque référence, confrontez la VR à la fréquence* de commande auprès du fournisseur, et proposez deux actions commerciales ou d’approvisionnement adaptées.',
    references: [
      {
        code: 'A',
        product: sac,
        si: 90,
        sf: 70,
        soldQty: 320,
        orderFreqDays: 10,
        sm: 80,
        cr: 4.0,
        vrExact: 7.5,
        vrRounded: 8,
        risk: 'rupture',
        recommendedActions: [
          'Raccourcir la fréquence de commande (ex. passage à une commande hebdomadaire)',
          'Augmenter les quantités commandées ou constituer un stock de sécurité',
        ],
      },
      {
        code: 'B',
        product: tente,
        si: 40,
        sf: 60,
        soldQty: 25,
        orderFreqDays: 30,
        sm: 50,
        cr: 0.5,
        vrExact: 60,
        vrRounded: 60,
        risk: 'surstock',
        recommendedActions: [
          'Suspendre ou réduire temporairement les commandes auprès du fournisseur',
          'Mettre en avant le produit (TG, îlot saisonnier, animation commerciale ou offre ciblée)',
        ],
      },
    ],
    actionPool: [
      {
        id: 'act-1',
        targetRef: 'A',
        text: 'Réf. A : Raccourcir la fréquence de commande (ex. hebdomadaire) et renforcer le stock de sécurité.',
        isRecommended: true,
      },
      {
        id: 'act-2',
        targetRef: 'B',
        text: 'Réf. B : Réduire/suspendre temporairement les commandes et lancer une mise en avant en rayon (animation / TG).',
        isRecommended: true,
      },
      {
        id: 'act-3',
        targetRef: 'A',
        text: 'Réf. A : Mettre le produit en promotion à -40 % pour écouler un prétendu surstock.',
        isRecommended: false,
      },
      {
        id: 'act-4',
        targetRef: 'B',
        text: 'Réf. B : Doubler immédiatement la commande fournisseur pour passer à un réapprovisionnement tous les 7 jours.',
        isRecommended: false,
      },
    ],
    modelNote: [
      'À l’attention de M. ou Mme le/la Responsable de rayon,',
      'Objet : Analyse de la rotation des stocks et prévisions de réapprovisionnement pour le mois d’avril.',
      'Faits et constats : Sur le mois de mars (30 jours), la Réf. A (Sac à dos 20L) affiche un Stock Moyen de 80 unités, un Coefficient de Rotation de 4,00 et une Vitesse de Rotation de 7,5 jours (soit 8 jours) pour une commande passée tous les 10 jours. À l’inverse, la Réf. B (Tente 2 places) présente un Stock Moyen de 50 unités, un Coefficient de Rotation de 0,50 et une Vitesse de Rotation de 60 jours, avec un Stock Final (60) supérieur au Stock Initial (40).',
      'Analyse et propositions d’action : La Réf. A s’écoule plus rapidement que le rythme de réapprovisionnement, ce qui expose le rayon à un risque de rupture de stock ; il faut raccourcir la fréquence de commande (ex. hebdomadaire) et renforcer le stock de sécurité. La Réf. B est en situation de surstock immobilisant la trésorerie ; je propose de réduire ou suspendre temporairement les commandes et de mettre le produit en avant en rayon (animation ou tête de gondole).',
      'Je reste disponible pour de plus amples informations.',
      'Prénom Nom — Vendeur-conseil',
    ].join('\n'),
    teacherExplanation: [
      'Réf. A (Sac à dos 20L) : SM = (90 + 70)/2 = 80 unités | CR = 320 / 80 = 4,00 | VR = 30 / 4 = 7,5 jours (soit 8 jours). Avec une commande tous les 10 jours, le stock s’écoule plus vite que le rythme de livraison : risque de rupture.',
      'Réf. B (Tente 2 places) : SM = (40 + 60)/2 = 50 unités | CR = 25 / 50 = 0,50 | VR = 30 / 0,50 = 60 jours. Le SF (60) dépasse le SI (40) pour seulement 25 ventes : risque de surstock et d’immobilisation.',
    ],
  };

  const maisonDouceur: GuidedCaseStudy = {
    id: 'classic-maison-douceur',
    isClassic: true,
    mode: 'omnicanal_delai',
    title: 'Étude de cas n°2 — « Maison Douceur »',
    storeName: 'Maison Douceur',
    optionLabel: 'Option B — Commerce omnicanal & relation client',
    roleTitle: 'Chargé(e) d’analyse e-commerce & stocks',
    contextText:
      "Maison Douceur est une enseigne de bougies parfumées artisanales et objets de décoration vendant en boutique et sur son site e-commerce. À l'approche des fêtes de fin d'année, le service commercial souhaite vérifier l'adéquation de son stock sur un coffret découverte en édition limitée (« Coffret Hiver ») sur une période de 30 jours.",
    periodLabel: 'période pré-fêtes',
    periodDays: 30,
    objectiveText:
      'Calculez le Stock Moyen (SM), le Coefficient de Rotation (CR) et la Vitesse de Rotation (VR) pour cette référence, confrontez la VR au délai* de réapprovisionnement auprès du fournisseur, et proposez deux actions commerciales ou d’approvisionnement adaptées.',
    references: [
      {
        code: 'A',
        product: coffret,
        si: 120,
        sf: 80,
        soldQty: 350,
        orderFreqDays: 12,
        sm: 100,
        cr: 3.5,
        vrExact: 8.57,
        vrRounded: 9,
        risk: 'rupture',
        recommendedActions: [
          'Anticiper la commande dès maintenant compte tenu du délai fournisseur de 12 jours',
          'Constituer un stock de sécurité e-commerce pour absorber les pics de fin d’année',
        ],
      },
    ],
    actionPool: [
      {
        id: 'md-1',
        targetRef: 'unique',
        text: 'Déclencher une commande anticipée immédiate pour couvrir le délai de livraison de 12 jours.',
        isRecommended: true,
      },
      {
        id: 'md-2',
        targetRef: 'unique',
        text: 'Dimensionner un stock de sécurité dédié aux commandes en ligne et piloter la mise en avant web selon la disponibilité.',
        isRecommended: true,
      },
      {
        id: 'md-3',
        targetRef: 'unique',
        text: 'Attendre que le stock tombe à zéro avant de contacter le fournisseur.',
        isRecommended: false,
      },
      {
        id: 'md-4',
        targetRef: 'unique',
        text: 'Lancer une campagne e-mailing massive sans réapprovisionner le stock.',
        isRecommended: false,
      },
    ],
    modelNote: [
      'À l’attention de M. ou Mme le/la Responsable des ventes,',
      'Objet : Diagnostic du stock « Coffret Hiver » et anticipation des réapprovisionnements.',
      'Faits et constats : Sur la période analysée (30 jours), le Stock Moyen s’établit à 100 coffrets pour 350 unités vendues, soit un Coefficient de Rotation de 3,50 et une Vitesse de Rotation d’environ 9 jours (8,57 jours).',
      'Analyse et propositions d’action : Ce rythme d’écoulement étant inférieur au délai de réapprovisionnement fournisseur de 12 jours, le risque de rupture de stock en ligne est critique. Je propose de déclencher immédiatement une commande anticipée et de constituer un stock de sécurité adapté aux pics des fêtes.',
      'Je reste disponible pour de plus amples informations.',
      'Prénom Nom — Chargé(e) d’analyse e-commerce',
    ].join('\n'),
    teacherExplanation: [
      'Stock Moyen (SM) = (120 + 80) / 2 = 100 coffrets.',
      'Coefficient de rotation (CR) = 350 / 100 = 3,50.',
      'Vitesse de rotation (VR) = 30 / 3,50 ≈ 8,57 jours (soit 9 jours arrondi à l’entier supérieur).',
      'Diagnostic : VR (9 jours) < délai de réapprovisionnement (12 jours) → Risque élevé de rupture de stock avant réception de la livraison.',
    ],
  };

  return [atelierDuSport, maisonDouceur];
}

export function generateRandomCaseStudy(
  mode: 'physique_comparatif' | 'omnicanal_delai' = 'physique_comparatif',
  options?: { caseNumber?: number; excludeStoreName?: string }
): GuidedCaseStudy {
  const caseNumber = options?.caseNumber ?? 2;
  const candidateStores = STORE_BRANDS.filter((s) =>
    mode === 'physique_comparatif' ? s.channel === 'physique' : s.channel === 'omnicanal'
  );
  const filteredStores = options?.excludeStoreName
    ? candidateStores.filter((s) => s.name !== options.excludeStoreName)
    : candidateStores;
  const store = pickRandom(filteredStores.length > 0 ? filteredStores : candidateStores);

  const sectorProducts = PRODUCT_CATALOG.filter((p) => store.sectors.includes(p.sector));
  const pool = sectorProducts.length >= 2 ? sectorProducts : PRODUCT_CATALOG;

  const prodA = pickRandom(pool);
  const remainingPool = pool.filter((p) => p.id !== prodA.id);
  const prodB = pickRandom(remainingPool.length > 0 ? remainingPool : PRODUCT_CATALOG);

  const periodChoices: { days: PeriodDays; label: string; nextPeriod: string }[] = [
    { days: 30, label: 'mois de janvier', nextPeriod: 'du mois de février' },
    { days: 30, label: 'mois de février', nextPeriod: 'du mois de mars' },
    { days: 30, label: 'mois d’avril', nextPeriod: 'du mois de mai' },
    { days: 30, label: 'mois de mai', nextPeriod: 'du mois de juin' },
    { days: 30, label: 'mois de septembre', nextPeriod: 'du mois d’octobre' },
    { days: 30, label: 'mois d’octobre', nextPeriod: 'du mois de novembre' },
    { days: 30, label: 'mois de novembre', nextPeriod: 'du mois de décembre' },
    { days: 90, label: '1er trimestre', nextPeriod: 'du 2e trimestre' },
    { days: 90, label: '2e trimestre', nextPeriod: 'du 3e trimestre' },
    { days: 90, label: '3e trimestre', nextPeriod: 'du 4e trimestre' },
  ];
  const period = pickRandom(periodChoices);
  const periodDays: PeriodDays = period.days;

  // Build non-round realistic SI, SF, soldQty values (e.g. 76, 158, 349)
  const buildRuptureRef = (code: 'A' | 'B', product: ProductItem): CaseReferenceProduct => {
    const si = pickNonRoundInt(64, 238);
    const sf = pickNonRoundInt(26, Math.max(38, Math.round(si * 0.78)));
    const sm = (si + sf) / 2;
    const freq =
      periodDays === 90
        ? pickNonRoundInt(24, 38)
        : pickRandom([9, 11, 12, 14, 15, 17, 18, 21]);
    const targetVr = Math.max(4, freq * (0.48 + Math.random() * 0.27));
    const targetCr = periodDays / targetVr;
    const soldQty = pickNonRoundInt(
      Math.max(24, Math.round(sm * targetCr * 0.92)),
      Math.max(36, Math.round(sm * targetCr * 1.08))
    );
    const ratios = calculateStockRatios({
      si,
      sf,
      soldQty,
      unitPriceHT: product.unitPriceHT,
      periodDays,
      orderFreqDays: freq,
    });
    return {
      code,
      product,
      si,
      sf,
      soldQty,
      orderFreqDays: freq,
      sm: ratios.sm,
      cr: Number(ratios.cr.toFixed(2)),
      vrExact: Number(ratios.vrExact.toFixed(2)),
      vrRounded: ratios.vrCeil,
      risk: ratios.risk,
      recommendedActions: [
        `Raccourcir la fréquence de commande (rythme inférieur à ${ratios.vrCeil} jours) et renforcer le stock de sécurité`,
      ],
    };
  };

  const buildSurstockRef = (code: 'A' | 'B', product: ProductItem): CaseReferenceProduct => {
    const si = pickNonRoundInt(34, 158);
    const sf = pickNonRoundInt(si + 14, Math.min(268, si + 84));
    const sm = (si + sf) / 2;
    const freq = periodDays === 90 ? pickNonRoundInt(28, 42) : pickRandom([15, 20, 24, 28, 30]);
    const minVr = Math.max(freq * 1.8, periodDays === 90 ? 112 : 52);
    const maxVr = Math.max(minVr + 18, periodDays === 90 ? 185 : 95);
    const targetVr = minVr + Math.random() * (maxVr - minVr);
    const targetCr = periodDays / targetVr;
    const rawSold = Math.max(11, Math.round(sm * targetCr));
    const soldQty = pickNonRoundInt(Math.max(11, rawSold - 6), rawSold + 6);
    const ratios = calculateStockRatios({
      si,
      sf,
      soldQty,
      unitPriceHT: product.unitPriceHT,
      periodDays,
      orderFreqDays: freq,
    });
    return {
      code,
      product,
      si,
      sf,
      soldQty,
      orderFreqDays: freq,
      sm: ratios.sm,
      cr: Number(ratios.cr.toFixed(2)),
      vrExact: Number(ratios.vrExact.toFixed(2)),
      vrRounded: ratios.vrCeil,
      risk: ratios.risk,
      recommendedActions: [
        'Suspendre ou réduire temporairement les commandes et mettre le produit en avant en rayon (animation / TG)',
      ],
    };
  };

  if (mode === 'omnicanal_delai') {
    const refA = buildRuptureRef('A', prodA);
    const actionPool = shuffleArray([
      {
        id: 'r-1',
        targetRef: 'unique' as const,
        text: `Déclencher une commande anticipée immédiate sans attendre le seuil critique (délai de ${refA.orderFreqDays} j > VR d’environ ${refA.vrRounded} j).`,
        isRecommended: true,
      },
      {
        id: 'r-2',
        targetRef: 'unique' as const,
        text: 'Définir un stock de sécurité spécifique pour absorber les pics de commandes web et click & collect.',
        isRecommended: true,
      },
      {
        id: 'r-3',
        targetRef: 'unique' as const,
        text: 'Réduire les quantités commandées de 50 % et supprimer la fiche produit du site.',
        isRecommended: false,
      },
      {
        id: 'r-4',
        targetRef: 'unique' as const,
        text: 'Commander uniquement une fois par trimestre pour limiter le nombre de bons de commande.',
        isRecommended: false,
      },
    ]);

    return {
      id: `case-omni-${Date.now()}`,
      isClassic: false,
      mode: 'omnicanal_delai',
      title: `Étude de cas n°${caseNumber} — « ${store.name} »`,
      storeName: store.name,
      optionLabel: store.optionLabel,
      roleTitle: 'Vendeur-conseil omnicanal',
      contextText: `Vous êtes vendeur-conseil au sein de l’enseigne « ${store.name} » (${store.contextDescription}). Votre responsable de rayon vous demande d’analyser la gestion en ligne de la référence « ${prodA.name} » sur le ${period.label} (${periodDays} jours) afin d’anticiper les réapprovisionnements ${period.nextPeriod}.`,
      periodLabel: period.label,
      periodDays,
      objectiveText:
        'Calculez le Stock Moyen (SM), le Coefficient de Rotation (CR) et la Vitesse de Rotation (VR) pour cette référence, confrontez la VR à la fréquence* de commande auprès du fournisseur, et proposez deux actions commerciales ou d’approvisionnement adaptées.',
      references: [refA],
      actionPool,
      modelNote: [
        'À l’attention de M. ou Mme le/la Responsable des ventes,',
        `Objet : Diagnostic de stock de la référence « ${prodA.name} » et prévisions ${period.nextPeriod}.`,
        `Faits et constats : Sur le ${period.label} (${periodDays} jours), « ${prodA.name} » affiche un Stock Moyen de ${formatFrNumber(refA.sm, 1)} ${prodA.unitPlural} (SI = ${refA.si}, SF = ${refA.sf}) pour ${refA.soldQty} unités vendues, soit un Coefficient de Rotation de ${formatFrNumber(refA.cr, 2)} et une Vitesse de Rotation de ${formatFrNumber(refA.vrExact, 2)} jours (soit ${refA.vrRounded} jours) pour un délai fournisseur de ${refA.orderFreqDays} jours.`,
        `Analyse et propositions d’action : La vitesse de rotation (${refA.vrRounded} j) étant inférieure au délai de réapprovisionnement (${refA.orderFreqDays} j), l’enseigne s’expose à un risque élevé de rupture de stock en ligne. Je propose de déclencher une commande anticipée dès maintenant et de constituer un stock de sécurité dédié aux ventes e-commerce.`,
        'Je reste disponible pour de plus amples informations.',
        'Prénom Nom — Vendeur-conseil',
      ].join('\n'),
      teacherExplanation: [
        `SM = (${refA.si} + ${refA.sf}) / 2 = ${formatFrNumber(refA.sm, 1)} ${prodA.unitPlural}.`,
        `CR = ${refA.soldQty} / ${formatFrNumber(refA.sm, 1)} = ${formatFrNumber(refA.cr, 2)}.`,
        `VR = ${periodDays} / ${formatFrNumber(refA.cr, 2)} = ${formatFrNumber(refA.vrExact, 2)} jours (soit ${refA.vrRounded} jours).`,
        `Diagnostic : VR (${refA.vrRounded} j) < délai fournisseur (${refA.orderFreqDays} j) → Risque de rupture de stock.`,
      ],
    };
  }

  // Randomly assign whether A is rupture and B is surstock or vice versa
  const swapOrder = Math.random() > 0.5;
  const refA = swapOrder ? buildSurstockRef('A', prodA) : buildRuptureRef('A', prodA);
  const refB = swapOrder ? buildRuptureRef('B', prodB) : buildSurstockRef('B', prodB);

  const ruptureRef = refA.risk === 'rupture' ? refA : refB;
  const surstockRef = refA.risk === 'surstock' ? refA : refB;

  const actionPool = shuffleArray([
    {
      id: 'cp-1',
      targetRef: ruptureRef.code,
      text: `Réf. ${ruptureRef.code} : Raccourcir la fréquence de commande (rythme < ${ruptureRef.vrRounded} jours) et renforcer le stock de sécurité.`,
      isRecommended: true,
    },
    {
      id: 'cp-2',
      targetRef: surstockRef.code,
      text: `Réf. ${surstockRef.code} : Réduire/suspendre temporairement les commandes et lancer une mise en avant en rayon (animation / TG).`,
      isRecommended: true,
    },
    {
      id: 'cp-3',
      targetRef: ruptureRef.code,
      text: `Réf. ${ruptureRef.code} : Mettre le produit en promotion à -40 % pour écouler un prétendu surstock.`,
      isRecommended: false,
    },
    {
      id: 'cp-4',
      targetRef: surstockRef.code,
      text: `Réf. ${surstockRef.code} : Doubler immédiatement la commande fournisseur pour passer à un réapprovisionnement hebdomadaire.`,
      isRecommended: false,
    },
  ]);

  return {
    id: `case-phys-${Date.now()}`,
    isClassic: false,
    mode: 'physique_comparatif',
    title: `Étude de cas n°${caseNumber} — « ${store.name} »`,
    storeName: store.name,
    optionLabel: store.optionLabel,
    roleTitle: 'Vendeur-conseil',
    contextText: `Vous êtes vendeur-conseil au sein du magasin « ${store.name} » (${store.contextDescription}). Votre responsable de rayon vous demande d’analyser la gestion de deux références phares sur le ${period.label} (${periodDays} jours) afin d’anticiper les réapprovisionnements ${period.nextPeriod}.`,
    periodLabel: period.label,
    periodDays,
    objectiveText:
      'Calculez le Stock Moyen (SM), le Coefficient de Rotation (CR) et la Vitesse de Rotation (VR) pour chaque référence, confrontez la VR à la fréquence* de commande auprès du fournisseur, et proposez deux actions commerciales ou d’approvisionnement adaptées.',
    references: [refA, refB],
    actionPool,
    modelNote: [
      'À l’attention de M. ou Mme le/la Responsable de rayon,',
      `Objet : Analyse de la rotation des stocks et prévisions de réapprovisionnement ${period.nextPeriod}.`,
      `Faits et constats : Sur le ${period.label} (${periodDays} jours), la Réf. ${ruptureRef.code} (${ruptureRef.product.name}) affiche un Stock Moyen de ${formatFrNumber(ruptureRef.sm, 1)} unités, un Coefficient de Rotation de ${formatFrNumber(ruptureRef.cr, 2)} et une Vitesse de Rotation de ${formatFrNumber(ruptureRef.vrExact, 2)} jours (soit ${ruptureRef.vrRounded} j) pour une commande passée tous les ${ruptureRef.orderFreqDays} jours. À l’inverse, la Réf. ${surstockRef.code} (${surstockRef.product.name}) présente un Stock Moyen de ${formatFrNumber(surstockRef.sm, 1)} unités, un Coefficient de Rotation de ${formatFrNumber(surstockRef.cr, 2)} et une Vitesse de Rotation de ${formatFrNumber(surstockRef.vrExact, 2)} jours (soit ${surstockRef.vrRounded} j) avec un Stock Final (${surstockRef.sf}) supérieur au Stock Initial (${surstockRef.si}).`,
      `Analyse et propositions d’action : La Réf. ${ruptureRef.code} s’écoule plus rapidement que le rythme de réapprovisionnement, exposant le rayon à un risque de rupture de stock ; il faut raccourcir la fréquence de commande et renforcer le stock de sécurité. La Réf. ${surstockRef.code} est en situation de surstock immobilisant la trésorerie ; je propose de réduire ou suspendre temporairement les commandes et de mettre le produit en avant en rayon (animation ou tête de gondole).`,
      'Je reste disponible pour de plus amples informations.',
      'Prénom Nom — Vendeur-conseil',
    ].join('\n'),
    teacherExplanation: [
      `Réf. A (${refA.product.name}) : SM = (${refA.si} + ${refA.sf})/2 = ${formatFrNumber(refA.sm, 1)} unités | CR = ${refA.soldQty} / ${formatFrNumber(refA.sm, 1)} = ${formatFrNumber(refA.cr, 2)} | VR = ${periodDays} / ${formatFrNumber(refA.cr, 2)} = ${formatFrNumber(refA.vrExact, 2)} jours (soit ${refA.vrRounded} j) pour une commande tous les ${refA.orderFreqDays} j → ${refA.risk === 'rupture' ? 'risque de rupture' : 'risque de surstock'}.`,
      `Réf. B (${refB.product.name}) : SM = (${refB.si} + ${refB.sf})/2 = ${formatFrNumber(refB.sm, 1)} unités | CR = ${refB.soldQty} / ${formatFrNumber(refB.sm, 1)} = ${formatFrNumber(refB.cr, 2)} | VR = ${periodDays} / ${formatFrNumber(refB.cr, 2)} = ${formatFrNumber(refB.vrExact, 2)} jours (soit ${refB.vrRounded} j) pour une commande tous les ${refB.orderFreqDays} j → ${refB.risk === 'rupture' ? 'risque de rupture' : 'risque de surstock'}.`,
    ],
  };
}

export function generateEvaluationCases(): EvaluationCase[] {
  const usedProductIds: string[] = [];
  const pickDistinctProduct = (sectorPool?: SectorId[]) => {
    const base = sectorPool
      ? PRODUCT_CATALOG.filter((p) => sectorPool.includes(p.sector))
      : PRODUCT_CATALOG;
    const pool = (base.length > 0 ? base : PRODUCT_CATALOG).filter(
      (p) => !usedProductIds.includes(p.id)
    );
    const chosen = pickRandom(pool.length > 0 ? pool : PRODUCT_CATALOG);
    usedProductIds.push(chosen.id);
    return chosen;
  };

  // =========================================================================
  // CAS 1 : Notions et connaissances théoriques sur les ratios de gestion
  // =========================================================================
  const store1 = pickRandom(STORE_BRANDS);
  const prod1 = pickDistinctProduct(store1.sectors);
  const sampleSi1 = pickNonRoundInt(44, 118);
  const sampleSf1 = pickNonRoundInt(32, 114);
  const sampleSm1 = (sampleSi1 + sampleSf1) / 2;
  const wrongSm1 = sampleSi1 + sampleSf1;
  const wrongSmDiff1 = Math.max(12, Math.abs(sampleSi1 - sampleSf1));

  const sampleCr1 = pickRandom([2.5, 3.2, 4.5, 5.4]);
  const sampleVrPeriod1 = pickRandom([30, 90]);
  const sampleVr1 = pickNonRoundInt(7, 14);
  const sampleFreq1 = sampleVr1 + pickNonRoundInt(6, 12);

  const q1Variants = [
    {
      prompt:
        'Quel est l’objectif principal du suivi des ratios de gestion des stocks dans un point de vente ?',
      options: shuffleArray([
        {
          id: 'a',
          text: 'Trouver le juste équilibre entre disponibilité des produits (éviter les ruptures) et maîtrise des coûts (éviter le surstock).',
        },
        {
          id: 'b',
          text: 'Supprimer intégralement le stock en réserve afin de ne plus jamais passer de commande fournisseur.',
        },
        {
          id: 'c',
          text: 'Augmenter systématiquement le prix de vente HT de chaque référence chaque fin de mois.',
        },
      ]),
      correctOptionId: 'a',
      explanation:
        'Les ratios de gestion permettent de piloter les réapprovisionnements pour éviter à la fois les ruptures (perte de ventes et d’image) et les surstocks (immobilisation de trésorerie et démarque).',
    },
    {
      prompt:
        'Quelles conséquences entraîne un surstock durable sur la performance commerciale et financière d’un rayon ?',
      options: shuffleArray([
        {
          id: 'a',
          text: 'Une immobilisation de la trésorerie, des frais de stockage plus élevés et un risque accru de démarque ou d’invendus.',
        },
        {
          id: 'b',
          text: 'Une amélioration automatique de la trésorerie et une hausse immédiate du coefficient de rotation.',
        },
        {
          id: 'c',
          text: 'Une rupture de stock immédiate devant la clientèle.',
        },
      ]),
      correctOptionId: 'a',
      explanation:
        'Un stock excessif bloque de l’argent en marchandise qui ne se vend pas assez vite, occupe de la place et augmente le risque de casse, péremption ou démarque.',
    },
  ];
  const chosenQ1 = pickRandom(q1Variants);

  const q2Variants = [
    {
      prompt: `Pour la référence « ${prod1.name} », on relève un Stock Initial (SI) de ${sampleSi1} ${prod1.unitPlural} et un Stock Final (SF) de ${sampleSf1} ${prod1.unitPlural}. Quelle proposition est exacte ?`,
      options: shuffleArray([
        {
          id: 'a',
          text: `Le Stock Moyen (SM) est de ${formatFrNumber(sampleSm1, 1)} ${prod1.unitPlural} : il correspond à la quantité moyenne détenue en stock sur la période.`,
        },
        {
          id: 'b',
          text: `Le Stock Moyen (SM) est de ${wrongSm1} ${prod1.unitPlural} : il s’obtient en additionnant SI et SF sans diviser.`,
        },
        {
          id: 'c',
          text: `Le Stock Moyen (SM) est de ${wrongSmDiff1} ${prod1.unitPlural} : il mesure uniquement l’écart entre les deux dates.`,
        },
      ]),
      correctOptionId: 'a',
      explanation: `SM = (SI + SF) / 2 = (${sampleSi1} + ${sampleSf1}) / 2 = ${formatFrNumber(sampleSm1, 1)} ${prod1.unitPlural}.`,
    },
    {
      prompt:
        'Que traduit une augmentation continue du Stock Moyen (SM) sur plusieurs périodes consécutives alors que les ventes restent faibles ?',
      options: shuffleArray([
        {
          id: 'a',
          text: 'Un gonflement progressif du stock par rapport à l’écoulement (ralentissement des ventes ou commandes trop importantes), créant un risque de surstock.',
        },
        {
          id: 'b',
          text: 'Une accélération exceptionnelle de la demande entraînant une rupture imminente.',
        },
        {
          id: 'c',
          text: 'Une hausse automatique de la marge commerciale du magasin.',
        },
      ]),
      correctOptionId: 'a',
      explanation:
        'Si le SM ne cesse d’augmenter sans hausse d’activité, la marchandise s’accumule en rayon ou en réserve : il faut vérifier les ventes réelles et freiner les commandes.',
    },
  ];
  const chosenQ2 = pickRandom(q2Variants);

  const q3Variants = [
    {
      prompt: `Sur ${sampleVrPeriod1} jours, un article affiche un Coefficient de Rotation (CR) de ${formatFrNumber(sampleCr1, 1)}. Comment interpréter ce résultat ?`,
      options: shuffleArray([
        {
          id: 'a',
          text: `Le stock moyen de cet article a été entièrement vendu et renouvelé ${formatFrNumber(sampleCr1, 1)} fois sur la période.`,
        },
        {
          id: 'b',
          text: `Chaque client achète en moyenne ${formatFrNumber(sampleCr1, 1)} articles lors de son passage en caisse.`,
        },
        {
          id: 'c',
          text: `Il reste exactement ${formatFrNumber(sampleCr1, 1)} articles invendus en réserve à la fin du mois.`,
        },
      ]),
      correctOptionId: 'a',
      explanation: `Le Coefficient de Rotation (CR = Quantité vendue / SM) indique le nombre de renouvellements complets du stock moyen sur la période (${formatFrNumber(sampleCr1, 1)} fois).`,
    },
    {
      prompt:
        'Quelle formule permet de calculer correctement le Coefficient de Rotation (CR) en valeur ?',
      options: shuffleArray([
        {
          id: 'a',
          text: 'CR (en valeur) = Chiffre d’affaires HT ÷ Stock Moyen en valeur HT.',
        },
        {
          id: 'b',
          text: 'CR (en valeur) = (Stock Initial + Stock Final) ÷ 2.',
        },
        {
          id: 'c',
          text: 'CR (en valeur) = Nombre de jours de la période ÷ Stock Final.',
        },
      ]),
      correctOptionId: 'a',
      explanation:
        'En valeur, on divise le Chiffre d’affaires HT par le Stock Moyen valorisé HT (ou Coût d’achat des marchandises vendues / SM au coût d’achat).',
    },
  ];
  const chosenQ3 = pickRandom(q3Variants);

  const q4Variants = [
    {
      prompt: `La Vitesse de Rotation (VR) d’un produit est de ${sampleVr1} jours alors qu’une commande est passée au fournisseur tous les ${sampleFreq1} jours. Que faut-il en déduire ?`,
      options: shuffleArray([
        {
          id: 'a',
          text: `Risque de rupture de stock : le stock s’écoule en ${sampleVr1} jours, avant l’arrivée de la commande prévue tous les ${sampleFreq1} jours.`,
        },
        {
          id: 'b',
          text: `Risque de surstock : les produits dorment trop longtemps en réserve entre deux livraisons.`,
        },
        {
          id: 'c',
          text: `Aucun déséquilibre : ${sampleFreq1} jours de délai couvrent largement ${sampleVr1} jours de ventes.`,
        },
      ]),
      correctOptionId: 'a',
      explanation: `Lorsque la VR (${sampleVr1} j) est inférieure à la fréquence de commande (${sampleFreq1} j), le rayon risque d’être vide avant d’être livré.`,
    },
    {
      prompt:
        'Que mesure précisément la Vitesse de Rotation (VR, ou Durée de Rotation) des stocks ?',
      options: shuffleArray([
        {
          id: 'a',
          text: 'Le nombre moyen de jours pendant lesquels un produit reste en stock avant d’être vendu.',
        },
        {
          id: 'b',
          text: 'Le nombre total de livraisons effectuées par le transporteur sur une année.',
        },
        {
          id: 'c',
          text: 'Le pourcentage de remise commerciale accordé par le fournisseur.',
        },
      ]),
      correctOptionId: 'a',
      explanation:
        'La Vitesse de Rotation (VR = Nombre de jours de la période ÷ CR) exprime en jours la durée moyenne de stockage d’un produit.',
    },
  ];
  const chosenQ4 = pickRandom(q4Variants);

  const case1: EvaluationCase = {
    id: 'eval-case-1',
    caseNumber: 1,
    headerTag: 'Exercice n°1 : Connaissances théoriques',
    title: 'Notions et définitions sur les ratios de gestion des stocks',
    subtitle: 'Comprendre le rôle du Stock Moyen (SM), du Coefficient de Rotation (CR) et de la Vitesse de Rotation (VR)',
    dataBadges: [
      { label: 'Thème', value: 'Définitions & Formules' },
      { label: 'Indicateurs clés', value: 'SM · CR · VR' },
      { label: 'Format', value: '4 questions à choix multiples', highlight: true },
    ],
    questions: [
      {
        id: 'c1-q1',
        skill: 'notions',
        skillLabel: 'Enjeux de la gestion des stocks',
        prompt: chosenQ1.prompt,
        inputMode: 'mcq',
        options: chosenQ1.options,
        correctOptionId: chosenQ1.correctOptionId,
        explanation: chosenQ1.explanation,
        points: 1,
      },
      {
        id: 'c1-q2',
        skill: 'notions',
        skillLabel: 'Notion de Stock Moyen (SM)',
        prompt: chosenQ2.prompt,
        inputMode: 'mcq',
        options: chosenQ2.options,
        correctOptionId: chosenQ2.correctOptionId,
        explanation: chosenQ2.explanation,
        points: 1,
      },
      {
        id: 'c1-q3',
        skill: 'notions',
        skillLabel: 'Notion de Coefficient de Rotation (CR)',
        prompt: chosenQ3.prompt,
        inputMode: 'mcq',
        options: chosenQ3.options,
        correctOptionId: chosenQ3.correctOptionId,
        explanation: chosenQ3.explanation,
        points: 1,
      },
      {
        id: 'c1-q4',
        skill: 'notions',
        skillLabel: 'Notion de Vitesse de Rotation (VR)',
        prompt: chosenQ4.prompt,
        inputMode: 'mcq',
        options: chosenQ4.options,
        correctOptionId: chosenQ4.correctOptionId,
        explanation: chosenQ4.explanation,
        points: 1,
      },
    ],
  };

  // =========================================================================
  // CAS 2 : Calculs et suivi du Stock Moyen (SM)
  // =========================================================================
  const store2 = pickRandom(STORE_BRANDS);
  const prod2 = pickDistinctProduct(store2.sectors);
  const periodPair = pickRandom([
    { p1: 'Janvier', p2: 'Février' },
    { p1: 'Mars', p2: 'Avril' },
    { p1: 'Septembre', p2: 'Octobre' },
    { p1: 'Trimestre 1', p2: 'Trimestre 2' },
  ]);
  const isIncrease2 = Math.random() > 0.45;
  const si2_1 = pickNonRoundInt(58, 178);
  const sf2_1 = isIncrease2
    ? pickNonRoundInt(si2_1 + 14, si2_1 + 48)
    : pickNonRoundInt(Math.max(24, Math.round(si2_1 * 0.56)), si2_1 - 12);
  const si2_2 = sf2_1;
  const sf2_2 = isIncrease2
    ? pickNonRoundInt(si2_2 + 16, si2_2 + 52)
    : pickNonRoundInt(Math.max(14, Math.round(si2_2 * 0.52)), si2_2 - 10);

  const sm2_1 = (si2_1 + sf2_1) / 2;
  const sm2_1_val = sm2_1 * prod2.unitPriceHT;
  const sm2_2 = (si2_2 + sf2_2) / 2;

  const case2: EvaluationCase = {
    id: 'eval-case-2',
    caseNumber: 2,
    headerTag: `Exercice n°2 : ${store2.name} — Stock Moyen (SM)`,
    title: `Produit : ${prod2.name}`,
    subtitle: 'Calculs du Stock Moyen en quantités, en valeur HT et suivi sur deux périodes consécutives',
    dataBadges: [
      { label: periodPair.p1, value: `SI = ${si2_1} · SF = ${sf2_1} ${prod2.unitPlural}` },
      { label: periodPair.p2, value: `SI = ${si2_2} · SF = ${sf2_2} ${prod2.unitPlural}` },
      { label: 'Prix unitaire HT', value: `${prod2.unitPriceHT} € HT`, highlight: true },
    ],
    questions: [
      {
        id: 'c2-q1',
        skill: 'sm',
        skillLabel: 'Stock Moyen (SM) — Quantité P1',
        prompt: `Calculez le Stock Moyen (SM) en quantités pour la période « ${periodPair.p1} ».`,
        inputMode: 'numeric',
        placeholder: 'Ex : 84,5',
        unitLabel: prod2.unitPlural,
        expectedNumeric: sm2_1,
        tolerance: 0.15,
        explanation: `SM (${periodPair.p1}) = (${si2_1} + ${sf2_1}) / 2 = ${formatFrNumber(sm2_1, 1)} ${prod2.unitPlural}.`,
        points: 1,
      },
      {
        id: 'c2-q2',
        skill: 'sm',
        skillLabel: 'Stock Moyen (SM) — Valeur HT',
        prompt: `Calculez le Stock Moyen (SM) en valeur HT pour « ${periodPair.p1} » (à partir du prix unitaire de ${prod2.unitPriceHT} € HT).`,
        inputMode: 'numeric',
        placeholder: 'Ex : 1 520',
        unitLabel: '€ HT',
        expectedNumeric: sm2_1_val,
        tolerance: 1,
        explanation: `SM en valeur HT = ${formatFrNumber(sm2_1, 1)} × ${prod2.unitPriceHT} € HT = ${formatFrNumber(sm2_1_val, 2)} € HT.`,
        points: 1,
      },
      {
        id: 'c2-q3',
        skill: 'sm',
        skillLabel: 'Stock Moyen (SM) — Quantité P2',
        prompt: `Calculez le Stock Moyen (SM) en quantités pour la période « ${periodPair.p2} ».`,
        inputMode: 'numeric',
        placeholder: 'Ex : 112',
        unitLabel: prod2.unitPlural,
        expectedNumeric: sm2_2,
        tolerance: 0.15,
        explanation: `SM (${periodPair.p2}) = (${si2_2} + ${sf2_2}) / 2 = ${formatFrNumber(sm2_2, 1)} ${prod2.unitPlural}.`,
        points: 1,
      },
      {
        id: 'c2-q4',
        skill: 'diagnostic',
        skillLabel: 'Analyse de l’évolution du SM',
        prompt: `Comment interpréter l’évolution du Stock Moyen entre ${periodPair.p1} (${formatFrNumber(sm2_1, 1)}) et ${periodPair.p2} (${formatFrNumber(sm2_2, 1)}) ?`,
        inputMode: 'mcq',
        options: shuffleArray(
          isIncrease2
            ? [
                {
                  id: 'a',
                  text: 'Le stock moyen augmente nettement : cela traduit un gonflement du stock par rapport à l’écoulement (ralentissement des ventes ou commandes trop élevées).',
                },
                {
                  id: 'b',
                  text: 'Le magasin se dirige vers une rupture de stock immédiate faute de réapprovisionnement.',
                },
                {
                  id: 'c',
                  text: 'Cette hausse entraîne automatiquement une augmentation directe du chiffre d’affaires.',
                },
              ]
            : [
                {
                  id: 'a',
                  text: 'Le stock moyen diminue : les sorties dépassent les entrées, ce qui nécessite de vérifier les ventes réelles et d’anticiper les réapprovisionnements.',
                },
                {
                  id: 'b',
                  text: 'Le produit s’accumule en réserve faute d’acheteurs, créant un risque de surstock.',
                },
                {
                  id: 'c',
                  text: 'Cette baisse réduit automatiquement le prix d’achat HT chez le fournisseur.',
                },
              ]
        ),
        correctOptionId: 'a',
        explanation: isIncrease2
          ? `Le SM passe de ${formatFrNumber(sm2_1, 1)} à ${formatFrNumber(sm2_2, 1)} : le stock gonfle. Il convient de vérifier les ventes réelles et de freiner les commandes si besoin.`
          : `Le SM baisse de ${formatFrNumber(sm2_1, 1)} à ${formatFrNumber(sm2_2, 1)} : les sorties sont soutenues. Il faut surveiller le seuil de réapprovisionnement pour éviter la rupture.`,
        points: 1,
      },
    ],
  };

  // =========================================================================
  // CAS 3 : Calculs du Coefficient de Rotation (CR)
  // =========================================================================
  const store3 = pickRandom(STORE_BRANDS);
  const prod3 = pickDistinctProduct(store3.sectors);
  const si3 = pickNonRoundInt(44, 148);
  const sf3 = pickNonRoundInt(38, 144);
  const sm3 = (si3 + sf3) / 2;
  let sold3 = pickNonRoundInt(Math.round(sm3 * 1.65), Math.round(sm3 * 4.75));
  if (Number.isInteger(sold3 / sm3)) {
    sold3 += 3;
  }
  const cr3 = Number((sold3 / sm3).toFixed(2));
  const orders3 = Math.ceil(cr3);

  const smVal3B = pickNonRoundInt(740, 2380);
  const crVal3BTarget = pickRandom([1.5, 2.2, 2.5, 3.2, 3.5, 4.2, 4.5]);
  const caVal3B = Math.round(smVal3B * crVal3BTarget);
  const crVal3BExact = Number((caVal3B / smVal3B).toFixed(2));

  const period3 = pickRandom(['mois (30 jours)', 'trimestre (90 jours)']);

  const case3: EvaluationCase = {
    id: 'eval-case-3',
    caseNumber: 3,
    headerTag: `Exercice n°3 : ${store3.name} — Coefficient de Rotation (CR)`,
    title: `Produit : ${prod3.name}`,
    subtitle: `Calculs du Coefficient de Rotation en quantité, en valeur HT et prévision du nombre de commandes sur un ${period3}`,
    dataBadges: [
      { label: `Réf. A (${prod3.name})`, value: `SI = ${si3} · SF = ${sf3} ${prod3.unitPlural}` },
      { label: 'Quantité vendue (Réf. A)', value: `${sold3} ${prod3.unitPlural}` },
      {
        label: 'Réf. B (données en valeur)',
        value: `CA HT = ${formatCurrencyHT(caVal3B)} · SM HT = ${formatCurrencyHT(smVal3B)}`,
        highlight: true,
      },
    ],
    questions: [
      {
        id: 'c3-q1',
        skill: 'sm',
        skillLabel: 'Stock Moyen préalable (SM)',
        prompt: `Calculez d’abord le Stock Moyen (SM) en quantités de « ${prod3.name} » (Réf. A).`,
        inputMode: 'numeric',
        placeholder: 'Ex : 76,5',
        unitLabel: prod3.unitPlural,
        expectedNumeric: sm3,
        tolerance: 0.15,
        explanation: `SM = (${si3} + ${sf3}) / 2 = ${formatFrNumber(sm3, 1)} ${prod3.unitPlural}.`,
        points: 1,
      },
      {
        id: 'c3-q2',
        skill: 'cr',
        skillLabel: 'CR en quantité',
        prompt: `Calculez le Coefficient de Rotation (CR) en quantité de la Réf. A (à 2 décimales).`,
        inputMode: 'numeric',
        placeholder: 'Ex : 3,24',
        unitLabel: 'renouvellements',
        expectedNumeric: cr3,
        tolerance: 0.08,
        explanation: `CR = Quantité vendue / SM = ${sold3} / ${formatFrNumber(sm3, 1)} = ${formatFrNumber(cr3, 2)} renouvellements.`,
        points: 1,
      },
      {
        id: 'c3-q3',
        skill: 'cr',
        skillLabel: 'CR en valeur HT',
        prompt: `Calculez le Coefficient de Rotation (CR) en valeur HT de la Réf. B (CA HT = ${formatCurrencyHT(caVal3B)} ; SM HT = ${formatCurrencyHT(smVal3B)}).`,
        inputMode: 'numeric',
        placeholder: 'Ex : 2,50',
        unitLabel: 'renouvellements',
        expectedNumeric: crVal3BExact,
        tolerance: 0.08,
        explanation: `CR (en valeur) = CA HT / SM HT = ${caVal3B} / ${smVal3B} = ${formatFrNumber(crVal3BExact, 2)}.`,
        points: 1,
      },
      {
        id: 'c3-q4',
        skill: 'cr',
        skillLabel: 'Nombre de commandes à prévoir',
        prompt: `Sur la base du CR de la Réf. A, combien de commandes entières au minimum le responsable doit-il prévoir sur la période ?`,
        inputMode: 'numeric',
        placeholder: 'Ex : 4',
        unitLabel: 'commandes',
        expectedNumeric: orders3,
        tolerance: 0.05,
        explanation: `Avec un CR de ${formatFrNumber(cr3, 2)}, il faut arrondir à l’entier supérieur et prévoir ${orders3} commandes entières pour couvrir les ventes sans rupture.`,
        points: 1,
      },
    ],
  };

  // =========================================================================
  // CAS 4 : Calculs de la Vitesse de Rotation (VR)
  // =========================================================================
  const store4 = pickRandom(STORE_BRANDS);
  const prod4 = pickDistinctProduct(store4.sectors);
  const period4 = pickRandom<{ days: PeriodDays; label: string }>([
    { days: 30, label: '1 mois (30 jours)' },
    { days: 90, label: '1 trimestre (90 jours)' },
    { days: 180, label: '1 semestre (180 jours)' },
    { days: 360, label: '1 année (360 jours)' },
  ]);
  const sm4 = pickNonRoundInt(44, 168);
  const scenario4 = pickRandom<RiskStatus>(['rupture', 'surstock']);
  const freq4 =
    period4.days === 30
      ? pickRandom([11, 14, 15, 18, 21])
      : period4.days === 90
      ? pickRandom([21, 28, 30, 35])
      : period4.days === 180
      ? pickRandom([28, 35, 42, 45])
      : pickRandom([30, 42, 45, 60]);

  const targetVr4 =
    scenario4 === 'rupture'
      ? Math.max(4.5, freq4 * (0.48 + Math.random() * 0.27))
      : Math.max(freq4 * 1.9, period4.days === 30 ? 54 : period4.days * 0.45);
  const targetCr4 = period4.days / targetVr4;
  let sold4 = Math.max(12, pickNonRoundInt(Math.round(sm4 * targetCr4 * 0.92), Math.round(sm4 * targetCr4 * 1.08)));
  let cr4 = sold4 / sm4;
  let vr4Exact = period4.days / cr4;
  if (Number.isInteger(vr4Exact)) {
    sold4 += 2;
    cr4 = sold4 / sm4;
    vr4Exact = period4.days / cr4;
  }
  const cr4Rounded = Number(cr4.toFixed(2));
  const vr4ExactRounded = Number(vr4Exact.toFixed(2));
  const vr4Ceil = Math.ceil(vr4Exact);
  const ratios4 = calculateStockRatios({
    si: sm4,
    sf: sm4,
    soldQty: sold4,
    unitPriceHT: prod4.unitPriceHT,
    periodDays: period4.days,
    orderFreqDays: freq4,
  });

  const case4: EvaluationCase = {
    id: 'eval-case-4',
    caseNumber: 4,
    headerTag: `Exercice n°4 : ${store4.name} — Vitesse de Rotation (VR)`,
    title: `Produit : ${prod4.name}`,
    subtitle: `Calcul de la durée moyenne de stockage et confrontation à la fréquence de commande fournisseur`,
    dataBadges: [
      { label: 'Période observée', value: period4.label },
      { label: 'Stock Moyen (SM)', value: `${sm4} ${prod4.unitPlural}` },
      { label: 'Quantité vendue', value: `${sold4} ${prod4.unitPlural}` },
      { label: 'Commande fournisseur', value: `Tous les ${freq4} jours`, highlight: true },
    ],
    questions: [
      {
        id: 'c4-q1',
        skill: 'cr',
        skillLabel: 'CR préalable',
        prompt: `Calculez le Coefficient de Rotation (CR) sur cette période (à 2 décimales).`,
        inputMode: 'numeric',
        placeholder: 'Ex : 3,45',
        unitLabel: 'renouvellements',
        expectedNumeric: cr4Rounded,
        tolerance: 0.08,
        explanation: `CR = Quantité vendue / SM = ${sold4} / ${sm4} = ${formatFrNumber(cr4Rounded, 2)}.`,
        points: 1,
      },
      {
        id: 'c4-q2',
        skill: 'vr',
        skillLabel: 'VR exacte (jours)',
        prompt: `Calculez la Vitesse de Rotation (VR) en jours sur la période de ${period4.days} jours.`,
        inputMode: 'numeric',
        placeholder: 'Ex : 14,5',
        unitLabel: 'jours',
        expectedNumeric: vr4ExactRounded,
        tolerance: 0.35,
        alsoAcceptInt: true,
        explanation: `VR = ${period4.days} / ${formatFrNumber(cr4Rounded, 2)} = ${formatFrNumber(vr4ExactRounded, 2)} jours.`,
        points: 1,
      },
      {
        id: 'c4-q3',
        skill: 'vr',
        skillLabel: 'VR pratique (arrondi sup.)',
        prompt: `Indiquez la Vitesse de Rotation pratique arrondie à l’entier supérieur (en jours entiers).`,
        inputMode: 'numeric',
        placeholder: 'Ex : 15',
        unitLabel: 'jours',
        expectedNumeric: vr4Ceil,
        tolerance: 0.05,
        explanation: `Arrondi opérationnel à l’entier supérieur de ${formatFrNumber(vr4ExactRounded, 2)} jours = ${vr4Ceil} jours.`,
        points: 1,
      },
      {
        id: 'c4-q4',
        skill: 'diagnostic',
        skillLabel: 'Diagnostic VR vs fournisseur',
        prompt: `Une commande est passée au fournisseur tous les ${freq4} jours. Quel diagnostic retenez-vous face à la VR calculée ?`,
        inputMode: 'mcq',
        options: shuffleArray([
          {
            id: 'rupture',
            text: `Risque de rupture de stock : la VR (${vr4Ceil} j) est inférieure à l’intervalle entre deux commandes (${freq4} j), le rayon se vide avant la livraison.`,
          },
          {
            id: 'surstock',
            text: `Risque de surstock : la VR (${vr4Ceil} j) est nettement supérieure à l’intervalle entre deux commandes (${freq4} j), les produits restent trop longtemps en stock.`,
          },
          {
            id: 'equilibre',
            text: `Équilibre maîtrisé : la durée de stockage correspond exactement à l’intervalle entre deux commandes (${freq4} j).`,
          },
        ]),
        correctOptionId: ratios4.risk,
        explanation: ratios4.riskExplanation,
        points: 1,
      },
    ],
  };

  // =========================================================================
  // CAS 5 : Exercice final d'analyse complète et de décision commerciale
  // =========================================================================
  const store5 = pickRandom(STORE_BRANDS);
  const prod5 = pickDistinctProduct(store5.sectors);
  const period5 = pickRandom<{ days: PeriodDays; label: string }>([
    { days: 30, label: 'mois de mars (30 jours)' },
    { days: 30, label: 'mois d’octobre (30 jours)' },
    { days: 90, label: '2e trimestre (90 jours)' },
  ]);
  const scenario5 = pickRandom<'rupture' | 'surstock'>(['rupture', 'surstock']);
  const si5 = pickNonRoundInt(54, 178);
  const sf5 =
    scenario5 === 'rupture'
      ? pickNonRoundInt(24, Math.max(36, Math.round(si5 * 0.72)))
      : pickNonRoundInt(si5 + 18, Math.min(268, si5 + 78));
  const sm5 = (si5 + sf5) / 2;
  const freq5 =
    period5.days === 90
      ? pickRandom([21, 28, 30])
      : scenario5 === 'rupture'
      ? pickRandom([12, 14, 15, 18])
      : pickRandom([15, 20, 24]);

  const targetVr5 =
    scenario5 === 'rupture'
      ? Math.max(4.5, freq5 * 0.56)
      : Math.max(freq5 * 2.1, period5.days === 90 ? 128 : 56);
  const sold5 = Math.max(
    14,
    pickNonRoundInt(
      Math.round((sm5 * period5.days) / targetVr5 * 0.92),
      Math.round((sm5 * period5.days) / targetVr5 * 1.08)
    )
  );
  const ratios5 = calculateStockRatios({
    si: si5,
    sf: sf5,
    soldQty: sold5,
    unitPriceHT: prod5.unitPriceHT,
    periodDays: period5.days,
    orderFreqDays: freq5,
  });

  const case5: EvaluationCase = {
    id: 'eval-case-5',
    caseNumber: 5,
    headerTag: `Exercice n°5 : Synthèse finale — ${store5.name}`,
    title: `Produit : ${prod5.name}`,
    subtitle: `Analyse complète des 3 ratios (SM, CR, VR) sur le ${period5.label} et prise de décision commerciale`,
    dataBadges: [
      { label: 'Stock Initial (SI)', value: `${si5} ${prod5.unitPlural}` },
      { label: 'Stock Final (SF)', value: `${sf5} ${prod5.unitPlural}` },
      { label: 'Ventes réalisées', value: `${sold5} ${prod5.unitPlural}` },
      { label: 'Période', value: period5.label },
      { label: 'Commande fournisseur', value: `Tous les ${freq5} jours`, highlight: true },
    ],
    questions: [
      {
        id: 'c5-q1',
        skill: 'sm',
        skillLabel: 'Stock Moyen (SM)',
        prompt: `Calculez le Stock Moyen (SM) en quantités pour « ${prod5.name} ».`,
        inputMode: 'numeric',
        placeholder: 'Ex : 89,5',
        unitLabel: prod5.unitPlural,
        expectedNumeric: ratios5.sm,
        tolerance: 0.2,
        explanation: `SM = (${si5} + ${sf5}) / 2 = ${formatFrNumber(ratios5.sm, 1)} ${prod5.unitPlural}.`,
        points: 1,
      },
      {
        id: 'c5-q2',
        skill: 'cr',
        skillLabel: 'Coefficient de Rotation (CR)',
        prompt: `Calculez le Coefficient de Rotation (CR) en quantité (à 2 décimales).`,
        inputMode: 'numeric',
        placeholder: 'Ex : 3,65',
        unitLabel: 'renouvellements',
        expectedNumeric: Number(ratios5.cr.toFixed(2)),
        tolerance: 0.08,
        explanation: `CR = ${sold5} / ${formatFrNumber(ratios5.sm, 1)} = ${formatFrNumber(ratios5.cr, 2)}.`,
        points: 1,
      },
      {
        id: 'c5-q3',
        skill: 'vr',
        skillLabel: 'Vitesse de Rotation (VR)',
        prompt: `Calculez la Vitesse de Rotation (VR) en jours sur cette période de ${period5.days} jours.`,
        inputMode: 'numeric',
        placeholder: 'Ex : 8,2',
        unitLabel: 'jours',
        expectedNumeric: Number(ratios5.vrExact.toFixed(2)),
        tolerance: 0.35,
        alsoAcceptInt: true,
        explanation: `VR = ${period5.days} / ${formatFrNumber(ratios5.cr, 2)} = ${formatFrNumber(ratios5.vrExact, 2)} jours (soit ${ratios5.vrCeil} jours arrondi à l’entier supérieur).`,
        points: 1,
      },
      {
        id: 'c5-q4',
        skill: 'diagnostic',
        skillLabel: 'Diagnostic & Décision commerciale',
        prompt: `Compte tenu d’une commande fournisseur tous les ${freq5} jours, quelle analyse et quelle décision devez-vous retenir ?`,
        inputMode: 'mcq',
        options: shuffleArray(
          ratios5.risk === 'rupture'
            ? [
                {
                  id: 'a',
                  text: `Risque de rupture de stock (VR ≈ ${ratios5.vrCeil} j < ${freq5} j) : raccourcir la fréquence de commande ou augmenter le stock de sécurité.`,
                },
                {
                  id: 'b',
                  text: `Risque de surstock majeur : suspendre les achats et brader le produit à -40 % en tête de gondole.`,
                },
                {
                  id: 'c',
                  text: `Ne rien modifier : le rythme de livraison tous les ${freq5} jours est déjà trop rapide par rapport aux ventes.`,
                },
              ]
            : [
                {
                  id: 'a',
                  text: `Risque de surstock (VR ≈ ${ratios5.vrCeil} j > ${freq5} j) : réduire ou suspendre temporairement les commandes et mettre le produit en avant en rayon (animation / TG).`,
                },
                {
                  id: 'b',
                  text: `Risque de rupture imminente : doubler immédiatement les quantités commandées chaque semaine.`,
                },
                {
                  id: 'c',
                  text: `Aucune action nécessaire : le Stock Final (${sf5}) supérieur au Stock Initial (${si5}) prouve que les ventes accélèrent.`,
                },
              ]
        ),
        correctOptionId: 'a',
        explanation:
          ratios5.risk === 'rupture'
            ? `VR (${ratios5.vrCeil} j) < fréquence de commande (${freq5} j) : le produit s’écoule plus vite que le rythme de livraison. Il faut raccourcir l’intervalle entre commandes ou renforcer le stock de sécurité.`
            : `VR (${ratios5.vrCeil} j) >> fréquence de commande (${freq5} j) : le stock immobilise la trésorerie. Il faut freiner les commandes et dynamiser les ventes (animation, mise en avant).`,
        points: 1,
      },
    ],
  };

  return [case1, case2, case3, case4, case5];
}

export function downloadStandaloneHtml(title: string, bodyHtml: string, filename: string): void {
  const fullHtml = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; background: #f8fafc; margin: 0; padding: 32px 16px; line-height: 1.55; }
    .container { max-width: 860px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 32px; }
    h1 { font-size: 24px; margin: 0 0 8px; color: #1e1b4b; }
    h2 { font-size: 18px; margin: 24px 0 10px; color: #312e81; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
    .meta { color: #64748b; font-size: 13px; margin-bottom: 24px; }
    .block { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px 16px; margin-bottom: 12px; }
    .ok { color: #047857; font-weight: 600; }
    .ko { color: #be123c; font-weight: 600; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 14px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #f1f5f9; }
    @media print { body { background: #fff; padding: 0; } .container { border: none; padding: 0; } }
  </style>
</head>
<body>
  <div class="container">
    ${bodyHtml}
  </div>
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
