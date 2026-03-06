import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { ColumnGroup } from 'primereact/columngroup';
import { Row } from 'primereact/row';

export interface TenantDailyNgr {
    report_date: string;
    currency: string; // 'USD', 'THB', 'EUR', 'GBP', etc.
    // Original currency amounts
    total_bet_amount_currency: number;
    total_win_amount_currency: number;
    ggr_currency: number; // GGR = Total Bet - Total Win
    bonus_costs_currency: number; // Promotion costs
    affiliate_commissions_currency: number; // Affiliate payouts
    other_costs_currency: number; // Referral and other costs
    ngr_currency: number; // NGR = GGR - Bonus - Affiliate - Other
    // USD converted amounts
    total_bet_amount_usd: number;
    total_win_amount_usd: number;
    ggr_usd: number;
    bonus_costs_usd: number;
    affiliate_commissions_usd: number;
    other_costs_usd: number;
    ngr_usd: number;
}

export interface TotalNGRCurrencyTableProps {
    data: TenantDailyNgr[];
    loading: boolean;
}

export default function TotalNGRCurrencyTable({ data, loading }: TotalNGRCurrencyTableProps) {
    const renderTextRow = (text: string | number) => (
        <span className="text-sm text-gray-900">{text}</span>
    );

    return (
        <DataTable
            value={data}
            loading={loading}
            dataKey="id"
            rowClassName={() => 'h-14 border-b'}
            className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
            footerColumnGroup={
                <ColumnGroup>
                    <Row className="bg-gray-200">
                        <Column footer={() => renderTextRow('Total')} />
                        <Column footer={() => renderTextRow('$1000')} />
                        <Column footer={() => renderTextRow('$1000')} />
                        <Column footer={() => renderTextRow('$1000')} />
                        <Column footer={() => renderTextRow('$1000')} />
                        <Column footer={() => renderTextRow('$1000')} />
                    </Row>
                </ColumnGroup>
            }
        >
            <Column
                header="Currency"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: TenantDailyNgr) => renderTextRow(row.currency)}
            />
            <Column
                header="GGR"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: TenantDailyNgr) => renderTextRow(row.ggr_usd)}
            />
            <Column
                header="Bonus Costs"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: TenantDailyNgr) => renderTextRow(row.bonus_costs_usd)}
            />
            <Column
                header="Affiliate Commisions"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: TenantDailyNgr) => renderTextRow(row.affiliate_commissions_usd)}
            />
            <Column
                header="Other Costs"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: TenantDailyNgr) => renderTextRow(row.ggr_usd)}
            />
            <Column
                header="NGR"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={(row: TenantDailyNgr) => renderTextRow(row.ngr_usd)}
            />
        </DataTable>
    );
}
