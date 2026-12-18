import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  escapeHtml,
  normalizeGeminiModel,
  parseRasterImageInput,
} from '../../gemini.ts';
import { AiProvider, AnalysisRequest, StructuredImageAnalysis } from '../types.ts';

export class GeminiProvider implements AiProvider {
  id = 'gemini' as const;
  name = 'Google Gemini';

  private getClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is not defined.');
    }
    return new GoogleGenAI({ apiKey });
  }

  async isAvailable(): Promise<boolean> {
    return Boolean(process.env.GEMINI_API_KEY);
  }

  async analyzeImage(req: AnalysisRequest): Promise<StructuredImageAnalysis> {
    const ai = this.getClient();
    const model = normalizeGeminiModel(req.model);

    const systemInstruction = `You are eBay Hero Gemini Edition - an advanced AI engine for inventory intelligence, collectibles identification, and eBay powerseller cataloging.
Analyze the image with precision. Distinguish between facts visible in the image and AI-generated inferences.
If an exact detail (such as issue date, catalog number, denomination, or authenticity) cannot reliably be determined from the image, explicitly set it to "Unknown" or "Unverified" and flag isUnverified: true.
Do NOT fabricate numbers, dates, or grades that cannot be read directly or verified from visible markings.`;

    const prompt = `Analyze this image in detail and produce a structured catalog assessment.
${req.pluginPromptExtension ? `\nDomain Extension Instructions:\n${req.pluginPromptExtension}\n` : ''}

Original filename: ${req.originalFilename}

Return STRICT JSON matching this schema:
{
  "imageDescription": "Concise factual description of what is visible",
  "objectType": "Name of main object",
  "primaryObject": "Name of main object",
  "additionalVisibleObjects": ["other items in frame"],
  "category": "Main category (e.g. Stamps, Trading Cards, Coins, Comics, Electronics)",
  "subcategory": "Specific subcategory or Unknown",
  "brandOrManufacturer": "Maker/Publisher/Brand or Unknown",
  "manufacturerOrBrand": "Maker/Publisher/Brand or Unknown",
  "productName": "Model, title, or character",
  "modelOrCardNumber": "Identifiable model number, card number, or catalog reference if visible",
  "modelOrNumber": "Identifiable model number, card number, or catalog reference if visible",
  "visibleText": ["list of legible text snippets extracted via OCR"],
  "ocrSummary": "Summary of extracted text",
  "identifiableSubject": "Main subject (e.g. player name, landmark, character)",
  "yearOrEra": "Visible date or era, or Unknown",
  "relevantDatesOrYear": "Visible date or era, or Unknown",
  "conditionClues": ["factual observations on centering, corners, edges, wear"],
  "visualConditionIndicators": ["factual observations on centering, corners, edges, wear"],
  "potentialDefects": ["creases, tears, stains, pinholes, scratches, or none visible"],
  "estimatedCondition": "One of: Gem Mint / PSA 10 Candidate | Mint / PSA 9 | Near Mint-Mint (NM-MT 8) | Near Mint (NM 7) | Excellent-Mint (EX-MT 6) | Very Good (VG 3-4) | Played / Good | Damaged / Filler | Graded Slab",
  "gradingDetails": {
    "grader": "PSA | BGS | CGC | SGC | RAW",
    "gradeNumber": "Grade or Unknown",
    "certNumber": "Cert number if visible or Unknown",
    "isAutographed": false,
    "isHoloOrFoil": false,
    "subgrades": {
      "centering": "Estimated centering",
      "corners": "Corner condition",
      "edges": "Edge condition",
      "surface": "Surface condition"
    }
  },
  "tags": ["tag1", "tag2", "tag3"],
  "suggestedTags": ["tag1", "tag2", "tag3"],
  "suggestedCollection": "Suggested collection grouping",
  "suggestedFolder": "Category/Subcategory",
  "suggestedFilename": "SUGGESTED_NAME_001.jpg",
  "proposedFilename": "SUGGESTED_NAME_001.jpg",
  "proposedRelativeFolder": "Category/Subcategory",
  "confidenceScore": 85,
  "reasoning": "Reasoning explaining why this item was identified as such",
  "isUnverified": false,
  "estimatedMarketValueUsd": {
    "low": 10.0,
    "median": 15.0,
    "high": 25.0
  },
  "ebayDraft": {
    "title": "Strictly up to 80 chars high-converting listing title",
    "subtitle": "Subtitle highlights",
    "primaryCategoryId": "183437",
    "primaryCategoryName": "Collectibles",
    "conditionId": "3000",
    "conditionDescriptor": "Near Mint (NM 7)",
    "itemSpecifics": {
      "Brand": "Maker or Publisher",
      "Type": "Item type",
      "Era": "Year or Era"
    },
    "searchKeywords": ["keyword1", "keyword2"],
    "suggestedPriceBin": 25.0,
    "suggestedStartingBid": 9.99,
    "format": "FixedPrice",
    "shippingPreset": "USPS Ground Advantage Bubble Mailer + Top Loader",
    "descriptionHtml": "<div>Clean responsive item description HTML</div>"
  }
}`;

    const raster = parseRasterImageInput(req.imageBase64, req.mimeType);
    const contents: any[] = [{ text: prompt }];
    if (raster) {
      contents.push({
        inlineData: {
          mimeType: raster.mimeType,
          data: raster.data,
        },
      });
    }

    const config: any = {
      systemInstruction,
      responseMimeType: 'application/json',
    };

    if (req.enableThinking) {
      config.thinkingConfig = {
        thinkingLevel:
          req.thinkingLevel === 'LOW'
            ? ThinkingLevel.LOW
            : req.thinkingLevel === 'MEDIUM'
            ? ThinkingLevel.MEDIUM
            : req.thinkingLevel === 'MINIMAL'
            ? ThinkingLevel.MINIMAL
            : ThinkingLevel.HIGH,
      };
    }

    const response = await ai.models.generateContent({
      model,
      contents,
      config,
    });

    const text = response.text || '';
    const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*$/g, '').trim();
    const parsed = JSON.parse(cleaned) as StructuredImageAnalysis;
    if (parsed.ebayDraft?.title && parsed.ebayDraft.title.length > 80) {
      parsed.ebayDraft.title = parsed.ebayDraft.title.slice(0, 80).trim();
    }
    if (parsed.ebayDraft) {
      parsed.ebayDraft.titleCharCount = parsed.ebayDraft.title?.length || 0;
      if (!parsed.ebayDraft.descriptionHtml) {
        const safeTitle = escapeHtml(parsed.ebayDraft.title || parsed.productName || req.originalFilename);
        parsed.ebayDraft.descriptionHtml = `<div><h3>${safeTitle}</h3></div>`;
      }
    }
    return parsed;
  }
}
