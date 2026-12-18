import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { 
  Settings, 
  Brain, 
  FolderSync, 
  Sliders, 
  ShieldCheck, 
  Server, 
  Check, 
  Radio, 
  Layers, 
  Cpu,
  RefreshCw,
  FolderTree
} from 'lucide-react';
import { GoogleConnectionsView } from '../google/GoogleConnectionsView.tsx';
import { EbayConnectionCard } from '../ebay/EbayConnectionCard.tsx';
import { DiagnosticHealthCheck } from '../diagnostics/DiagnosticHealthCheck.tsx';
import { DiagnosticConsole } from '../diagnostics/DiagnosticConsole.tsx';

export const SettingsView: React.FC = () => {
  const {
    aiSettings,
    updateAiSettings,
    driveConfig,
    updateDriveConfig,
    detectDrivePaths,
  } = useApp();

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Top Banner */}
      <div className="pb-6 border-b border-slate-800">
        <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
          <span>Application Settings & AI Engine Configuration</span>
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 font-semibold border border-slate-700">
            System Config
          </span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Configure Google Gemini 4 vision models, thinking depth, Google Workspace connections, eBay integration, and Drive sync paths.
        </p>
      </div>

      <div className="space-y-6">
        {/* 1. Gemini AI Model Selection */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Brain className="w-4 h-4 text-amber-400" />
              <span>Google Gemini Multimodal Engine</span>
            </h3>
            <span className="text-xs text-slate-400">
              Active Model: <strong className="text-amber-300 font-mono">{aiSettings.geminiModel}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            {[
              { id: 'gemini-4-hydrogen', title: 'Gemini 4 Hydrogen', desc: 'Fast, balanced daily driver for multimodal card & item cataloging', badge: 'Recommended' },
              { id: 'gemini-4-neon', title: 'Gemini 4 Neon', desc: 'Frontier-level intelligence with fast end-to-end completion', badge: 'High Accuracy' },
              { id: 'gemini-4-carbon', title: 'Gemini 4 Carbon', desc: 'Maximum reasoning depth for complex grading & flaw analysis', badge: 'Deep Reasoning' },
              { id: 'gemini-3.5-flash-lite', title: 'Gemini 3.5 Flash-Lite', desc: 'Lowest-cost high-throughput model for huge photo batches', badge: 'High Throughput' },
            ].map((modelOpt) => (
              <div
                key={modelOpt.id}
                onClick={() => updateAiSettings({ provider: 'gemini', geminiModel: modelOpt.id as any })}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  aiSettings.geminiModel === modelOpt.id
                    ? 'border-amber-500 bg-amber-500/10 text-white'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>{modelOpt.title}</span>
                  {aiSettings.geminiModel === modelOpt.id && <Check className="w-4 h-4 text-amber-400" />}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">{modelOpt.desc}</p>
                <span className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 font-medium">
                  {modelOpt.badge}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-800/80 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <div>
                <span className="font-semibold text-slate-200 block">Thinking Mode</span>
                <span className="text-[11px] text-slate-400">Enables reasoning for subtle card flaws & grades</span>
              </div>
              <input
                type="checkbox"
                checked={aiSettings.enableThinking}
                onChange={(e) => updateAiSettings({ enableThinking: e.target.checked })}
                className="rounded bg-slate-900 border-slate-700 text-amber-500 w-4 h-4"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold">Thinking Level:</label>
              <select
                value={aiSettings.thinkingLevel}
                disabled={!aiSettings.enableThinking}
                onChange={(e) => updateAiSettings({ thinkingLevel: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg p-2.5 text-xs focus:outline-none disabled:opacity-50"
              >
                <option value="HIGH">HIGH (Deep flaw & slab inspection)</option>
                <option value="MEDIUM">MEDIUM (Balanced reasoning)</option>
                <option value="LOW">LOW (Fast structured extraction)</option>
                <option value="MINIMAL">MINIMAL (Lowest latency)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-300 font-semibold">Batch Concurrency:</label>
              <select
                value={aiSettings.batchConcurrency}
                onChange={(e) => updateAiSettings({ batchConcurrency: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-700 text-white rounded-lg p-2.5 text-xs focus:outline-none"
              >
                <option value={1}>1 worker (Sequential)</option>
                <option value={2}>2 workers (Balanced)</option>
                <option value={4}>4 workers (Fast batch)</option>
              </select>
            </div>
          </div>
        </div>

        {/* 2. Google Workspace Cloud Authentication */}
        <GoogleConnectionsView />

        {/* 3. eBay Developer API & Marketplace Connection */}
        <EbayConnectionCard />

        {/* 3. Google Drive for Desktop Sync */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FolderSync className="w-4 h-4 text-blue-400" />
              <span>Google Drive for Desktop Paths & Sync Mode</span>
            </h3>
            <button
              onClick={detectDrivePaths}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Auto-Detect Paths</span>
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-slate-300 font-semibold">Active Base Storage Path:</label>
              <input
                type="text"
                value={driveConfig.activePath}
                onChange={(e) => updateDriveConfig({ activePath: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 font-mono text-blue-300 rounded-lg p-2.5 text-xs focus:outline-none"
              />
              <p className="text-[11px] text-slate-500">
                Generated PowerShell and Python scripts will execute moves relative to this directory.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Naming Rules & Safety */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Safety Guard & Collision Protections</span>
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <div>
                <span className="font-semibold text-slate-200 block">Prevent File Overwrites</span>
                <span className="text-[11px] text-slate-400">If a file name already exists, automatically append `_002`, `_003` to prevent loss</span>
              </div>
              <input
                type="checkbox"
                defaultChecked
                disabled
                className="rounded bg-slate-900 border-slate-700 text-emerald-500 w-4 h-4"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
              <div>
                <span className="font-semibold text-slate-200 block">Generate Complete Rollback Scripts</span>
                <span className="text-[11px] text-slate-400">Every rename and move operation produces an atomic reverse rollback script</span>
              </div>
              <input
                type="checkbox"
                defaultChecked
                disabled
                className="rounded bg-slate-900 border-slate-700 text-emerald-500 w-4 h-4"
              />
            </div>
          </div>
        </div>

        {/* 4. Diagnostic Health Checks Suite */}
        <DiagnosticHealthCheck />

        {/* 5. Real-Time Diagnostic & Developer Console */}
        <DiagnosticConsole />
      </div>
    </div>
  );
};
