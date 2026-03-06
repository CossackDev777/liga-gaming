import {
    CurrencyBreakdownTable,
    GrandTotalTable,
} from '@/components/Tables/Reports/DailyNGRMultiCurrencyReportTable';
import { DailyNGRBreakdownResponse } from '@/data/api/Reports/dailyNGRBreakdownTable';

interface DailyNGRBreakdownTablesProps {
    data: DailyNGRBreakdownResponse | null;
    loading: boolean;
}

export default function DailyNGRBreakdownTables({ data, loading }: DailyNGRBreakdownTablesProps) {
    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading reports...</p>
            </div>
        );
    }

    if (!data || Object.keys(data.currency).length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No reports found.</p>
            </div>
        );
    }

    const currencies = Object.keys(data.currency);

    return (
        <div className="space-y-6">
            {currencies.map((currency) => (
                <CurrencyBreakdownTable
                    key={currency}
                    currency={currency}
                    data={data.currency[currency]}
                    loading={loading}
                />
            ))}

            <GrandTotalTable data={data.grand_total} loading={loading} />
        </div>
    );
}
