import { CashRebateBackTransactionReview } from '@/data/api/Reports/cashRebateBackTransactionReviewTable';
import { formatNumber } from '@/utils/textFormattingUtil';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Paginator } from 'primereact/paginator';

interface CashRebateBackTransactionReviewTableProps {
    reports: CashRebateBackTransactionReview[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
}

export default function CashRebateBackTransactionReviewTable({
    reports,
    loading,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
}: CashRebateBackTransactionReviewTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const transformDateTime = (dateTime: string) => {
        return dateTime.replace('T', ' ').replace('Z', '');
    };

    const renderDateTime = (row: CashRebateBackTransactionReview) => {
        return <span className="text-sm text-gray-900">{transformDateTime(row.date_time)}</span>;
    };
    const renderTransactionId = (row: CashRebateBackTransactionReview) => {
        return <span className="text-sm text-gray-900">{row.transaction_id}</span>;
    };
    const renderUserName = (row: CashRebateBackTransactionReview) => {
        return <span className="text-sm text-gray-900">{row.username}</span>;
    };
    const renderBonusType = (row: CashRebateBackTransactionReview) => {
        const getBonusTypeColor = (bonusType: string) => {
            switch (bonusType) {
                case 'cash_rebate':
                    return 'bg-[#F3E8FF] text-[#6B21A8]';
                case 'cash_back':
                    return 'bg-[#007AFF]/15 text-[#2463EB]';
                default:
                    return 'bg-[#007AFF]/15 text-[#2463EB]';
            }
        };

        const getBonusTypeLabel = (bonusType: string) => {
            switch (bonusType) {
                case 'cash_rebate':
                    return 'Cash Rebate';
                case 'cash_back':
                    return 'Cash Back';
                default:
                    return bonusType;
            }
        };

        return (
            <span
                className={`flex items-center justify-center gap-[10px] rounded-[5px] px-[13px] py-[5px] text-center text-xs font-medium ${getBonusTypeColor(row.bonus_type)}`}
            >
                {getBonusTypeLabel(row.bonus_type)}
            </span>
        );
    };

    const renderCurrency = (row: CashRebateBackTransactionReview) => {
        return (
            <span className="inline-flex items-center justify-center rounded-[5px] bg-[rgba(36,99,235,0.1)] px-2 py-1 text-sm font-medium text-[#2463EB]">
                {row.currency}
            </span>
        );
    };

    const renderBetAmount = (row: CashRebateBackTransactionReview) => {
        return <span className="text-sm text-gray-900">{formatNumber(row.amount)}</span>;
    };

    const renderStatus = (row: CashRebateBackTransactionReview) => {
        const getStatusColor = (status: string) => {
            switch (status.toLowerCase()) {
                case 'awaiting':
                    return 'bg-[rgba(0,122,255,0.15)] text-[#2463EB]';
                case 'pending':
                    return 'bg-[rgba(235,195,36,0.15)] text-[#C49E08]';
                case 'approved':
                    return 'bg-[rgba(36,235,116,0.15)] text-[#0A8D3F]';
                case 'rejected':
                    return 'bg-[rgba(235,36,36,0.15)] text-[#EB2424]';
                case 'forfeit':
                    return 'bg-[#e0e0e0] text-[#616161]';
                default:
                    return 'bg-[rgba(0,122,255,0.15)] text-[#2463EB]';
            }
        };

        const forfeitText = () => {
            if (row.forfeit_date_time) {
                const dateTime = new Date(row.date_time);
                const forfeitDateTime = new Date(row.forfeit_date_time);
                const diffInMs = forfeitDateTime.getTime() - dateTime.getTime();
                const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
                return `After ${diffInHours} Hours`;
            }
            return '';
        };

        return (
            <div className="flex flex-col items-center justify-center gap-1 text-center">
                {row.status.toLowerCase() === 'forfeit' ? (
                    <>
                        <span className="text-[10px] text-[#616161]">{forfeitText()}</span>
                        <span
                            className={`w-full rounded-[10px] px-2 py-1 text-xs font-medium ${getStatusColor(row.status)}`}
                        >
                            Forfeit
                        </span>
                    </>
                ) : (
                    <span
                        className={`rounded-[10px] px-2 py-1 text-xs font-medium ${getStatusColor(row.status)}`}
                    >
                        {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                    </span>
                )}
            </div>
        );
    };

    const renderApprovedRejectedBy = (row: CashRebateBackTransactionReview) => {
        return <span className="text-sm text-gray-900">{row.approved_rejected_by}</span>;
    };

    const renderApprovedRejectedAt = (row: CashRebateBackTransactionReview) => {
        if (!row.approved_rejected_at) return;
        return (
            <span className="text-sm text-gray-900">
                {transformDateTime(row.approved_rejected_at)}
            </span>
        );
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
            rowClassName={() => 'h-14 border-b'}
            className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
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
                header="Date Time"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderDateTime}
            />
            <Column
                header="Transaction ID"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderTransactionId}
            />
            <Column
                header="User Name"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderUserName}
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
                header="Bet Amount"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderBetAmount}
            />
            <Column
                header="Status"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderStatus}
            />
            <Column
                header="Approved/Rejected By"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderApprovedRejectedBy}
            />
            <Column
                header="Approved/Rejected At"
                headerClassName="py-[15px]"
                bodyClassName="py-[15px]"
                body={renderApprovedRejectedAt}
            />
        </DataTable>
    );
}
