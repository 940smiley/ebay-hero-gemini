/**
 * AI Subsystem Types and Structured Output Schema (Gemini-Only Edition).
 */

export type GeminiModelId =
  | 'gemini-4-hydrogen'
  | 'gemini-4-neon'
  | 'gemini-4-carbon'
  | 'gemini-3.5-flash-lite';

export interface AnalysisRequest {
  imageBase64: string;
  mimeType: string;
  originalFilename: string;
  imageHash?: string;
  provider?: 'gemini';
  model?: string;
  enableThinking?: boolean;
  thinkingLevel?: 'HIGH' | 'MEDIUM' | 'LOW' | 'MINIMAL';
  pluginPromptExtension?: string;
}

export type ConditionGrade =
  | 'Gem Mint / PSA 10 Candidate'
  | 'Mint / PSA 9'
  | 'Near Mint-Mint (NM-MT 8)'
  | 'Near Mint (NM 7)'
  | 'Excellent-Mint (EX-MT 6)'
  | 'Very Good (VG 3-4)'
  | 'Played / Good'
  | 'Damaged / Filler'
  | 'Graded Slab';

export interface GradingDetails {
  grader: string;
  gradeNumber: string;
  certNumber: string;
  isAutographed: boolean;
  isHoloOrFoil: boolean;
  subgrades?: {
    centering: string;
    corners: string;
    edges: string;
    surface: string;
  };
}

export interface StructuredImageAnalysis {
  imageDescription: string;
  objectType: string;
  primaryObject: string;
  additionalVisibleObjects: string[];
  category: string;
  subcategory: string;
  brandOrManufacturer: string;
  manufacturerOrBrand: string;
  productName: string;
  modelOrCardNumber: string;
  modelOrNumber: string;
  visibleText: string[];
  ocrSummary: string;
  identifiableSubject: string;
  yearOrEra: string;
  relevantDatesOrYear: string;
  conditionClues: string[];
  visualConditionIndicators: string[];
  potentialDefects: string[];
  estimatedCondition: ConditionGrade;
  gradingDetails?: GradingDetails;
  tags: string[];
  suggestedTags: string[];
  suggestedCollection: string;
  suggestedFolder: string;
  suggestedFilename: string;
  proposedFilename?: string;
  proposedRelativeFolder?: string;
  confidenceScore: number; // 0 - 100
  reasoning: string;
  isUnverified: boolean;
  fallbackReason?: string;
  estimatedMarketValueUsd?: {
    low: number;
    median: number;
    high: number;
  };
  ebayDraft?: {
    title: string;
    titleCharCount?: number;
    subtitle?: string;
    primaryCategoryId?: string;
    primaryCategoryName?: string;
    conditionId?: string;
    conditionDescriptor?: string;
    itemSpecifics?: Record<string, string>;
    searchKeywords?: string[];
    suggestedPriceBin?: number;
    suggestedStartingBid?: number;
    format?: 'FixedPrice' | 'Auction';
    shippingPreset?: string;
    descriptionHtml?: string;
  };
  pluginData?: Record<string, any>;
}

export interface AiProvider {
  id: 'gemini';
  name: string;
  isAvailable(): Promise<boolean>;
  analyzeImage(request: AnalysisRequest): Promise<StructuredImageAnalysis>;
}
