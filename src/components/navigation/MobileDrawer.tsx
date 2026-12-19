import React from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { 
  X,
  LayoutDashboard, 
  ScanSearch, 
  FileDiff, 
  FolderTree, 
  ShoppingBag, 
  Trophy, 
  MessageSquareCode, 
  Terminal, 
  Database, 
  Settings,
  FolderGit2,
  HardDriveDownload,
  ShieldCheck,
  Plus,
  Boxes,
  Layers,
  Copy,
  Sparkles,
  ExternalLink,
  Camera
} from 'lucide-react';

export const MobileDrawer: React.FC = () => {
  const { 
    isMobileMenuOpen, 
    setIsMobileMenuOpen, 
    activeTab, 
    setActiveTab, 
    items, 
    itemGroups, 
    duplicateCandidates, 
    driveConfig, 
    openDrivePickerForImport,
    googleUser,
    signInWithGoogle,
    signOutWithGoogle
  } = useApp();

  if (!isMobileMenuOpen) return null;

  const navGroups = [
    {
      group: 'Core Workflows',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
        { id: 'analyzer', label: 'Batch Photo Analyzer', icon: ScanSearch, badge: items.filter(i => i.status === 'pending').length || null },
        { id: 'grouping', label: 'Item Grouping & Multi-View', icon: Layers, badge: itemGroups.length || null },
        { id: 'duplicates', label: 'Duplicate Review', icon: Copy, badge: duplicateCandidates.filter(c => c.status === 'pending').length || null },
        { id: 'rename-preview', label: 'Rename & Diff Preview', icon: FileDiff, badge: items.filter(i => i.status === 'approved').length || null },
        { id: 'folder-builder', label: 'Directory Builder', icon: FolderTree, badge: null },
        { id: 'ebay-studio', label: 'eBay Listing Studio', icon: ShoppingBag, badge: items.filter(i => i.ebayDraft).length || null },
      ] as const
    },
    {
      group: 'Collectibles & AI Intelligence',
      items: [
        { id: 'collectibles', label: 'Collectibles Vault', icon: Trophy, badge: null },
        { id: 'plugins', label: 'Specialty Plugins', icon: Boxes, badge: 'v1.0' },
        { id: 'ai-chat', label: 'Gemini Appraiser Chat', icon: MessageSquareCode, badge: 'AI' },
      ] as const
    },
    {
      group: 'Sync & Infrastructure',
      items: [
        { id: 'sync-scripts', label: 'Script & Drive Sync Hub', icon: Terminal, badge: null },
        { id: 'database-schema', label: 'Enterprise Schema (SQL)', icon: Database, badge: null },
        { id: 'settings', label: 'Settings & Local AI', icon: Settings, badge: null },
      ] as const
    }
  ];

  const handleSelectTab = (tab: any) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      {/* Backdrop */}
      <div 
        onClick={() => setIsMobileMenuOpen(false)}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
      />

      {/* Drawer Container */}
      <div className="relative w-4/5 max-w-sm bg-slate-950 border-r border-slate-800 h-full flex flex-col justify-between z-10 shadow-2xl pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]">
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-rose-500 p-0.5">
              <div className="w-full h-full bg-slate-950 rounded-[7px] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-amber-400" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white">eBay Hero</h3>
              <p className="text-[10px] text-amber-400 font-medium">Gemini Edition</p>
            </div>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close Navigation Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Add Photos action */}
        <div className="p-3 border-b border-slate-800/80">
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              openDrivePickerForImport();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 active:scale-98 text-slate-950 font-extrabold text-xs shadow-md shadow-amber-500/20 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Snap or Import Photos</span>
          </button>
        </div>

        {/* Scrollable Navigation Items */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {navGroups.map((group) => (
            <div key={group.group} className="space-y-1">
              <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                {group.group}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all cursor-pointer min-h-[44px] ${
                      isActive
                        ? 'bg-amber-500/15 text-amber-300 font-semibold border border-amber-500/30'
                        : 'text-slate-400 hover:text-slate-200 active:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== null && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          isActive
                            ? 'bg-amber-500 text-slate-950'
                            : item.badge === 'AI'
                            ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Mobile Drawer Footer with Account and Drive Status */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/40 space-y-2">
          {googleUser ? (
            <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-950/80 border border-slate-800">
              <div className="flex items-center gap-2 truncate">
                {googleUser.photoURL ? (
                  <img src={googleUser.photoURL} alt="Profile" className="w-5 h-5 rounded-full shrink-0" />
                ) : (
                  <div className="w-5 h-5 rounded-full bg-blue-600 text-[10px] flex items-center justify-center font-bold text-white shrink-0">
                    G
                  </div>
                )}
                <span className="text-slate-300 truncate text-[11px]">
                  {googleUser.displayName || googleUser.email}
                </span>
              </div>
              <button
                onClick={signOutWithGoogle}
                className="text-slate-500 hover:text-slate-300 text-xs px-2 py-1 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={signInWithGoogle}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-white hover:bg-slate-100 text-slate-800 font-medium text-xs shadow transition-all cursor-pointer"
            >
              <span>Connect Google Drive & Photos</span>
            </button>
          )}

          <div className="flex items-center justify-between text-[10px] text-slate-500 px-1">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" /> Safe Local Script Reversibility
            </span>
            <span className="text-blue-400 font-mono">
              {driveConfig.mode.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
