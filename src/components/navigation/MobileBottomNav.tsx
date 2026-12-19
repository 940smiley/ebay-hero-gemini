import React from 'react';
import { useApp } from '../../context/AppContext.tsx';
import { 
  LayoutDashboard, 
  ScanSearch, 
  Layers, 
  ShoppingBag, 
  Menu,
  Plus,
  Sparkles
} from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    items, 
    itemGroups, 
    setIsMobileMenuOpen, 
    openDrivePickerForImport 
  } = useApp();

  const pendingCount = items.filter(i => i.status === 'pending').length;
  const ebayCount = items.filter(i => i.ebayDraft).length;

  return (
    <nav 
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/90 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 px-2 md:hidden flex items-center justify-around shadow-2xl"
    >
      {/* 1. Dashboard */}
      <button
        onClick={() => setActiveTab('dashboard')}
        className={`flex flex-col items-center justify-center min-w-[56px] min-h-[48px] py-1 px-2 rounded-xl transition-all cursor-pointer ${
          activeTab === 'dashboard'
            ? 'text-amber-400 font-bold'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <LayoutDashboard className={`w-5 h-5 transition-transform ${activeTab === 'dashboard' ? 'scale-110' : ''}`} />
        <span className="text-[10px] mt-1 tracking-tight">Home</span>
      </button>

      {/* 2. Batch Analyzer */}
      <button
        onClick={() => setActiveTab('analyzer')}
        className={`flex flex-col items-center justify-center min-w-[56px] min-h-[48px] py-1 px-2 rounded-xl transition-all cursor-pointer relative ${
          activeTab === 'analyzer'
            ? 'text-amber-400 font-bold'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <div className="relative">
          <ScanSearch className={`w-5 h-5 transition-transform ${activeTab === 'analyzer' ? 'scale-110' : ''}`} />
          {pendingCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-amber-500 text-slate-950 text-[9px] font-extrabold px-1 rounded-full animate-pulse">
              {pendingCount}
            </span>
          )}
        </div>
        <span className="text-[10px] mt-1 tracking-tight">Scan</span>
      </button>

      {/* Center Action: Snap / Add Photos */}
      <button
        onClick={openDrivePickerForImport}
        aria-label="Add Photos or Take Picture"
        className="flex flex-col items-center justify-center -mt-4 bg-gradient-to-tr from-amber-500 via-amber-400 to-rose-500 text-slate-950 w-12 h-12 rounded-full shadow-lg shadow-amber-500/30 border-2 border-slate-950 active:scale-95 transition-transform cursor-pointer"
        title="Add Photos or Camera Snap"
      >
        <Plus className="w-6 h-6 stroke-[3]" />
      </button>

      {/* 4. eBay Studio */}
      <button
        onClick={() => setActiveTab('ebay-studio')}
        className={`flex flex-col items-center justify-center min-w-[56px] min-h-[48px] py-1 px-2 rounded-xl transition-all cursor-pointer relative ${
          activeTab === 'ebay-studio'
            ? 'text-amber-400 font-bold'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        <div className="relative">
          <ShoppingBag className={`w-5 h-5 transition-transform ${activeTab === 'ebay-studio' ? 'scale-110' : ''}`} />
          {ebayCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-blue-500 text-white text-[9px] font-extrabold px-1 rounded-full">
              {ebayCount}
            </span>
          )}
        </div>
        <span className="text-[10px] mt-1 tracking-tight">eBay</span>
      </button>

      {/* 5. More / Drawer Trigger */}
      <button
        onClick={() => setIsMobileMenuOpen(true)}
        className="flex flex-col items-center justify-center min-w-[56px] min-h-[48px] py-1 px-2 rounded-xl text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
      >
        <Menu className="w-5 h-5" />
        <span className="text-[10px] mt-1 tracking-tight">Menu</span>
      </button>
    </nav>
  );
};
