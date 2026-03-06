"use client";

import React, { ReactNode, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface SettingsTab {
  key: string;
  label: string;
  content: ReactNode;
}

interface SettingsPageWrapperProps {
  tabs: SettingsTab[];
  defaultTab?: string;
  onBack: () => void;
  backButtonText?: string;
  title?: string; 
  className?: string;
}

export default function SettingsPageWrapper({
  tabs,
  defaultTab,
  onBack,
  backButtonText = "Back",
  title, 
  className = "",
}: SettingsPageWrapperProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.key || "");

  const TabButton = ({
    tabKey,
    label,
    isActive,
  }: {
    tabKey: string;
    label: string;
    isActive: boolean;
  }) => (
    <button
      onClick={() => setActiveTab(tabKey)}
      className={`flex-1 text-xs font-medium transition-all duration-200 relative z-10 h-7 flex items-center justify-center ${
        isActive ? "text-white" : "text-gray-700 hover:text-gray-900"
      }`}
    >
      {label}
    </button>
  );

  const activeTabContent = tabs.find(tab => tab.key === activeTab)?.content;
  const tabsWidth = tabs.length <= 2 ? "w-[370px]" : `w-[${Math.min(tabs.length * 185, 800)}px]`;

  return (
    <div className={`min-h-screen bg-white p-6 ${className}`}>
      {/* Back Button */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 p-0 h-auto"
        >
          <ArrowLeft size={20} />
          {backButtonText}
        </Button>
      </div>

      {/* Optional Title */}
      {title && (
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>
        </div>
      )}

      {/* Tabs */}
      {tabs.length > 1 && (
        <div className="mb-6">
          <div className={`relative flex ${tabsWidth} h-8 p-0.5 rounded-[9px] bg-gray-200`}>
            {/* Active tab background */}
            <div
              className="absolute bg-[#2463EB] transition-all duration-300 ease-in-out top-0.5 bottom-0.5 rounded-[7px]"
              style={{
                width: `${100 / tabs.length}%`,
                left: `${(tabs.findIndex(tab => tab.key === activeTab) * 100) / tabs.length}%`,
              }}
            />
                     
            {/* Tab buttons */}
            {tabs.map((tab) => (
              <TabButton
                key={tab.key}
                tabKey={tab.key}
                label={tab.label}
                isActive={activeTab === tab.key}
              />
            ))}
          </div>
        </div>
      )}

      {/* Tab Content */}
      <div className="w-full">
        {activeTabContent}
      </div>
    </div>
  );
}
