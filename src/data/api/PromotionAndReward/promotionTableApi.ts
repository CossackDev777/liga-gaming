import { GetPromotionsParams, GetPromotionsResponse } from '@/types/promotionManagementTypes';
import { PROMOTION_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

export const getPromotions = async ({
    page = 1,
    page_size = 20,
    status,
    promotion_type,
    bonus_structure_type,
    category,
    start_date_from,
    start_date_to,
    search,
    sort_by = 'created_at',
    sort_order = 'desc',
}: GetPromotionsParams): Promise<GetPromotionsResponse> => {
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: page_size.toString(),
        sort_by,
        sort_order,
    });

    if (status) params.append('status', status);
    if (promotion_type) params.append('promotion_type', promotion_type);
    if (bonus_structure_type) params.append('bonus_structure_type', bonus_structure_type);
    if (category) params.append('category', category);
    if (start_date_from) params.append('start_date_from', start_date_from.toString());
    if (start_date_to) params.append('start_date_to', start_date_to.toString());
    if (search) params.append('search', search);

    try {
        return await Fetch.get<GetPromotionsResponse>(
            `${PROMOTION_API_BASE_URL}/promotions?${params.toString()}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch promotions';
            throw new Error(errorMessage);
        }
        throw error;
    }
};
