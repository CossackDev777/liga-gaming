'use client';

import type { DailyNGRBreakdownResponse } from '@/data/api/Reports/dailyNGRBreakdownTable';
import { fetchDailyNGRBreakdown } from '@/data/api/Reports/dailyNGRBreakdownTable';
import { useEffect, useState } from 'react';
import Filters, {
    DailyNGRBreakdownFilters,
    defaultDailyNGRBreakdownFilters,
} from './components/Filters';
import Header from './components/Header';
import DailyNGRBreakdownTables from './components/Tables';

export default function DailyNGRBreakdownPage() {
    const [data, setData] = useState<DailyNGRBreakdownResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState<DailyNGRBreakdownFilters>(
        defaultDailyNGRBreakdownFilters,
    );

    const [refreshCounter, setRefreshCounter] = useState(0);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                setError(null);
                const res = await fetchDailyNGRBreakdown({
                    startDate: filters.dateFrom,
                    endDate: filters.dateTo,
                });
                setData(res);
            } catch (err) {
                console.error('Error fetching Daily NGR Breakdown:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch report');
            } finally {
                setLoading(false);
            }
        };

        load();
    }, [filters, refreshCounter]);

    const handleFiltersChange = (newFilters: DailyNGRBreakdownFilters) => {
        setFilters(newFilters);
    };

    const handleReset = () => {
        setFilters(defaultDailyNGRBreakdownFilters);
    };

    const handleRefresh = () => {
        setRefreshCounter((count) => count + 1);
    };

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Daily NGR Report</h3>
                    <p className="mt-1 text-red-600">{error}</p>
                    <button
                        onClick={handleRefresh}
                        className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full space-y-4 px-8 py-6">
            <Header title="Daily NGR Multi-Currency Report" />

            <Filters
                filters={filters}
                onFiltersChange={handleFiltersChange}
                onReset={handleReset}
            />

            <DailyNGRBreakdownTables data={data} loading={loading} />
        </div>
    );
}
