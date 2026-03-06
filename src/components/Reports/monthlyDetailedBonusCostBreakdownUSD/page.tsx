import MonthlyDetailedBonusCostBreakdownUSDTable from '@/components/Tables/Reports/MonthlyDetailedBonusCostBreakdownUSDTable';
import {
    fetchMonthlyDetailedBonusCostBreakdownUSD,
    MonthlyDetailedBonusCostBreakdownUSDFilters,
    MonthlyDetailedBonusCostBreakdownUSDResponse,
} from '@/data/api/Reports/monthlyDetailedBonusCostBreakdownUSD';
import { useState } from 'react';
import Filters from './components/Filters';
import Header from './components/Header';

export const defaultMonthlyDetailedBonusCostBreakdownUSDFilter: MonthlyDetailedBonusCostBreakdownUSDFilters =
    {
        month: undefined,
        year: undefined,
    };
const defaultReports: MonthlyDetailedBonusCostBreakdownUSDResponse = {
    data: [],
    total_bonus_costs: 0,
    total_bonus_percentage: 0,
};

export default function MonthlyDetailedBonusCostBreakdownUSDPage() {
    const [reports, setReports] =
        useState<MonthlyDetailedBonusCostBreakdownUSDResponse>(defaultReports);
    const [filters, setFilters] = useState<MonthlyDetailedBonusCostBreakdownUSDFilters>(
        defaultMonthlyDetailedBonusCostBreakdownUSDFilter,
    );
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleFiltersChange = (updatedFilters: MonthlyDetailedBonusCostBreakdownUSDFilters) => {
        setFilters(updatedFilters);
    };

    const handleReset = () => {
        setFilters(defaultMonthlyDetailedBonusCostBreakdownUSDFilter);
        setReports(defaultReports);
    };

    const handleGenerate = async () => {
        if (!filters.month || !filters.year) return;

        setLoading(true);
        setError(null);
        try {
            const res = await fetchMonthlyDetailedBonusCostBreakdownUSD({
                month: filters.month,
                year: filters.year,
            });

            setReports(res);
        } catch (err) {
            if (!(err instanceof Error)) return;
            setError(err.message);
            console.error('Error fetching report:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        setError(null);
    };

    if (error)
        return (
            <div className="rounded-md border border-red-200 bg-red-50 p-4">
                <h3 className="font-medium text-red-800">Error Loading Report</h3>
                <p className="mt-1 text-red-600">{error}</p>
                <button
                    onClick={handleRefresh}
                    className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                >
                    Retry
                </button>
            </div>
        );

    return (
        <div className="w-full">
            <div className="space-y-4 px-8 py-6">
                <Header
                    title="Monthly Detailed Bonus Cost Breakdown (USD)"
                    subtitle="Generate detailed reports on bonus expenditure by type and period."
                />

                <Filters
                    filters={filters}
                    onFiltersChange={handleFiltersChange}
                    onGenerate={handleGenerate}
                    onReset={handleReset}
                    loading={loading}
                />

                <MonthlyDetailedBonusCostBreakdownUSDTable reports={reports} loading={loading} />
            </div>
        </div>
    );
}
