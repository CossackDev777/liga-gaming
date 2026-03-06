'use client';

import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';

type ViewOption = {
    key: string;
    label: string;
};

export default function ViewColumnOption({
    options,
    checkedItems,
    onToggle,
    disabledItems = {},
    setShowDropdown,
    position,
}: {
    options: ViewOption[];
    checkedItems: Record<string, boolean>;
    onToggle: (key: string) => void;
    disabledItems?: Record<string, boolean>;
    setShowDropdown?: () => void;
    position?: { top: number; right: number };
}) {
    const t = useTranslations('Components.ViewOption');

    const positionStyle = position
        ? { position: 'fixed' as const, top: position.top, right: position.right, zIndex: 9999 }
        : {
              position: 'absolute' as const,
              top: '100%',
              right: 0,
              marginTop: '0.5rem',
              zIndex: 9999,
          };

    return (
        <div
            className="w-[270px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl"
            style={positionStyle}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-4 pb-2">
                <h2 className="text-lg font-medium text-[#212121]">{t('title')}</h2>
                <span
                    className="cursor-pointer text-lg font-medium text-blue-500"
                    onClick={setShowDropdown}
                >
                    Save
                </span>
            </div>

            {/* Divider */}
            <div className="mx-6 h-px bg-[#e0e0e0]"></div>

            {/* Options List */}
            <div className="space-y-4 px-6 py-4">
                {options.map((option) => {
                    const isDisabled = disabledItems[option.key] || false;
                    return (
                        <div
                            key={option.key}
                            className="flex h-[30px] items-center justify-between py-2.5 pr-[10px] pl-[15px]"
                        >
                            <label
                                htmlFor={option.key}
                                className={`cursor-pointer text-start text-sm ${isDisabled ? 'text-gray-400' : 'text-[#212121]'}`}
                            >
                                {option.label}
                            </label>
                            <div
                                className={`flex h-5 w-5 items-center justify-center rounded border-2 transition-colors ${
                                    isDisabled
                                        ? 'cursor-not-allowed border-gray-300 bg-gray-100'
                                        : checkedItems[option.key]
                                          ? 'cursor-pointer border-[#2463eb] bg-[#2463eb]'
                                          : 'cursor-pointer border-[#e0e0e0] bg-[#fafafa] hover:border-[#2463eb]'
                                }`}
                                onClick={() => !isDisabled && onToggle(option.key)}
                            >
                                {checkedItems[option.key] && (
                                    <Check
                                        className={`h-3 w-3 stroke-[3] ${isDisabled ? 'text-gray-400' : 'text-white'}`}
                                    />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
