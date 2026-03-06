'use client';

import {
    ExportDailyGameRTPProviderPerformanceParams,
    exportDailyGameRTPProviderPerformance,
} from '@/data/api/Reports/dailyGameRTPProviderPerformanceTable';
import { Download } from 'lucide-react';
import { useState } from 'react';

interface ExportsProps {
    filters: Omit<ExportDailyGameRTPProviderPerformanceParams, 'format'>;
}

export default function Exports({ filters }: ExportsProps) {
    const [exporting, setExporting] = useState<'excel' | 'csv' | null>(null);

    const handleExport = async (format: 'excel' | 'csv') => {
        try {
            setExporting(format);
            await exportDailyGameRTPProviderPerformance({
                startDate: filters.startDate,
                endDate: filters.endDate,
                search: filters.search,
                gameCategories: filters.gameCategories,
                format,
            });
        } catch (error) {
            console.error(`Failed to export ${format}:`, error);
        } finally {
            setExporting(null);
        }
    };

    return (
        <div className="flex justify-end gap-3.5">
            <button
                onClick={() => handleExport('excel')}
                disabled={exporting !== null}
                className="flex h-[45px] items-center justify-center gap-2.5 rounded-[10px] bg-[#007AFF]/15 px-5 transition-colors hover:bg-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <Download className="h-4 w-4 shrink-0 text-[#2463EB]" />
                <span className="text-[#2463EB]">
                    {exporting === 'excel' ? 'Exporting...' : 'Export Excel'}
                </span>
            </button>

            <button
                onClick={() => handleExport('csv')}
                disabled={exporting !== null}
                className="flex h-[45px] items-center justify-center gap-2.5 rounded-[10px] bg-[#007AFF]/15 px-5 transition-colors hover:bg-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <Download className="h-4 w-4 shrink-0 text-[#2463EB]" />
                <span className="text-[#2463EB]">
                    {exporting === 'csv' ? 'Exporting...' : 'Export CSV'}
                </span>
            </button>
        </div>
    );
}
