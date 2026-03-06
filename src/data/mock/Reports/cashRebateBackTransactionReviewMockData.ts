import {
    CashRebateBackTransactionReview,
    CashRebateBackTransactionReviewResponse,
    FetchCashRebateBackTransactionsParams,
} from '@/data/api/Reports/cashRebateBackTransactionReviewTable';

const mockCashRebateBackTransactionReview: CashRebateBackTransactionReview[] = [
    {
        date_time: '2024-06-15T10:15:00Z',
        transaction_id: 'TR-2024-001234',
        username: 'Player123',
        bonus_type: 'cash_rebate',
        currency: 'USD',
        amount: 50,
        status: 'awaiting',
        approved_rejected_by: 'Jane Smith',
        approved_rejected_at: '2024-06-15T10:15:00Z',
    },
    {
        date_time: '2024-06-15T11:00:00Z',
        transaction_id: 'TR-2024-001235',
        username: 'Player456',
        bonus_type: 'cash_back',
        currency: 'USD',
        amount: 75,
        status: 'pending',
        approved_rejected_by: 'John Doe',
        approved_rejected_at: '2024-06-15T11:00:00Z',
    },
    {
        date_time: '2024-06-15T12:00:00Z',
        transaction_id: 'TR-2024-001236',
        username: 'Player789',
        bonus_type: 'cash_back',
        currency: 'USD',
        amount: 100,
        status: 'rejected',
        approved_rejected_by: 'Alice Johnson',
        approved_rejected_at: '2024-06-15T12:00:00Z',
    },
    {
        date_time: '2024-06-15T13:10:00Z',
        transaction_id: 'TR-2024-001237',
        username: 'Player321',
        bonus_type: 'cash_back',
        currency: 'USD',
        amount: 150,
        status: 'forfeit',
        approved_rejected_by: 'Bob Brown',
        approved_rejected_at: '2024-06-15T13:10:00Z',
        forfeit_date_time: '2024-06-17T13:10:00Z',
    },
    {
        date_time: '2024-06-15T14:30:00Z',
        transaction_id: 'TR-2024-001238',
        username: 'Player654',
        bonus_type: 'cash_back',
        currency: 'USD',
        amount: 200,
        status: 'approved',
        approved_rejected_by: 'Tom White',
        approved_rejected_at: '2024-06-15T14:30:00Z',
    },
    {
        date_time: '2024-06-15T15:55:00Z',
        transaction_id: 'TR-2024-001239',
        username: 'Player987',
        bonus_type: 'cash_rebate',
        currency: 'USD',
        amount: 25,
        status: 'approved',
        approved_rejected_by: 'Emma Green',
        approved_rejected_at: '2024-06-15T15:55:00Z',
    },
    {
        date_time: '2024-06-15T16:20:00Z',
        transaction_id: 'TR-2024-001240',
        username: 'Player135',
        bonus_type: 'cash_back',
        currency: 'USD',
        amount: 300,
        status: 'rejected',
        approved_rejected_by: 'Chris Black',
        approved_rejected_at: '2024-06-15T16:20:00Z',
    },
];

export function getMockCashRebateBackTransactions({
    page,
    pageSize,
    startDate,
    endDate,
    username,
}: FetchCashRebateBackTransactionsParams): CashRebateBackTransactionReviewResponse {
    const normalizedUser = username?.trim().toLowerCase();

    const filtered = mockCashRebateBackTransactionReview.filter((item) => {
        const matchesUser = !normalizedUser || item.username.toLowerCase().includes(normalizedUser);
        const matchesStartDate = !startDate || new Date(item.date_time) >= new Date(startDate);
        const matchesEndDate = !endDate || new Date(item.date_time) <= new Date(endDate);

        return matchesStartDate && matchesEndDate && matchesUser;
    });

    const totalCount = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const data = filtered.slice(start, end);

    return {
        data,
        pagination: {
            page,
            page_size: pageSize,
            total_records: totalCount,
            total_pages: totalPages,
        },
    };
}
