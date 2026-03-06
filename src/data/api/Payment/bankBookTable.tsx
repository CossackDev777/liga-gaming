import { PAYMENT_API_BASE_URL } from '@/lib/config';
import { getAccessToken, getTenantId } from '@/utils/authStorage';
import {
    BankAccount,
    BankBookEntry,
    BankBookFilters,
    BankAccountFilters,
    BankBookSummaryFilters,
    ReconcileRequest,
    BankBookResponse,
    BankAccountsResponse,
    BankBookSummary,
    ReconciliationResponse,
} from '@/types/paymentTypes';

// Re-export types for convenience
export type {
    BankAccount,
    BankBookEntry,
    BankBookFilters,
    BankAccountFilters,
    BankBookSummaryFilters,
    ReconcileRequest,
    BankBookResponse,
    BankAccountsResponse,
    BankBookSummary,
    ReconciliationResponse,
};

// ============ HELPER FUNCTIONS ============

const getUserIdFromToken = (): string | null => {
    const token = getAccessToken();
    if (!token) return null;

    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;
        const payload = JSON.parse(atob(parts[1]));
        return payload.sub || null;
    } catch {
        return null;
    }
};

const getHeaders = (): HeadersInit => {
    const token = getAccessToken();
    const tenantId = getTenantId();
    const userId = getUserIdFromToken();

    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(tenantId && { 'X-Tenant-ID': tenantId }),
        ...(userId && { 'X-Admin-User-ID': userId }),
        'X-Request-ID': `req-${Date.now()}`,
    };
};

const handleApiError = async (response: Response, defaultMessage: string): Promise<never> => {
    let errorMessage = `HTTP ${response.status}: ${response.statusText}`;

    try {
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('application/json')) {
            const errorBody = await response.json();
            console.error('[Bank Book API] Error Response:', errorBody);

            if (errorBody.message && typeof errorBody.message === 'object') {
                errorMessage = errorBody.message.message || errorBody.message.error;
            } else {
                errorMessage =
                    errorBody.message ||
                    errorBody.error ||
                    errorBody.detail ||
                    (Array.isArray(errorBody.errors) ? errorBody.errors.join(', ') : null) ||
                    JSON.stringify(errorBody);
            }
        } else {
            const text = await response.text();
            if (text) errorMessage = text;
        }
    } catch (parseError) {
        console.error('[Bank Book API] Could not parse error response:', parseError);
    }

    throw new Error(errorMessage || defaultMessage);
};

// ============ API FUNCTIONS ============

/**
 * Fetch bank accounts and gateways for dropdown selection
 * GET /payment/accounts
 */
export async function fetchBankAccounts(
    filters?: BankAccountFilters,
): Promise<BankAccountsResponse> {
    const params = new URLSearchParams();

    if (filters?.currency) {
        params.append('currency', filters.currency);
    }
    if (filters?.status) {
        params.append('status', filters.status);
    }
    if (filters?.type && filters.type !== 'all') {
        params.append('type', filters.type);
    }

    const url = `${PAYMENT_API_BASE_URL}/payment/accounts${params.toString() ? `?${params.toString()}` : ''}`;

    const response = await fetch(url, {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch bank accounts');
    }

    return response.json();
}

/**
 * Fetch bank book entries with statement view
 * GET /payment/bank-book
 */
export async function fetchBankBookEntries(filters: BankBookFilters): Promise<BankBookResponse> {
    const params = new URLSearchParams({
        start_date: filters.startDate.toString(),
        end_date: filters.endDate.toString(),
        account_id: filters.accountId,
        account_type: filters.accountType,
        page: filters.page.toString(),
        page_size: filters.pageSize.toString(),
        sort_by: filters.sortBy,
        sort_order: filters.sortOrder,
    });

    if (filters.transactionType) {
        params.append('transaction_type', filters.transactionType);
    }
    if (filters.currency) {
        params.append('currency', filters.currency);
    }
    if (filters.reference) {
        params.append('reference', filters.reference);
    }

    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/bank-book?${params.toString()}`, {
        method: 'GET',
        headers: getHeaders(),
        cache: 'no-store',
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch bank book entries');
    }

    const data: BankBookResponse = await response.json();

    // Transform entries to include aliases for component compatibility
    data.transactions = data.transactions.map((entry) => ({
        ...entry,
        date: entry.date || entry.created_at,
        reference: entry.reference || entry.reference_id,
    }));

    return data;
}

/**
 * Reconcile bank book entries
 * POST /payment/bank-book/reconcile
 */
export async function reconcileBankBookEntries(
    request: ReconcileRequest,
): Promise<ReconciliationResponse> {
    const response = await fetch(`${PAYMENT_API_BASE_URL}/payment/bank-book/reconcile`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(request),
    });

    if (!response.ok) {
        await handleApiError(response, 'Failed to reconcile entries');
    }

    return response.json();
}

/**
 * Fetch bank book summary
 * GET /payment/bank-book/summary
 */
export async function fetchBankBookSummary(
    filters: BankBookSummaryFilters,
): Promise<BankBookSummary> {
    const params = new URLSearchParams({
        period: filters.period,
    });

    if (filters.startDate) {
        params.append('start_date', filters.startDate.toString());
    }
    if (filters.endDate) {
        params.append('end_date', filters.endDate.toString());
    }
    if (filters.account_id) {
        params.append('account_id', filters.account_id);
    }
    if (filters.currency) {
        params.append('currency', filters.currency);
    }

    const response = await fetch(
        `${PAYMENT_API_BASE_URL}/payment/bank-book/summary?${params.toString()}`,
        {
            method: 'GET',
            headers: getHeaders(),
            cache: 'no-store',
        },
    );

    if (!response.ok) {
        await handleApiError(response, 'Failed to fetch bank book summary');
    }

    return response.json();
}

// ============ UTILITY FUNCTIONS ============

export function getDateRangeForPeriod(period: string): { startDate: number; endDate: number } {
    const now = Math.floor(Date.now() / 1000);

    switch (period) {
        case 'today':
            const todayStart = now - (now % (24 * 60 * 60));
            return {
                startDate: todayStart,
                endDate: todayStart + 24 * 60 * 60 - 1,
            };

        case 'yesterday':
            const yesterdayEnd = now - (now % (24 * 60 * 60)) - 1;
            const yesterdayStart = yesterdayEnd - 24 * 60 * 60 + 1;
            return {
                startDate: yesterdayStart,
                endDate: yesterdayEnd,
            };

        case 'week':
            return {
                startDate: now - 7 * 24 * 60 * 60,
                endDate: now,
            };

        case 'month':
            return {
                startDate: now - 30 * 24 * 60 * 60,
                endDate: now,
            };

        default:
            return {
                startDate: now - 24 * 60 * 60,
                endDate: now,
            };
    }
}

export function formatBankBookAmount(amount: number, currency: string): string {
    const symbols: Record<string, string> = {
        USD: '$',
        EUR: '€',
        GBP: '£',
        THB: '฿',
        MYR: 'RM',
        SGD: 'S$',
    };

    const symbol = symbols[currency] || currency;
    const formatted = Math.abs(amount).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    return `${symbol}${formatted}`;
}

export function formatTransactionReference(reference: string, maxLength: number = 20): string {
    if (reference.length <= maxLength) {
        return reference;
    }
    return `${reference.substring(0, maxLength - 3)}...`;
}

export function validateBankBookFilters(filters: Partial<BankBookFilters>): string[] {
    const errors: string[] = [];

    if (!filters.accountId) {
        errors.push('Account ID is required');
    }

    if (!filters.accountType) {
        errors.push('Account type is required');
    }

    if (!filters.startDate || !filters.endDate) {
        errors.push('Start date and end date are required');
    }

    if (filters.startDate && filters.endDate && filters.startDate >= filters.endDate) {
        errors.push('Start date must be before end date');
    }

    if (filters.startDate && filters.endDate) {
        const daysDiff = (filters.endDate - filters.startDate) / (24 * 60 * 60);
        if (daysDiff > 90) {
            errors.push('Date range cannot exceed 90 days');
        }
    }

    if (filters.page && filters.page < 1) {
        errors.push('Page must be greater than 0');
    }

    if (filters.pageSize && (filters.pageSize < 1 || filters.pageSize > 100)) {
        errors.push('Page size must be between 1 and 100');
    }

    return errors;
}

export function validateReconcileRequest(request: ReconcileRequest): string[] {
    const errors: string[] = [];

    if (!request.transaction_ids || !Array.isArray(request.transaction_ids)) {
        errors.push('Transaction IDs array is required');
    }

    if (request.transaction_ids && request.transaction_ids.length === 0) {
        errors.push('At least one transaction ID is required');
    }

    if (request.transaction_ids && request.transaction_ids.length > 100) {
        errors.push('Cannot reconcile more than 100 entries at once');
    }

    if (request.reconciliation_notes && request.reconciliation_notes.length > 1000) {
        errors.push('Reconciliation notes cannot exceed 1000 characters');
    }

    return errors;
}

export function getReconciliationStatusText(reconciled: boolean): string {
    return reconciled ? 'Reconciled' : 'Unreconciled';
}

export function getReconciliationStatusColor(reconciled: boolean): string {
    return reconciled ? 'text-green-600 bg-green-50' : 'text-yellow-600 bg-yellow-50';
}

export function calculateReconciliationCoverage(reconciled: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((reconciled / total) * 100 * 10) / 10;
}

export function parseDate(dateString: string): number {
    const date = new Date(dateString);
    return Math.floor(date.getTime() / 1000);
}

export function formatDate(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    });
}

export function formatDateTime(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
}
