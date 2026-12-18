import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { escapeHtml } from '../gemini.ts';
import { DATA_DIR } from '../security/secretStore.ts';
import { AiProvider, AnalysisRequest, StructuredImageAnalysis } from './types.ts';
import { GeminiProvider } from './providers/geminiProvider.ts';

export class AiService {
  private providers = new Map<string, AiProvider>();
  private cachePath: string;
  private cache = new Map<string, StructuredImageAnalysis>();

  constructor(dataDir: string = DATA_DIR) {
    this.cachePath = path.join(dataDir, 'cache', 'ai-analysis.json');
    fs.mkdirSync(path.dirname(this.cachePath), { recursive: true });
    this.loadCache();

    // eBay Hero Gemini Edition runs exclusively on Google Gemini models.
    this.registerProvider(new GeminiProvider());
  }

  registerProvider(provider: AiProvider) {
    this.providers.set(provider.id, provider);
  }

  private loadCache() {
    if (fs.existsSync(this.cachePath)) {
      try {
        const raw = JSON.parse(fs.readFileSync(this.cachePath, 'utf8'));
        for (const [k, v] of Object.entries(raw)) {
          this.cache.set(k, v as StructuredImageAnalysis);
        }
      } catch (e) {
        console.warn('Could not read AI cache:', e);
      }
    }
  }

  private saveCache() {
    try {
      const obj: Record<string, StructuredImageAnalysis> = {};
      for (const [k, v] of this.cache.entries()) {
        obj[k] = v;
      }
      fs.writeFileSync(this.cachePath, JSON.stringify(obj, null, 2));
    } catch (e) {
      console.warn('Could not save AI cache:', e);
    }
  }

  private computeHash(request: AnalysisRequest): string {
    if (request.imageHash) return request.imageHash;
    return crypto.createHash('sha256').update(request.imageBase64).digest('hex');
  }

  async analyze(request: AnalysisRequest, forceRefresh = false): Promise<StructuredImageAnalysis> {
    const hash = this.computeHash(request);
    const cacheKey = `gemini:${request.model || 'gemini-4-hydrogen'}:${request.enableThinking ? request.thinkingLevel || 'HIGH' : 'off'}:${hash}`;

    if (!forceRefresh && this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    const provider = this.providers.get('gemini');
    if (!provider) {
      throw new Error('Google Gemini provider is not registered.');
    }

    try {
      const result = await provider.analyzeImage({ ...request, provider: 'gemini' });
      this.validateAndNormalize(result, request.originalFilename);

      this.cache.set(cacheKey, result);
      this.saveCache();

      return result;
    } catch (err: any) {
      console.error('AI Analysis error using Gemini provider:', err);
      return this.generateFallbackAnalysis(request.originalFilename, err?.message);
    }
  }

  private validateAndNormalize(res: any, originalFilename: string) {
    res.objectType = res.objectType || res.primaryObject || 'Collectible Item';
    res.primaryObject = res.primaryObject || res.objectType;
    if (!res.category) res.category = 'Collectibles';
    if (!res.subcategory) res.subcategory = 'General';

    res.brandOrManufacturer = res.brandOrManufacturer || res.manufacturerOrBrand || 'Unknown';
    res.manufacturerOrBrand = res.manufacturerOrBrand || res.brandOrManufacturer;

    res.modelOrCardNumber = res.modelOrCardNumber || res.modelOrNumber || 'Unknown';
    res.modelOrNumber = res.modelOrNumber || res.modelOrCardNumber;

    res.yearOrEra = res.yearOrEra || res.relevantDatesOrYear || 'Unknown';
    res.relevantDatesOrYear = res.relevantDatesOrYear || res.yearOrEra;

    if (!Array.isArray(res.conditionClues) && Array.isArray(res.visualConditionIndicators)) {
      res.conditionClues = res.visualConditionIndicators;
    } else if (!Array.isArray(res.visualConditionIndicators) && Array.isArray(res.conditionClues)) {
      res.visualConditionIndicators = res.conditionClues;
    } else {
      res.conditionClues = Array.isArray(res.conditionClues) ? res.conditionClues : [];
      res.visualConditionIndicators = Array.isArray(res.visualConditionIndicators) ? res.visualConditionIndicators : [];
    }

    if (!Array.isArray(res.tags) && Array.isArray(res.suggestedTags)) {
      res.tags = res.suggestedTags;
    } else if (!Array.isArray(res.suggestedTags) && Array.isArray(res.tags)) {
      res.suggestedTags = res.tags;
    } else {
      res.tags = Array.isArray(res.tags) ? res.tags : [];
      res.suggestedTags = Array.isArray(res.suggestedTags) ? res.suggestedTags : [];
    }

    if (!res.suggestedFilename && !res.proposedFilename) {
      const ext = path.extname(originalFilename) || '.jpg';
      const base = path.basename(originalFilename, ext).replace(/[^a-zA-Z0-9_-]+/g, '_');
      res.suggestedFilename = `${base.toUpperCase()}_001${ext}`;
    }
    res.proposedFilename = res.proposedFilename || res.suggestedFilename;
    res.suggestedFilename = res.suggestedFilename || res.proposedFilename;

    if (!res.suggestedFolder && !res.proposedRelativeFolder) {
      res.suggestedFolder = `${res.category}/${res.subcategory}`;
    }
    res.proposedRelativeFolder = res.proposedRelativeFolder || res.suggestedFolder;
    res.suggestedFolder = res.suggestedFolder || res.proposedRelativeFolder;

    if (typeof res.confidenceScore !== 'number') res.confidenceScore = 75;
    if (!Array.isArray(res.visibleText)) res.visibleText = [];
    if (!res.estimatedCondition) res.estimatedCondition = 'Near Mint (NM 7)';

    if (!res.ebayDraft) {
      const title = `${res.category} ${res.productName || 'Collectible'} ${res.estimatedCondition || ''}`.trim().slice(0, 80);
      const safeTitle = escapeHtml(title);
      const safeProduct = escapeHtml(String(res.productName || 'Collectible'));
      const safeCondition = escapeHtml(String(res.estimatedCondition || 'Near Mint'));
      res.ebayDraft = {
        title,
        titleCharCount: title.length,
        subtitle: `${res.estimatedCondition || 'High Quality'} - Authentic Item`,
        primaryCategoryId: '183437',
        primaryCategoryName: res.category || 'Collectibles',
        conditionDescriptor: res.estimatedCondition || 'Used / Very Good',
        itemSpecifics: {
          Brand: res.brandOrManufacturer || 'Unbranded',
          Type: res.objectType || 'Collectible',
          Category: res.category || 'Collectibles',
        },
        suggestedPriceBin: res.estimatedMarketValueUsd?.median || 19.99,
        suggestedStartingBid: res.estimatedMarketValueUsd?.low || 9.99,
        shippingPreset: 'USPS Ground Advantage Bubble Mailer + Top Loader',
        descriptionHtml: `<div><h3>${safeTitle}</h3><p>Item: ${safeProduct}</p><p>Condition: ${safeCondition}</p></div>`,
      };
    } else if (res.ebayDraft.title && res.ebayDraft.title.length > 80) {
      res.ebayDraft.title = res.ebayDraft.title.slice(0, 80).trim();
      res.ebayDraft.titleCharCount = res.ebayDraft.title.length;
    }
  }

  private generateFallbackAnalysis(originalFilename: string, reason?: string): StructuredImageAnalysis {
    const ext = path.extname(originalFilename) || '.jpg';
    const base = path.basename(originalFilename, ext);
    const isCard = /card|topps|panini|psa|pokemon|charizard/i.test(originalFilename);
    const isStamp = /stamp|postage|scott/i.test(originalFilename);

    const category = isCard ? 'Trading Cards' : isStamp ? 'Stamps' : 'Collectibles';
    const subcategory = isCard ? 'Sports Cards' : isStamp ? 'United States' : 'General';
    const brand = isCard ? 'Topps' : isStamp ? 'US Postal Service' : 'Unknown';
    const objectType = isCard ? 'Trading Card' : isStamp ? 'Postage Stamp' : 'Collectible Item';
    const suggestedFolder = `${category}/${subcategory}`;
    const suggestedFilename = `${category.toUpperCase().replace(/\s+/g, '_')}_${base.toUpperCase().replace(/[^A-Z0-9]+/g, '_')}_001${ext}`;
    const title = `${category} ${base.replace(/[_-]+/g, ' ')}`.slice(0, 80).trim();
    const safeTitle = escapeHtml(title);
    const clues = ['Generated from local filename heuristics', 'Inspect edges and surface with live Gemini Vision'];
    const tags = [category, subcategory, 'Collectibles'];

    return {
      imageDescription: `Local heuristic catalog placeholder for ${originalFilename}.`,
      objectType,
      primaryObject: objectType,
      additionalVisibleObjects: [],
      category,
      subcategory,
      brandOrManufacturer: brand,
      manufacturerOrBrand: brand,
      productName: base.replace(/[_-]+/g, ' '),
      modelOrCardNumber: 'Unverified',
      modelOrNumber: 'Unverified',
      visibleText: [],
      ocrSummary: 'OCR details pending live Gemini Vision analysis',
      identifiableSubject: base,
      yearOrEra: 'Unverified',
      relevantDatesOrYear: 'Unverified',
      conditionClues: clues,
      visualConditionIndicators: clues,
      potentialDefects: [],
      estimatedCondition: 'Near Mint (NM 7)',
      tags,
      suggestedTags: tags,
      suggestedCollection: category,
      suggestedFolder,
      suggestedFilename,
      proposedFilename: suggestedFilename,
      proposedRelativeFolder: suggestedFolder,
      confidenceScore: 60,
      reasoning: reason
        ? `Fallback heuristic used (${reason}). Configure GEMINI_API_KEY for live Gemini multimodal appraisal.`
        : 'Generated from local filename heuristics. Configure GEMINI_API_KEY for live Gemini multimodal appraisal.',
      isUnverified: true,
      fallbackReason: reason || 'GEMINI_API_KEY not configured',
      estimatedMarketValueUsd: {
        low: 5.0,
        median: 12.0,
        high: 25.0,
      },
      ebayDraft: {
        title,
        titleCharCount: title.length,
        subtitle: 'Authentic Collectible Item',
        primaryCategoryId: '183437',
        primaryCategoryName: category,
        conditionDescriptor: 'Near Mint (NM 7)',
        itemSpecifics: {
          Brand: brand,
          Type: objectType,
        },
        suggestedPriceBin: 19.99,
        suggestedStartingBid: 9.99,
        shippingPreset: 'USPS Ground Advantage Bubble Mailer + Top Loader',
        descriptionHtml: `<div><h3>${safeTitle}</h3><p>Condition: Near Mint (NM 7)</p></div>`,
      },
    };
  }
}
