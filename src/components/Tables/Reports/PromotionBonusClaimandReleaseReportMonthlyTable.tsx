import { PromotionBonusClaimandReleaseReportMonthly } from '@/data/api/Reports/promotionBonusClaimandReleaseReportMonthlyTable';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';

interface PromotionBonusClaimandReleaseReportMonthlyTableProps {
    reports: PromotionBonusClaimandReleaseReportMonthly[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, newPageSize: number) => void;
}

export default function PromotionBonusClaimandReleaseReportMonthlyTable({
    reports,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: PromotionBonusClaimandReleaseReportMonthlyTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderMonthYear = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{row.month_year}</span>;
    };
    const renderPromotionID = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{row.promotion_id}</span>;
    };
    const renderPromotionName = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{row.promotion_name}</span>;
    };
    const renderBonusType = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{row.bonus_type}</span>;
    };
    const renderCurrency = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return (
            <span className="inline-flex items-center justify-center rounded-[5px] bg-[rgba(36,99,235,0.1)] px-2 py-1 text-sm font-medium text-[#2463EB]">
                {row.currency}
            </span>
        );
    };
    const renderTotalClaimedUser = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{row.total_claimed_user}</span>;
    };
    const renderUniquePlayers = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{row.unique_players}</span>;
    };
    const renderTotalBonusAmount = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return (
            <span className="text-sm text-gray-900">{formatNumber(row.total_bonus_amount)}</span>
        );
    };
    const renderTurnoverRequiredAmount = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.turnover_required)}</span>;
    };
    const renderTurnoverCompletedAmount = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return (
            <span className="text-sm text-gray-900">{formatNumber(row.turnover_completed)}</span>
        );
    };
    const renderReleasedAmount = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.released_amount)}</span>;
    };
    const renderForfeitedAmount = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.forfeited_amount)}</span>;
    };
    const renderActiveBonus = (row: PromotionBonusClaimandReleaseReportMonthly) => {
        return <span className="text-sm text-gray-900">{row.active_bonuses}</span>;
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading reports...</p>
            </div>
        );
    }
    if (reports.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No reports found.</p>
            </div>
        );
    }

    return (
        <DataTable
            value={reports}
            loading={loading}
            rowClassName={() => 'h-14 border-b'}
            className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
            emptyMessage={loading ? 'Loading report...' : 'No reports found.'}
            footer={
                <div className="float-right w-full rounded-b-[15px] border border-t-0 border-gray-200">
                    <Paginator
                        className="float-right mr-3"
                        first={first}
                        rows={rowsPerPage}
                        totalRecords={totalCount}
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                        onPageChange={(e) => {
                            const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                            onPageChange(newPage, e.rows);
                        }}
                    />
                </div>
            }
        >
            <Column
                header="Month Year"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderMonthYear}
            />
            <Column
                header="Promotion ID"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderPromotionID}
            />
            <Column
                header="Promotion Name"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderPromotionName}
            />
            <Column
                header="Bonus Type"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderBonusType}
            />
            <Column
                header="Currency"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderCurrency}
            />
            <Column
                header="Total Claimed User"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderTotalClaimedUser}
            />
            <Column
                header="Unique Players"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderUniquePlayers}
            />
            <Column
                header="Total Bonus Amount"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderTotalBonusAmount}
            />
            <Column
                header="Turnover Required Amount"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderTurnoverRequiredAmount}
            />
            <Column
                header="Turnover Completed Amount"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderTurnoverCompletedAmount}
            />
            <Column
                header="Released Amount"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderReleasedAmount}
            />
            <Column
                header="Forfeited Amount"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderForfeitedAmount}
            />
            <Column
                header="Active Bonus"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderActiveBonus}
            />
        </DataTable>
    );
}
