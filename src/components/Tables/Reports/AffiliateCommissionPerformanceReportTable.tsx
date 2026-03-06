import { AffiliateCommissionPerformanceReport } from '@/data/api/Reports/AffiliateCommissionPerformanceReportTable';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';

interface AffiliateCommissionPerformanceReportTableProps {
    reports: AffiliateCommissionPerformanceReport[];
    loading: boolean;
    totalCount: number;
    currentPage: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, newPageSize: number) => void;
}

export default function AffiliateCommissionPerformanceReportTable({
    reports,
    loading,
    totalCount,
    currentPage,
    rowsPerPage,
    onPageChange,
}: AffiliateCommissionPerformanceReportTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderMonthYear = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.month_year}</span>;
    };
    const renderAffiliateId = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.affiliate_id}</span>;
    };
    const renderAffiliateUsername = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.affiliate_username}</span>;
    };
    const renderLevel = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.level}</span>;
    };
    const renderPath = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.path.join(', ')}</span>;
    };
    const renderCurrency = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.currency}</span>;
    };
    const renderAffiliateProgram = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.affiliate_program}</span>;
    };
    const renderAffiliateModel = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.affiliate_model}</span>;
    };
    const renderCommissionRate = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.commission_rate}%</span>;
    };
    const renderCommissionEarned = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.commission_earned)}</span>;
    };
    const renderNoOfNewPlayers = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.no_of_new_players}</span>;
    };
    const renderNoOfActivePlayers = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.no_of_active_players}</span>;
    };
    const renderNoOfDepositingPlayers = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{row.no_of_depositing_players}</span>;
    };
    const renderTotalBetAmount = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.total_bet_amount)}</span>;
    };
    const renderTotalGGR = (row: AffiliateCommissionPerformanceReport) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.total_ggr)}</span>;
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
                header="Affiliate ID"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderAffiliateId}
            />
            <Column
                header="Affiliate Username"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderAffiliateUsername}
            />
            <Column
                header="Level"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderLevel}
            />
            <Column
                header="Path"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderPath}
            />
            <Column
                header="Currency"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderCurrency}
            />
            <Column
                header="Affiliate Program"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderAffiliateProgram}
            />
            <Column
                header="Affiliate Model"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderAffiliateModel}
            />
            <Column
                header="Commission Rate"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderCommissionRate}
            />
            <Column
                header="Commission Earned"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderCommissionEarned}
            />
            <Column
                header="No of New Players"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderNoOfNewPlayers}
            />
            <Column
                header="No of Active Players"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderNoOfActivePlayers}
            />
            <Column
                header="No of Depositing Players"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderNoOfDepositingPlayers}
            />
            <Column
                header="Total Bet Amount"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderTotalBetAmount}
            />
            <Column
                header="Total GGR"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderTotalGGR}
            />
        </DataTable>
    );
}
