import { CurrenciesManagementFilterState } from '@/components/Sheet/currenciesManagement/currenciesManagementFilterPanel';
import {
    GetWalletCurrenciesRequest,
    GetWalletCurrenciesResponse,
    PostWalletCurrenciesRequest,
    PostWalletCurrenciesResponse,
    PutWalletCurrenciesRequest,
    PutWalletCurrenciesResponse,
    PutWalletCurrenciesStatusRequest,
    PutWalletCurrenciesStatusResponse,
    GetWalletParentCurrenciesResponse,
} from '@/types/currenciesTypes';
import { WALLET_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

// Helper function to convert filter state to API request parameters
const convertFiltersToRequest = (
    searchTerm: string,
    filters: CurrenciesManagementFilterState,
): Partial<GetWalletCurrenciesRequest> => {
    const request: Partial<GetWalletCurrenciesRequest> = {};

    // Search filter - main page searchbar has priority over filter panel searchbar
    let searchQuery = '';
    if (searchTerm.trim() !== '') {
        searchQuery = searchTerm.trim();
    } else if (filters.searchTerm?.trim()) {
        searchQuery = filters.searchTerm.trim();
    } else if (filters.currencies) {
        const selectedCurrencies = Object.entries(filters.currencies)
            .filter(([, checked]) => checked)
            .map(([currency]) => currency.toUpperCase());

        if (selectedCurrencies.length > 0) {
            searchQuery = selectedCurrencies.join(',');
        }
    }

    if (searchQuery !== '') {
        request.search = searchQuery;
    }

    // Filter multiple statuses
    const selectedStatuses = Object.entries(filters.status)
        .filter(([, checked]) => checked)
        .map(([status]) => status.toUpperCase());
    if (selectedStatuses.length > 0) {
        request.status = selectedStatuses.join(',');
    }

    // Filter currency type
    const selectedCurrencyTypes = Object.entries(filters.currencyType)
        .filter(([, checked]) => checked)
        .map(([type]) => type.toUpperCase());
    if (selectedCurrencyTypes.length === 1) {
        if (selectedCurrencyTypes[0] === 'CRYPTO') {
            request.is_crypto = true;
        } else if (selectedCurrencyTypes[0] === 'FIAT') {
            request.is_crypto = false;
        }
    }

    return request;
};

export const fetchCurrencies = async (
    page: number,
    pageSize: number,
    searchTerm: string,
    filters: CurrenciesManagementFilterState,
): Promise<GetWalletCurrenciesResponse> => {
    const filterParams = convertFiltersToRequest(searchTerm, filters);

    const requestParams: GetWalletCurrenciesRequest = {
        page,
        page_size: pageSize,
        ...filterParams,
    };

    const params = new URLSearchParams();

    Object.entries(requestParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            params.append(key, String(value));
        }
    });

    try {
        return await Fetch.get<GetWalletCurrenciesResponse>(
            `${WALLET_API_BASE_URL}/wallet/currencies?${params.toString()}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(
                error.details?.message || error.message || 'Failed to fetch currencies',
            );
        }
        throw error;
    }
};

export const addCurrency = async (
    currencyData: PostWalletCurrenciesRequest,
): Promise<PostWalletCurrenciesResponse> => {
    try {
        return await Fetch.post<PostWalletCurrenciesRequest, PostWalletCurrenciesResponse>(
            `${WALLET_API_BASE_URL}/wallet/currencies`,
            { body: currencyData },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(error.details?.message || error.message || 'Failed to create currency');
        }
        throw error;
    }
};

export const updateCurrency = async (
    currencyCode: string,
    currencyData: PutWalletCurrenciesRequest,
): Promise<PutWalletCurrenciesResponse> => {
    try {
        return await Fetch.put<PutWalletCurrenciesRequest, PutWalletCurrenciesResponse>(
            `${WALLET_API_BASE_URL}/wallet/currencies/${currencyCode}`,
            { body: currencyData },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(error.details?.message || error.message || 'Failed to update currency');
        }
        throw error;
    }
};

export const updateCurrencyStatus = async (
    currencyCode: string,
    statusData: PutWalletCurrenciesStatusRequest,
): Promise<PutWalletCurrenciesStatusResponse> => {
    try {
        return await Fetch.put<PutWalletCurrenciesStatusRequest, PutWalletCurrenciesStatusResponse>(
            `${WALLET_API_BASE_URL}/wallet/currencies/${currencyCode}/status`,
            { body: statusData },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(
                error.details?.message || error.message || 'Failed to update currency status',
            );
        }
        throw error;
    }
};

export const fetchParentCurrencies = async (): Promise<GetWalletParentCurrenciesResponse> => {
    try {
        return await Fetch.get<GetWalletParentCurrenciesResponse>(
            `${WALLET_API_BASE_URL}/wallet/currencies/tenant`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(
                error.details?.message || error.message || 'Failed to fetch parent currencies',
            );
        }
        throw error;
    }
};
