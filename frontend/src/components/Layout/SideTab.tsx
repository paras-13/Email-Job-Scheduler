import React from 'react';
import { GoClock } from "react-icons/go";
import { LuSend } from "react-icons/lu";

interface SideTabProps {
  activeTab: 'scheduled' | 'sent';
  counts: {
    scheduled: number;
    sent: number;
  };
  onTabChange: (tab: 'scheduled' | 'sent') => void;
}

const SideTab: React.FC<SideTabProps> = ({ activeTab, counts, onTabChange }) => {
  const tabs = [
    {
      key: 'scheduled' as const,
      label: 'Scheduled',
      icon: GoClock,
      count: counts.scheduled,
      color: 'text-blue-600 bg-blue-50 hover:bg-blue-100',
      activeColor: 'bg-blue-100 text-blue-800'
    },
    {
      key: 'sent' as const,
      label: 'Sent',
      icon: LuSend,
      count: counts.sent,
      color: 'text-green-600 bg-green-50 hover:bg-green-100',
      activeColor: 'bg-green-100 text-green-800'
    }
  ];

  return (
    <div className="mt-4 mx-2 space-y-2">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`
              w-full flex justify-between items-center px-3 py-2 rounded-lg text-sm font-medium transition-all
              ${activeTab === tab.key
                ? tab.activeColor
                : tab.color
              }
            `}
          >
            <div className="flex items-center gap-3">
              <Icon className="text-lg" />
              <span>{tab.label}</span>
            </div>
            <span className={`
              px-2 py-1 rounded-full text-xs font-semibold min-w-[20px] text-center
              ${activeTab === tab.key
                ? 'bg-white bg-opacity-50'
                : 'bg-white bg-opacity-70'
              }
            `}>
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default SideTab