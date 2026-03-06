import {
    GetPendingApprovalBonusesParams,
    GetPendingApprovalBonusesResponse,
    GetBonusClaimsParams,
    GetBonusClaimsResponse,
    CreateManualBonusParams,
    CreateManualBonusResponse,
    CreateBulkManualBonusParams,
    CreateBulkManualBonusResponse,
    UpdateBonusStatusParams,
    UpdateBonusStatusResponse,
} from '@/types/bonusManagementTypes';
import { PROMOTION_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

export const getPendingApprovalBonuses = async ({
    page = 1,
    page_size = 20,
    status,
    bonus_type,
    user_id,
    username,
    promotion_id,
    date_from,
    date_to,
    sort_by,
    sort_order,
}: GetPendingApprovalBonusesParams): Promise<GetPendingApprovalBonusesResponse> => {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
    });

    if (status) params.append('status', status);
    if (bonus_type) params.append('bonus_type', bonus_type);
    if (user_id) params.append('user_id', user_id);
    if (username) params.append('username', username);
    if (promotion_id) params.append('promotion_id', promotion_id);
    if (date_from) params.append('date_from', date_from.toString());
    if (date_to) params.append('date_to', date_to.toString());
    if (sort_by) params.append('sort_by', sort_by);
    if (sort_order) params.append('sort_order', sort_order);

    try {
        return await Fetch.get<GetPendingApprovalBonusesResponse>(
            `${PROMOTION_API_BASE_URL}/bonus-claims/pending-approvals?${params.toString()}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                PERMISSION_DENIED: 'You do not have permission to view bonuses.',
            };

            throw new Error(
                userFriendlyErrors[error.code] || error.message || 'Failed to fetch bonuses',
            );
        }
        throw error;
    }
};

export const getBonusClaims = async (
    _params: GetBonusClaimsParams,
): Promise<GetBonusClaimsResponse> => {
    throw new Error('getBonusClaims API endpoint not implemented yet');
};

export const createManualBonus = async ({
    username,
    bonus_amount,
    currency,
    turnover_multiplier,
    reason,
    games_allowed,
    expiry_days,
    notify_user,
    reference_id,
}: CreateManualBonusParams): Promise<CreateManualBonusResponse> => {
    try {
        return await Fetch.post<CreateManualBonusParams, CreateManualBonusResponse>(
            `${PROMOTION_API_BASE_URL}/promotion/bonuses/manual`,
            {
                body: {
                    username,
                    bonus_amount,
                    currency,
                    turnover_multiplier,
                    reason,
                    games_allowed,
                    expiry_days,
                    notify_user,
                    reference_id,
                },
            },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                USER_NOT_FOUND: 'User not found in tenant.',
                PERMISSION_DENIED: 'You do not have permission to create bonuses.',
                INVALID_AMOUNT: 'Invalid bonus amount.',
                INVALID_CURRENCY: 'Invalid or unsupported currency.',
            };

            throw new Error(
                userFriendlyErrors[error.code] || error.message || 'Failed to create manual bonus',
            );
        }
        throw error;
    }
};

export const createBulkManualBonus = async ({
    usernames,
    bonus_amount,
    currency,
    turnover_multiplier,
    reason,
    games_allowed,
    expiry_days,
    notify_user,
}: CreateBulkManualBonusParams): Promise<CreateBulkManualBonusResponse> => {
    try {
        return await Fetch.post<CreateBulkManualBonusParams, CreateBulkManualBonusResponse>(
            `${PROMOTION_API_BASE_URL}/promotion/bonuses/manual`,
            {
                body: {
                    usernames,
                    bonus_amount,
                    currency,
                    turnover_multiplier,
                    reason,
                    games_allowed,
                    expiry_days,
                    notify_user,
                },
            },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                PERMISSION_DENIED: 'You do not have permission to create bonuses.',
                INVALID_AMOUNT: 'Invalid bonus amount.',
                INVALID_CURRENCY: 'Invalid or unsupported currency.',
                TOO_MANY_USERS: 'Too many users in bulk request.',
            };

            throw new Error(
                userFriendlyErrors[error.code] ||
                    error.message ||
                    'Failed to create bulk manual bonuses',
            );
        }
        throw error;
    }
};

export const updateBonusStatus = async ({
    bonus_id,
    action,
    reason,
    approval_notes,
}: UpdateBonusStatusParams): Promise<UpdateBonusStatusResponse> => {
    try {
        return await Fetch.patch<
            Omit<UpdateBonusStatusParams, 'bonus_id'>,
            UpdateBonusStatusResponse
        >(`${PROMOTION_API_BASE_URL}/promotion/bonuses/${bonus_id}`, {
            body: {
                action,
                ...(reason && { reason }),
                ...(approval_notes && { approval_notes }),
            },
        });
    } catch (error) {
        if (error instanceof ApiError) {
            const userFriendlyErrors: Record<string, string> = {
                INVALID_REQUEST: 'Missing or invalid parameters.',
                BONUS_NOT_FOUND: 'Bonus not found.',
                INVALID_STATUS_TRANSITION:
                    'Cannot perform this action on the current bonus status.',
                PERMISSION_DENIED: 'You do not have permission to update bonus status.',
                ALREADY_PROCESSED: 'This bonus has already been processed.',
            };

            throw new Error(
                userFriendlyErrors[error.code] || error.message || 'Failed to update bonus status',
            );
        }
        throw error;
    }
};
