import { CashRebateBackTransactionReviewFilters } from '@/components/Sheet/reports/cashRebateBackTransactionReviewFilterPanel';
import { exportCashRebateBackTransactionReview } from '@/data/api/Reports/cashRebateBackTransactionReviewTable';
import { Download } from 'lucide-react';
import { useState } from 'react';

interface ExportsProps {
    filters: CashRebateBackTransactionReviewFilters;
}

export default function Exports({ filters }: ExportsProps) {
    const [exporting, setExporting] = useState<'csv' | 'excel' | null>(null);

    const handleExport = async (format: 'csv' | 'excel') => {
        try {
            setExporting(format);
            await exportCashRebateBackTransactionReview({
                startDate: filters.startDate,
                endDate: filters.endDate,
                username: filters.userName,
                format,
            });
        } catch (error) {
            console.error(`Error exporting ${format}:`, error);
        } finally {
            setExporting(null);
        }
    };

    return (
        <div className="flex justify-end gap-3.5">
            <button
                className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] bg-[#007AFF]/15 px-5 transition-colors hover:bg-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => handleExport('excel')}
                disabled={exporting !== null}
            >
                <Download className="h-4 w-4 text-[#2463EB]" />
                <span className="text-[#2463EB]">
                    {exporting === 'excel' ? 'Exporting...' : 'Export Excel'}
                </span>
            </button>
            <button
                className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] bg-[#007AFF]/15 px-5 transition-colors hover:bg-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => handleExport('csv')}
                disabled={exporting !== null}
            >
                <Download className="h-4 w-4 text-[#2463EB]" />
                <span className="text-[#2463EB]">
                    {exporting === 'csv' ? 'Exporting...' : 'Export CSV'}
                </span>
            </button>
        </div>
    );
}
