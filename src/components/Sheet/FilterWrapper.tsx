'use client';

import { Search } from 'lucide-react';
import { Button as PrimeButton } from 'primereact/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useTranslations } from 'next-intl';

export interface BaseFilterState {
    searchTerm?: string;
    [key: string]:
        | string
        | number
        | boolean
        | Record<string, boolean>
        | Record<string, number | null>
        | Date
        | string[]
        | null
        | undefined;
}
export interface FilterWrapperProps<T extends BaseFilterState> {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onFiltersChange: (filters: T) => void;
    currentFilters: T;
    defaultFilters: T;
    title: string;
    subtitle?: string;
    children: React.ReactNode;
    width?: string;
    hideSearch?: boolean;
}

export default function FilterWrapper<T extends BaseFilterState>({
    isOpen,
    onOpenChange,
    onFiltersChange,
    currentFilters,
    defaultFilters,
    title,
    subtitle,
    children,
    width = 'w-[540px]',
    hideSearch = false,
}: FilterWrapperProps<T>) {
    const t = useTranslations('FilterWrapper');

    const updateFilters = (newPartial: Partial<T>) => {
        const newFilters = { ...currentFilters, ...newPartial };
        onFiltersChange(newFilters);
    };

    const handleClear = () => {
        onFiltersChange(defaultFilters);
    };

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent className={`${width} flex flex-col p-0`}>
                <SheetHeader className="mb-4 px-6 pt-6">
                    <SheetTitle className="text-xl font-semibold text-gray-900">{title}</SheetTitle>
                    {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
                </SheetHeader>

                {!hideSearch && (
                    <div className="relative px-6">
                        <Search className="absolute top-1/2 left-9 h-4 w-4 -translate-y-1/2 border-gray-200 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Search filter"
                            value={currentFilters.searchTerm || ''}
                            onChange={(e) =>
                                updateFilters({ searchTerm: e.target.value } as Partial<T>)
                            }
                            className="pl-10"
                        />
                    </div>
                )}

                <div className="flex-1 space-y-6 overflow-y-auto px-4 py-4">
                    <Separator className="border-t border-gray-200" />
                    {children}
                </div>

                <div className="border-t border-gray-200 bg-white px-6 py-4">
                    <div className="flex gap-2">
                        <PrimeButton
                            outlined
                            className="flex flex-1 cursor-pointer items-center justify-center rounded border border-gray-200 bg-white px-2.5 py-2"
                            onClick={() => {
                                handleClear();
                                onOpenChange(false);
                            }}
                        >
                            {t('cancelButton')}
                        </PrimeButton>
                        <PrimeButton
                            className="flex flex-1 items-center justify-center rounded bg-blue-600 px-2.5 py-2 text-white"
                            onClick={() => {
                                onFiltersChange(currentFilters);
                                onOpenChange(false);
                            }}
                        >
                            {t('applyButton')}
                        </PrimeButton>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
