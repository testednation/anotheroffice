import React from 'react';
import { Bookmark, BookOpen, Compass, MessageSquare, Scale } from 'lucide-react';
import { ActiveTab } from './TopBar';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  compareCount: number;
  shortlistCount: number;
  onOpenFeedback: () => void;
  simpleMode?: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  compareCount,
  shortlistCount,
  onOpenFeedback,
  simpleMode = false,
}) => {
  const items: {
    id: ActiveTab;
    label: string;
    count?: number;
    Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  }[] = [
    { id: 'directory', label: simpleMode ? 'Apps' : 'Directory', Icon: Compass },
    { id: 'compare', label: 'Compare', count: compareCount, Icon: Scale },
    { id: 'shortlist', label: simpleMode ? 'Saved' : 'Shortlist', count: shortlistCount, Icon: Bookmark },
    { id: 'licenses', label: simpleMode ? 'Safety' : 'Licenses', Icon: BookOpen },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
    >
      <div className="grid grid-cols-5 h-14">
        {items.map(({ id, label, count, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center min-h-[44px] gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400 active:text-slate-900 dark:active:text-white'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 inset-x-3 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-b"
                />
              )}
              <Icon className="w-5 h-5 shrink-0" aria-hidden={true} />
              <span className="text-[10px] font-medium leading-none tracking-tight whitespace-nowrap tabular-nums">
                {count && count > 0 ? `${label} (${count})` : label}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenFeedback}
          className="relative flex flex-col items-center justify-center min-h-[44px] gap-1 text-slate-500 dark:text-slate-400 active:text-slate-900 dark:active:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
        >
          <MessageSquare className="w-5 h-5 shrink-0" aria-hidden={true} />
          <span className="text-[10px] font-medium leading-none tracking-tight whitespace-nowrap">
            Feedback
          </span>
        </button>
      </div>
    </nav>
  );
};
