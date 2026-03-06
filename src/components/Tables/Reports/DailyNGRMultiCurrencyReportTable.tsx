'use client';

import type { CurrencyBreakdown, GrandTotal } from '@/data/api/Reports/dailyNGRBreakdownTable';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';

// ============================================
// Currency Breakdown Table
// ============================================

interface CurrencyBreakdownTableProps {
    currency: string;
    data: CurrencyBreakdown;
    loading: boolean;
}

interface CurrencyBreakdownRow {
    report_date: string;
    ggr: number;
    bonus_costs: number;
    affiliate_commissions: number;
    other_costs: number;
    ngr: number;
    isSubtotal?: boolean;
}

export function CurrencyBreakdownTable({ currency, data, loading }: CurrencyBreakdownTableProps) {
    const tableData: CurrencyBreakdownRow[] = data
        ? [
              ...data.content,
              {
                  report_date: 'Subtotal',
                  ggr: data.sub_total_ggr,
                  bonus_costs: data.sub_total_bonus_costs,
                  affiliate_commissions: data.sub_total_affiliate_commissions,
                  other_costs: data.sub_total_other_costs,
                  ngr: data.sub_total_ngr,
                  isSubtotal: true,
              },
          ]
        : [];

    const renderDateLocal = (row: CurrencyBreakdownRow) => {
        return (
            <span className={`text-sm ${row.isSubtotal ? 'font-semibold' : 'text-gray-900'}`}>
                {row.report_date}
            </span>
        );
    };

    const renderGGR = (row: CurrencyBreakdownRow) => {
        const value = row.isSubtotal ? `$ ${formatNumber(row.ggr)}` : formatNumber(row.ggr);
        return (
            <span className={`text-sm ${row.isSubtotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    const renderBonusCosts = (row: CurrencyBreakdownRow) => {
        const value = row.isSubtotal
            ? `$ ${formatNumber(row.bonus_costs)}`
            : formatNumber(row.bonus_costs);
        return (
            <span className={`text-sm ${row.isSubtotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    const renderAffiliateCommissions = (row: CurrencyBreakdownRow) => {
        const value = row.isSubtotal
            ? `$ ${formatNumber(row.affiliate_commissions)}`
            : formatNumber(row.affiliate_commissions);
        return (
            <span className={`text-sm ${row.isSubtotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    const renderOtherCosts = (row: CurrencyBreakdownRow) => {
        const value = row.isSubtotal
            ? `$ ${formatNumber(row.other_costs)}`
            : formatNumber(row.other_costs);
        return (
            <span className={`text-sm ${row.isSubtotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    const renderNGR = (row: CurrencyBreakdownRow) => {
        const value = row.isSubtotal ? `$ ${formatNumber(row.ngr)}` : formatNumber(row.ngr);
        return (
            <span className={`text-sm ${row.isSubtotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    return (
        <div className="mt-4">
            <p className="mb-2 text-lg font-medium">{currency} Breakdown</p>
            <DataTable
                value={tableData}
                loading={loading}
                rowClassName={(row) =>
                    `h-14 border-b ${(row as CurrencyBreakdownRow).isSubtotal ? 'bg-gray-50' : ''}`
                }
                className="custom-td-padding overflow-hidden rounded-[15px]"
                emptyMessage={loading ? 'Loading...' : 'No data found.'}
            >
                <Column
                    header="Date Local"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderDateLocal}
                />
                <Column
                    header="GGR"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderGGR}
                />
                <Column
                    header="Bonus Costs"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderBonusCosts}
                />
                <Column
                    header="Affiliate Commissions"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderAffiliateCommissions}
                />
                <Column
                    header="Other Costs"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderOtherCosts}
                />
                <Column
                    header="NGR"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderNGR}
                />
            </DataTable>
        </div>
    );
}

// ============================================
// Grand Total Table
// ============================================

interface GrandTotalTableProps {
    data: GrandTotal | undefined;
    loading: boolean;
}

interface GrandTotalRow {
    currency: string;
    ggr: number;
    bonus_costs: number;
    affiliate_commissions: number;
    other_costs: number;
    ngr: number;
    isTotal?: boolean;
}

export function GrandTotalTable({ data, loading }: GrandTotalTableProps) {
    const tableData: GrandTotalRow[] = data
        ? [
              ...data.data,
              {
                  currency: 'Total',
                  ggr: data.total_ggr,
                  bonus_costs: data.total_bonus_costs,
                  affiliate_commissions: data.total_affiliate_commissions,
                  other_costs: data.total_other_costs,
                  ngr: data.total_ngr,
                  isTotal: true,
              },
          ]
        : [];

    const renderCurrency = (row: GrandTotalRow) => {
        return (
            <span className={`text-sm ${row.isTotal ? 'font-semibold' : 'text-gray-900'}`}>
                {row.currency}
            </span>
        );
    };

    const renderGGR = (row: GrandTotalRow) => {
        const value = row.isTotal ? `$ ${formatNumber(row.ggr)}` : formatNumber(row.ggr);
        return (
            <span className={`text-sm ${row.isTotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    const renderBonusCosts = (row: GrandTotalRow) => {
        const value = row.isTotal
            ? `$ ${formatNumber(row.bonus_costs)}`
            : formatNumber(row.bonus_costs);
        return (
            <span className={`text-sm ${row.isTotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    const renderAffiliateCommissions = (row: GrandTotalRow) => {
        const value = row.isTotal
            ? `$ ${formatNumber(row.affiliate_commissions)}`
            : formatNumber(row.affiliate_commissions);
        return (
            <span className={`text-sm ${row.isTotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    const renderOtherCosts = (row: GrandTotalRow) => {
        const value = row.isTotal
            ? `$ ${formatNumber(row.other_costs)}`
            : formatNumber(row.other_costs);
        return (
            <span className={`text-sm ${row.isTotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    const renderNGR = (row: GrandTotalRow) => {
        const value = row.isTotal ? `$ ${formatNumber(row.ngr)}` : formatNumber(row.ngr);
        return (
            <span className={`text-sm ${row.isTotal ? 'font-semibold' : 'text-gray-900'}`}>
                {value}
            </span>
        );
    };

    return (
        <div className="mt-4">
            <p className="mb-2 text-lg font-medium">Grand Total (All currency convert to USD)</p>
            <DataTable
                value={tableData}
                loading={loading}
                rowClassName={(row) =>
                    `h-14 border-b ${(row as GrandTotalRow).isTotal ? 'bg-gray-50' : ''}`
                }
                className="custom-td-padding overflow-hidden rounded-[15px]"
                emptyMessage={loading ? 'Loading...' : 'No data found.'}
            >
                <Column
                    header="Currency"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderCurrency}
                />
                <Column
                    header="GGR"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderGGR}
                />
                <Column
                    header="Bonus Costs"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderBonusCosts}
                />
                <Column
                    header="Affiliate Commissions"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderAffiliateCommissions}
                />
                <Column
                    header="Other Costs"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderOtherCosts}
                />
                <Column
                    header="NGR"
                    headerClassName="py-[15px] bg-[#F5F7FA]"
                    bodyClassName="py-[15px]"
                    body={renderNGR}
                />
            </DataTable>
        </div>
    );
}
