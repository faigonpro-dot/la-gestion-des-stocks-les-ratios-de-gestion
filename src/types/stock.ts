export type TabId = 'course' | 'simulator' | 'exercises' | 'cases' | 'evaluation';

export type SectorId =
  | 'sport'
  | 'papeterie'
  | 'maison'
  | 'alimentaire'
  | 'mode'
  | 'hightech'
  | 'beaute'
  | 'bricolage'
  | 'loisirs'
  | 'animalerie';

export type RiskStatus = 'rupture' | 'equilibre' | 'surstock';

export type PeriodDays = 30 | 90 | 180 | 360;

export interface ProductItem {
  id: string;
  ref: string;
  name: string;
  unitPlural: string;
  unitSingular: string;
  sector: SectorId;
  sectorLabel: string;
  unitPriceHT: number;
  profile: 'courant' | 'saisonnier_ete' | 'saisonnier_hiver' | 'technique_lent' | 'promo';
  typicalOrderFreqDays: number;
}

export interface StoreBrand {
  id: string;
  name: string;
  channel: 'physique' | 'omnicanal';
  optionLabel: string;
  contextDescription: string;
  sectors: SectorId[];
}

export interface StockRatiosResult {
  sm: number;
  smValueHT: number;
  cr: number;
  crValue: number;
  vrExact: number;
  vrRounded: number;
  vrCeil: number;
  recommendedOrders: number;
  risk: RiskStatus;
  riskLabel: string;
  riskExplanation: string;
}

export type ExerciseType = 'sm' | 'cr' | 'vr' | 'synthese';

export interface GeneratedExercise {
  id: string;
  isClassic: boolean;
  classicLabel?: string;
  type: ExerciseType;
  title: string;
  product: ProductItem;
  storeName: string;
  periodLabel: string;
  periodDays: PeriodDays;
  si: number;
  sf: number;
  soldQty: number;
  unitPriceHT: number;
  caHT: number;
  smQty: number;
  smValueHT: number;
  crQty: number;
  crValue: number;
  vrExact: number;
  vrCeil: number;
  orderFreqDays: number;
  expectedRisk: RiskStatus;
  // For SM trend interpretation (Ex 1 style)
  trendSeries?: { label: string; si?: number; sf?: number; sm: number }[];
  trendDirection?: 'baisse' | 'hausse';
  trendQuestion?: string;
  trendOptions?: { id: string; text: string; correct: boolean }[];
  // For CR qualitative question (Ex 2 style)
  crMeaningOptions?: { id: string; text: string; correct: boolean }[];
  // For VR risk diagnosis (Ex 3 style)
  riskQuestionLabel: string;
  justificationOptions?: { id: string; text: string; correct: boolean }[];
  solutionSteps: string[];
}

export interface CaseReferenceProduct {
  code: 'A' | 'B';
  product: ProductItem;
  si: number;
  sf: number;
  soldQty: number;
  orderFreqDays: number;
  sm: number;
  cr: number;
  vrExact: number;
  vrRounded: number;
  risk: RiskStatus;
  recommendedActions: string[];
}

export interface GuidedCaseStudy {
  id: string;
  isClassic: boolean;
  mode: 'physique_comparatif' | 'omnicanal_delai';
  title: string;
  storeName: string;
  optionLabel: string;
  roleTitle: string;
  contextText: string;
  periodLabel: string;
  periodDays: PeriodDays;
  objectiveText: string;
  references: CaseReferenceProduct[];
  actionPool: { id: string; targetRef: 'A' | 'B' | 'unique'; text: string; isRecommended: boolean }[];
  modelNote: string;
  teacherExplanation: string[];
}

export type SkillCategory = 'notions' | 'sm' | 'cr' | 'vr' | 'diagnostic';

export interface EvaluationQuestion {
  id: string;
  skill: SkillCategory;
  skillLabel: string;
  prompt: string;
  inputMode: 'numeric' | 'mcq';
  placeholder?: string;
  unitLabel?: string;
  expectedNumeric?: number;
  tolerance?: number;
  alsoAcceptInt?: boolean;
  options?: { id: string; text: string }[];
  correctOptionId?: string;
  explanation: string;
  points: number;
}

export interface EvaluationCase {
  id: string;
  caseNumber: 1 | 2 | 3 | 4 | 5;
  headerTag: string;
  title: string;
  subtitle?: string;
  contextLine?: string;
  dataBadges: { label: string; value: string; highlight?: boolean }[];
  questions: EvaluationQuestion[];
}

