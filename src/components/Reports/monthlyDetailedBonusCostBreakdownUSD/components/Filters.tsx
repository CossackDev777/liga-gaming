import { DropdownFilter } from '@/components/Sheet/FilterComponents';
import { MonthlyDetailedBonusCostBreakdownUSDFilters } from '@/data/api/Reports/monthlyDetailedBonusCostBreakdownUSD';
import { FileText, RefreshCcw } from 'lucide-react';
import Exports from './Exports';

interface FiltersProps {
    filters: MonthlyDetailedBonusCostBreakdownUSDFilters;
    onFiltersChange: (filters: MonthlyDetailedBonusCostBreakdownUSDFilters) => void;
    onGenerate: () => void;
    onReset: () => void;
    loading: boolean;
}

export default function Filters({
    filters,
    onFiltersChange,
    onGenerate,
    onReset,
    loading,
}: FiltersProps) {
    const optionsMonths = Array.from({ length: 12 }, (_, i) => {
        const monthName = new Date(0, i).toLocaleString('default', { month: 'long' });
        const monthValue = (i + 1).toString();
        return { label: monthName, value: monthValue };
    });

    const currentYear = new Date().getFullYear();
    const optionsYears = Array.from({ length: 5 }, (_, i) => {
        const year = currentYear - i;
        return { label: year.toString(), value: year.toString() };
    });

    const updateFilters = (updatedFields: Partial<MonthlyDetailedBonusCostBreakdownUSDFilters>) => {
        onFiltersChange({
            ...filters,
            ...updatedFields,
        });
    };

    const canGenerate = filters.month && filters.year;

    return (
        <div className="space-y-5 rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-2">
                    <FileText className="text-primary h-6 w-6" />
                    <span className="text-sm font-medium text-gray-900">Report Filter</span>
                </div>

                <Exports filters={filters} disabled={!canGenerate || loading} />
            </div>

            <div className="flex items-end justify-between gap-11">
                <div className="flex gap-3">
                    <DropdownFilter
                        title="Month<span class='text-red-500'>*</span>"
                        options={optionsMonths}
                        selectedValue={filters.month}
                        onChange={(value: string | undefined) =>
                            updateFilters({
                                month: value ?? '',
                            })
                        }
                    />
                    <DropdownFilter
                        title="Year<span class='text-red-500'>*</span>"
                        options={optionsYears}
                        selectedValue={filters.year}
                        onChange={(value: string | undefined) =>
                            updateFilters({
                                year: value ?? '',
                            })
                        }
                    />
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={onGenerate}
                        disabled={!canGenerate || loading}
                        className="inline-flex items-center justify-center rounded-lg bg-[#2463EB] px-6 py-2.5 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? 'Generating...' : 'Generate Report'}
                    </button>
                    <button
                        onClick={onReset}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#2463EB] bg-transparent px-4 py-2.5 text-[#2463EB] transition-colors hover:bg-blue-50"
                    >
                        <RefreshCcw className="h-4 w-4 text-[#2463EB]" />
                        <span>Reset</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
