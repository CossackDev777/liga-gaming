import { AdminWalletOperationFilterState } from '@/components/Sheet/adminWalletOperation/adminWalletOperationFilterPanel';
import {
    GetWalletAdminTransfersRequest,
    GetWalletAdminTransfersResponse,
} from '@/types/adminWalletOperationTypes';
import { WALLET_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';

const convertFiltersToRequest = (
    searchTerm: string,
    filters: AdminWalletOperationFilterState,
): Partial<GetWalletAdminTransfersRequest> => {
    const req: Partial<GetWalletAdminTransfersRequest> = {};
    const primarySearch = searchTerm.trim() || filters.searchTerm?.trim() || '';
    if (primarySearch) {
        req.admin_name = primarySearch;
    }

    const selectedCurrencies = Object.entries(filters.currencies)
        .filter(([, c]) => c)
        .map(([cur]) => cur.toUpperCase());
    if (selectedCurrencies.length) {
        req.currency = selectedCurrencies.join(',');
    }
    const selectedDirections = Object.entries(filters.directions)
        .filter(([, checked]) => checked)
        .map(([d]) => d.toUpperCase());
    if (selectedDirections.length) req.direction = selectedDirections.join(',');

    if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom);
        fromDate.setHours(0, 0, 0, 0);
        req.date_from = Math.floor(fromDate.getTime() / 1000);
    }
    if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59, 999);
        req.date_to = Math.floor(toDate.getTime() / 1000);
    }

    return req;
};

export const fetchOperations = async (
    page: number,
    pageSize: number,
    searchTerm: string,
    filters: AdminWalletOperationFilterState,
): Promise<GetWalletAdminTransfersResponse> => {
    const filterParams = convertFiltersToRequest(searchTerm, filters);

    const requestParams: GetWalletAdminTransfersRequest = {
        page,
        page_size: pageSize,
        ...filterParams,
    };

    const params = new URLSearchParams();
    Object.entries(requestParams).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') params.append(k, String(v));
    });

    return Fetch.get<GetWalletAdminTransfersResponse>(
        `${WALLET_API_BASE_URL}/wallet/admin-transfers?${params.toString()}`,
    );
};
