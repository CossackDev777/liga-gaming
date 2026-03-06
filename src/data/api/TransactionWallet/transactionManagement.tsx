import { TransactionManagementFilterState } from '@/components/Sheet/transactionManagement/transactionManagementFilterPanel';
import {
    GetWalletTransactionsRequest,
    GetWalletTransactionsResponse,
} from '@/types/transactionManagementTypes';
import { WALLET_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';

// Helper function to convert filter state to API request parameters
const convertFiltersToRequest = (
    searchTerm: string,
    filters: TransactionManagementFilterState,
): Partial<GetWalletTransactionsRequest> => {
    const request: Partial<GetWalletTransactionsRequest> = {};

    // Search by username - main page searchbar has priority over filter panel searchbar
    if (searchTerm.trim() !== '') {
        request.search_username = searchTerm.trim();
    } else if (filters.searchTerm?.trim()) {
        request.search_username = filters.searchTerm.trim();
    }

    // Filter multiple currencies
    const selectedCurrencies = Object.entries(filters.currencies)
        .filter(([, checked]) => checked)
        .map(([currency]) => currency.toUpperCase());
    if (selectedCurrencies.length > 0) {
        request.currency = selectedCurrencies.join(',');
    }

    // Filter multiple transaction types
    const selectedTypes = Object.entries(filters.transactionType)
        .filter(([, checked]) => checked)
        .map(([type]) => type.toUpperCase());
    if (selectedTypes.length > 0) {
        request.type = selectedTypes.join(',');
    }

    // Filter multiple statuses
    const selectedStatuses = Object.entries(filters.statuses)
        .filter(([, checked]) => checked)
        .map(([status]) => status.toUpperCase());
    if (selectedStatuses.length > 0) {
        request.status = selectedStatuses.join(',');
    }

    // Filter by wallet type
    const selectedWalletTypes = Object.entries(filters.walletType || {})
        .filter(([, checked]) => checked)
        .map(([type]) => type.toUpperCase());
    if (selectedWalletTypes.length > 0) {
        request.wallet_type = selectedWalletTypes.join(',');
    }

    // Filter date range
    if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom);
        fromDate.setHours(0, 0, 0, 0);
        request.date_from = Math.floor(fromDate.getTime() / 1000);
    }

    if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59, 999);
        request.date_to = Math.floor(toDate.getTime() / 1000);
    }

    return request;
};

export const fetchTransactions = async (
    page: number,
    pageSize: number,
    searchTerm: string,
    filters: TransactionManagementFilterState,
): Promise<GetWalletTransactionsResponse> => {
    const filterParams = convertFiltersToRequest(searchTerm, filters);

    const requestParams: GetWalletTransactionsRequest = {
        page,
        page_size: pageSize,
        sort_order: 'desc',
        ...filterParams,
    };

    const params = new URLSearchParams();

    Object.entries(requestParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            params.append(key, String(value));
        }
    });

    return Fetch.get<GetWalletTransactionsResponse>(
        `${WALLET_API_BASE_URL}/wallet/transactions?${params.toString()}`,
    );
};
