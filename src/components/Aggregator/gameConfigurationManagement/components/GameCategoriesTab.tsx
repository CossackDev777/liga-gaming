'use client';

import React from 'react';
import { Checkbox } from 'primereact/checkbox';
import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from '@/components/ui/select';
import { GameCategory, featuredPositionOptions } from '@/data/api/Aggregator/gameConfigurationApi';

interface GameCategoriesTabProps {
    categories: GameCategory[];
    onCategoryChange: (
        categoryId: string,
        field: 'is_active' | 'selected_level',
        value: boolean | string | null,
    ) => void;
}

const GameCategoriesTab: React.FC<GameCategoriesTabProps> = ({ categories, onCategoryChange }) => {
    if (categories.length === 0) {
        return (
            <div className="flex h-40 items-center justify-center">
                <span className="text-[#757575]">No game categories found.</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col">
            {categories.map((category, index) => (
                <div
                    key={category.tenant_category_config_id}
                    className={`flex items-center justify-between self-stretch bg-white p-5 ${
                        index === 0 ? 'rounded-t-[10px]' : ''
                    } ${index !== categories.length - 1 ? 'border-b border-[#E0E0E0]' : ''}`}
                >
                    <div className="flex items-center gap-3">
                        <Checkbox
                            inputId={`category-${category.tenant_category_config_id}`}
                            checked={category.is_active}
                            onChange={(e) =>
                                onCategoryChange(
                                    category.tenant_category_config_id,
                                    'is_active',
                                    e.checked ?? false,
                                )
                            }
                        />
                        <label
                            htmlFor={`category-${category.tenant_category_config_id}`}
                            className="cursor-pointer text-base font-semibold text-black"
                        >
                            {category.category_name}
                        </label>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-sm font-normal text-[#424242]">
                            Featured Position:
                        </span>
                        <Select
                            value={category.selected_level || 'none'}
                            onValueChange={(value) =>
                                onCategoryChange(
                                    category.tenant_category_config_id,
                                    'selected_level',
                                    value === 'none' ? null : value,
                                )
                            }
                            disabled={!category.is_active}
                        >
                            <SelectTrigger
                                className={`flex h-8 w-[120px] items-center gap-3 rounded-[5px] border-none bg-[#F5F5F5] px-[11px] py-0.5 text-sm font-normal text-[#212121] shadow-none focus:ring-0 ${
                                    !category.is_active ? 'cursor-not-allowed opacity-50' : ''
                                }`}
                            >
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent className="border-none bg-white shadow-md">
                                {featuredPositionOptions.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                        className="text-sm font-normal text-[#212121]"
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default GameCategoriesTab;
