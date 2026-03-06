import {
    GetBlacklistsParams,
    CreateBlacklistParams,
    GetBlacklistsResponse,
    CreateBlacklistResponse,
    UpdateBlacklistParams,
    BlacklistEntryResponse,
} from '@/types/blacklistManagementTypes';
import { RISK_AND_FRAUD_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

export const getBlacklists = async ({
    page = 1,
    page_size = 20,
    search_term,
}: GetBlacklistsParams): Promise<GetBlacklistsResponse> => {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });

    if (search_term) params.append('search_term', search_term);

    try {
        return await Fetch.get<GetBlacklistsResponse>(
            `${RISK_AND_FRAUD_API_BASE_URL}/blacklist?${params.toString()}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                PERMISSION_DENIED: 'You do not have permission to view blacklist entries.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to fetch blacklist entries',
            );
        }
        throw error;
    }
};

export const getBlacklist = async (blacklistEntryId: string): Promise<BlacklistEntryResponse> => {
    try {
        return await Fetch.get<BlacklistEntryResponse>(
            `${RISK_AND_FRAUD_API_BASE_URL}/blacklist/${blacklistEntryId}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                BLACKLIST_NOT_FOUND: 'Blacklist entry not found.',
                PERMISSION_DENIED: 'You do not have permission to view this blacklist entry.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to fetch blacklist entry',
            );
        }
        throw error;
    }
};

export const createBlacklist = async (
    params: CreateBlacklistParams,
): Promise<CreateBlacklistResponse> => {
    try {
        return await Fetch.post<CreateBlacklistParams, CreateBlacklistResponse>(
            `${RISK_AND_FRAUD_API_BASE_URL}/blacklist`,
            { body: params },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                DUPLICATE_BLACKLIST_ENTRY:
                    'A blacklist entry with this information already exists.',
                PERMISSION_DENIED: 'You do not have permission to create blacklist entries.',
                VALIDATION_ERROR: 'Blacklist validation failed.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to create blacklist entry',
            );
        }
        throw error;
    }
};

export const updateBlacklist = async (
    params: UpdateBlacklistParams,
    blacklistId: string,
): Promise<CreateBlacklistResponse> => {
    try {
        return await Fetch.patch<UpdateBlacklistParams, CreateBlacklistResponse>(
            `${RISK_AND_FRAUD_API_BASE_URL}/blacklist/${blacklistId}`,
            { body: params },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                BLACKLIST_NOT_FOUND: 'Blacklist entry not found.',
                PERMISSION_DENIED: 'You do not have permission to update blacklist entries.',
                VALIDATION_ERROR: 'Blacklist validation failed.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to update blacklist entry',
            );
        }
        throw error;
    }
};

export const deleteBlacklist = async (blacklistEntryId: string): Promise<void> => {
    try {
        await Fetch.delete<void>(`${RISK_AND_FRAUD_API_BASE_URL}/blacklist/${blacklistEntryId}`);
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                BLACKLIST_NOT_FOUND: 'Blacklist entry not found.',
                PERMISSION_DENIED: 'You do not have permission to delete blacklist entries.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to delete blacklist entry',
            );
        }
        throw error;
    }
};
