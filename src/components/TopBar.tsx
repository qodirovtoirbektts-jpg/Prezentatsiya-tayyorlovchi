import React from 'react';
import { Download } from 'lucide-react';

export type WorkspaceTab = 'create' | 'templates' | 'edit';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onStartPresentation: () => void;
  onExportPptx: () => void;
  isExporting: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onStartPresentation,
  onExportPptx,
  isExporting,
}) => {
  return (
    <header className="no-print h-14 px-4 sm:px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-8 shrink-0">
      <button
        type="button"
        onClick={() => onSelectTab('create')}
        className="text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        Taqdimot Studio
      </button>

      <nav aria-label="Asosiy bo'limlar" className="hidden md:flex items-center gap-6">
        <button
          type="button"
          onClick={() => onSelectTab('create')}
          className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
            activeTab === 'create'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Mavzu yaratish
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('templates')}
          className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
            activeTab === 'templates'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Shablonlar
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('edit')}
          className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
            activeTab === 'edit'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          Tahrirlash
        </button>
        <button
          type="button"
          onClick={onStartPresentation}
          className="py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors"
        >
          Namoyish
        </button>
      </nav>

      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onExportPptx}
          disabled={isExporting}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isExporting ? 'Yuklanmoqda...' : 'PPTX yuklab olish'}</span>
        </button>
      </div>
    </header>
  );
};
