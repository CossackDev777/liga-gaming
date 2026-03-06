import {
    MonthlyDetailedBonusCostBreakdownUSD,
    MonthlyDetailedBonusCostBreakdownUSDResponse,
} from '@/data/api/Reports/monthlyDetailedBonusCostBreakdownUSD';
import { formatAmount } from '@/utils/formatters';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';

interface MonthlyDetailedBonusCostBreakdownUSDTableProps {
    reports: MonthlyDetailedBonusCostBreakdownUSDResponse;
    loading: boolean;
}

export default function MonthlyDetailedBonusCostBreakdownUSDTable({
    reports,
    loading,
}: MonthlyDetailedBonusCostBreakdownUSDTableProps) {
    const renderBonusType = (row: MonthlyDetailedBonusCostBreakdownUSD) => {
        return <span className="text-sm text-gray-900">{row.bonus_type}</span>;
    };
    const renderAmountUSD = (row: MonthlyDetailedBonusCostBreakdownUSD) => {
        return <span className="text-sm text-gray-900">{formatAmount(row.amount_usd, 'USD')}</span>;
    };
    const renderPercentageOfTotalBonusCost = (row: MonthlyDetailedBonusCostBreakdownUSD) => {
        return <span className="text-sm text-gray-900">{row.percentage_of_total}%</span>;
    };
    const renderTextRow = (text: string | number) => (
        <span className="text-sm text-gray-900">{text}</span>
    );

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading reports...</p>
            </div>
        );
    }

    if (reports.data.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No reports found.</p>
            </div>
        );
    }

    return (
        <DataTable
            value={reports.data}
            loading={loading}
            className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
            emptyMessage={loading ? 'Loading report...' : 'No reports found.'}
        >
            <Column
                header="Bonus Type"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px] bg-white"
                body={renderBonusType}
                footer={() => renderTextRow('Total Bonus Costs')}
                footerClassName="py-[15px] bg-gray-200"
            />
            <Column
                header="Amount (USD)"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px] bg-white"
                body={renderAmountUSD}
                footer={() => renderTextRow(formatAmount(reports.total_bonus_costs, 'USD'))}
                footerClassName="py-[15px] bg-gray-200"
            />
            <Column
                header="% of Total Bonus Cost"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px] bg-white"
                body={renderPercentageOfTotalBonusCost}
                footer={() => renderTextRow(formatNumber(reports.total_bonus_percentage) + '%')}
                footerClassName="py-[15px] bg-gray-200"
            />
        </DataTable>
    );
}
