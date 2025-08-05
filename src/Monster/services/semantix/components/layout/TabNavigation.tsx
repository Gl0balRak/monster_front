import React from "react";

interface Tab {
  id: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
}

interface TabNavigationProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export function TabNavigation({
  tabs,
  activeTab,
  onTabChange,
}: TabNavigationProps) {
  return (
    <div className="flex h-10 w-full items-center border-b border-[#adb5bd]">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex items-center gap-2 px-3 py-2 text-base leading-6 text-[#222] transition-colors ${
            activeTab === tab.id
              ? "border-b border-[#b50102]"
              : "hover:bg-gray-50"
          }`}
        >
          <div className="h-5 w-5">{tab.icon}</div>
          <div>{tab.label}</div>
        </button>
      ))}
    </div>
  );
}
