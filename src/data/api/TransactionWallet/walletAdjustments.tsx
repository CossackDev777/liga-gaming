import {
    GetWalletAdjustmentsRequest,
    GetWalletAdjustmentsResponse,
    PostWalletAdjustmentsRequest,
    PostWalletAdjustmentsResponse,
} from '@/types/walletAdjustmentsTypes';
import { WalletAdjustmentFilterState } from '@/components/Sheet/walletAdjustment/walletAdjustmentFilterPanel';
import { User } from '@/data/mock/User/userTableData';
import { USER_API_BASE_URL, WALLET_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

// Helper function to convert filter state to API request parameters
const convertFiltersToRequest = (
    searchTerm: string,
    filters: WalletAdjustmentFilterState,
): Partial<GetWalletAdjustmentsRequest> => {
    const request: Partial<GetWalletAdjustmentsRequest> = {};

    // Search by username - main page searchbar has priority over filter panel searchbar
    if (searchTerm.trim() !== '') {
        request.search_username = searchTerm.trim();
    } else if (filters.searchTerm?.trim()) {
        request.search_username = filters.searchTerm.trim();
    }

    // Filter by user ID
    if (filters.searchByUserId?.trim()) {
        request.user_id = filters.searchByUserId.trim();
    }

    // Filter by admin ID
    if (filters.searchCreatedBy?.trim()) {
        request.created_by = filters.searchCreatedBy.trim();
    }

    // Filter multiple currencies
    const selectedCurrencies = Object.entries(filters.currencies)
        .filter(([, checked]) => checked)
        .map(([currency]) => currency.toUpperCase());
    if (selectedCurrencies.length > 0) {
        request.currency = selectedCurrencies.join(',');
    }

    // Filter multiple adjustment types
    const selectedAdjustmentTypes = Object.entries(filters.adjustmentType)
        .filter(([, checked]) => checked)
        .map(([type]) => type.toUpperCase());
    if (selectedAdjustmentTypes.length > 0) {
        request.type = selectedAdjustmentTypes.join(',');
    }

    // Filter date
    if (filters.date) {
        const startOfDay = new Date(filters.date);
        startOfDay.setHours(0, 0, 0, 0);
        request.date_from = Math.floor(startOfDay.getTime() / 1000);

        const endOfDay = new Date(filters.date);
        endOfDay.setHours(23, 59, 59, 999);
        request.date_to = Math.floor(endOfDay.getTime() / 1000);
    }

    return request;
};

export const fetchUsers = async (query: string): Promise<{ label: string; value: string }[]> => {
    if (!query) {
        return [];
    }

    const data = await Fetch.get<{ players: User[] }>(
        `${USER_API_BASE_URL}/players/lookup?username=${encodeURIComponent(query)}`,
    );

    return data.players.map((user: User) => ({
        label: user.username,
        value: user.user_id,
    }));
};

export const fetchAdjustments = async (
    page: number,
    pageSize: number,
    searchTerm: string,
    filters: WalletAdjustmentFilterState,
): Promise<GetWalletAdjustmentsResponse> => {
    const filterParams = convertFiltersToRequest(searchTerm, filters);

    const requestParams: GetWalletAdjustmentsRequest = {
        page,
        page_size: pageSize,
        sort_by: 'created_at',
        sort_order: 'desc',
        ...filterParams,
    };

    const params = new URLSearchParams();

    Object.entries(requestParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            params.append(key, String(value));
        }
    });

    return Fetch.get<GetWalletAdjustmentsResponse>(
        `${WALLET_API_BASE_URL}/wallet/adjustments?${params.toString()}`,
    );
};

export const createWalletAdjustment = async (
    data: PostWalletAdjustmentsRequest,
): Promise<PostWalletAdjustmentsResponse> => {
    try {
        return await Fetch.post<PostWalletAdjustmentsRequest, PostWalletAdjustmentsResponse>(
            `${WALLET_API_BASE_URL}/wallet/adjustments`,
            { body: data },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            throw new Error(
                error.details?.message || error.message || 'Failed to create adjustment',
            );
        }
        throw error;
    }
};
