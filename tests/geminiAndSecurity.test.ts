import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AiService } from '../server/ai/aiService.ts';
import { FileOrganizer } from '../server/fileops/fileOrganizer.ts';
import {
  DEFAULT_GEMINI_MODEL,
  escapeHtml,
  generateFallbackMarketInsights,
  normalizeGeminiModel,
  parseRasterImageInput,
} from '../server/gemini.ts';
import { generateScriptBundle } from '../server/scriptGenerator.ts';

describe('Gemini-Only Engine & Security Hardening', () => {
  it('maps legacy Gemini model IDs to current Gemini 4 models', () => {
    expect(normalizeGeminiModel()).toBe(DEFAULT_GEMINI_MODEL);
    expect(normalizeGeminiModel('gemini-3.8-flash')).toBe('gemini-4-hydrogen');
    expect(normalizeGeminiModel('gemini-3.1-pro-preview')).toBe('gemini-4-neon');
    expect(normalizeGeminiModel('gemini-4-carbon')).toBe('gemini-4-carbon');
  });

  it('rejects SVG placeholders and extracts raster base64 inputs safely', () => {
    expect(parseRasterImageInput('data:image/svg+xml;utf8,%3Csvg%3E%3C/svg%3E', 'image/jpeg')).toBeNull();
    expect(parseRasterImageInput('/api/library/abc/file', 'image/png')).toBeNull();
    const parsed = parseRasterImageInput('data:image/png;base64,iVBORw0KGgo=', 'image/jpeg');
    expect(parsed).toEqual({ mimeType: 'image/png', data: 'iVBORw0KGgo=' });
  });

  it('escapes HTML entities in generated templates', () => {
    expect(escapeHtml('<script>alert("xss")</script>')).toBe(
      '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
    );
  });

  it('produces unified schema fields from AiService even in fallback mode', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ebh-gemini-ai-'));
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const ai = new AiService(tmpDir);
      const res = await ai.analyze({
        imageBase64: 'data:image/png;base64,iVBORw0KGgo=',
        mimeType: 'image/png',
        originalFilename: '1999_charizard_<script>.png',
      });
      expect(res.objectType).toBeTruthy();
      expect(res.brandOrManufacturer).toBeTruthy();
      expect(res.modelOrCardNumber).toBeTruthy();
      expect(res.yearOrEra).toBeTruthy();
      expect(Array.isArray(res.conditionClues)).toBe(true);
      expect(Array.isArray(res.tags)).toBe(true);
      expect(res.proposedFilename).toBeTruthy();
      expect(res.ebayDraft?.descriptionHtml).not.toContain('<script>');
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('marks fallback market insights comps as unverified estimates', () => {
    const fallback = generateFallbackMarketInsights('1999_pokemon_charizard.jpg', {
      category: 'Trading Cards',
    });
    expect(fallback.soldComps.length).toBeGreaterThan(0);
    expect(fallback.soldComps.every((c) => c.isVerified === false)).toBe(true);
    expect(fallback.soldComps.every((c) => c.source === 'Estimated Comp')).toBe(true);
  });

  it('escapes special shell characters in generated scripts', () => {
    const bundle = generateScriptBundle({
      baseDirectory: "C:\\Temp\\Test'Dir",
      createDestinationFolders: true,
      backupBeforeRename: false,
      items: [
        {
          id: '1',
          originalPath: "C:\\Temp\\Test'Dir\\a.jpg",
          originalName: 'a"$(calc).jpg',
          proposedName: "B'$(whoami).jpg",
          targetFolder: 'Inventory/Cards',
          relativeOldPath: 'a"$(calc).jpg',
          relativeNewPath: "Inventory/Cards/B'$(whoami).jpg",
        },
      ],
    });

    expect(bundle.powershell).toContain("'C:\\Temp\\Test''Dir'");
    expect(bundle.powershell).toContain("'B''$(whoami).jpg'");
    expect(bundle.bash).toContain("B'\\''$(whoami).jpg");
    expect(bundle.python).toContain('json.loads(');
  });

  it('tracks restoredCount on FileOrganizer.rollbackManifest', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ebh-rollback-'));
    try {
      const src = path.join(tmpDir, 'orig.jpg');
      const moved = path.join(tmpDir, 'sub', 'moved.jpg');
      fs.mkdirSync(path.dirname(moved), { recursive: true });
      fs.writeFileSync(moved, 'img');

      const rolledBack = await FileOrganizer.rollbackManifest({
        manifestId: 'm1',
        createdAt: new Date().toISOString(),
        baseDirectory: tmpDir,
        dryRun: false,
        totalFiles: 1,
        approvedCount: 1,
        rejectedCount: 0,
        executedCount: 1,
        failedCount: 0,
        operations: [
          {
            id: '1',
            originalPath: src,
            originalFilename: 'orig.jpg',
            proposedFilename: 'moved.jpg',
            proposedRelativeDirectory: 'sub',
            proposedFullPath: moved,
            confidence: 100,
            reason: 'test',
            conflict: false,
            status: 'executed',
          },
        ],
        rollbackLog: [{ originalPath: src, movedPath: moved, restored: false }],
      });

      expect(rolledBack.restoredCount).toBe(1);
      expect(fs.existsSync(src)).toBe(true);
      expect(fs.existsSync(moved)).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
