import React from 'react';

export default function SubTabBar({ tabs, activeTab, onChange }) {
  return (
    <div
      className="no-print sticky top-14 z-20 shadow-xs"
      style={{ backgroundColor: 'var(--primary)' }}
    >
      <div className="mx-auto flex max-w-md items-center gap-1.5 overflow-x-auto px-3 py-2 no-scrollbar md:max-w-3xl md:px-5 lg:max-w-5xl">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
                isActive
                  ? 'bg-white text-[var(--primary)] shadow-sm'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              {Icon && <Icon className="h-4 w-4 shrink-0" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
