import {
    GetPromotionDetailResponse,
    GetPromotionTargetDetailsResponse,
    GetPromotionBonusDetailsResponse,
    GetPromotionsUsageResponse,
    GetPromotionThumbnails,
    GetPromotionBanners,
} from '@/types/promotionManagementTypes';
import { PROMOTION_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';

export const getPromotionDetails = async (
    promotionId: string,
): Promise<GetPromotionDetailResponse> => {
    try {
        return await Fetch.get<GetPromotionDetailResponse>(
            `${PROMOTION_API_BASE_URL}/promotions/${promotionId}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch promotion details';
            throw new Error(errorMessage);
        }
        throw error;
    }
};

export const getPromotionTargetDetails = async (
    promotionId: string,
): Promise<GetPromotionTargetDetailsResponse> => {
    try {
        return await Fetch.get<GetPromotionTargetDetailsResponse>(
            `${PROMOTION_API_BASE_URL}/promotions/${promotionId}/target`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message ||
                error.message ||
                'Failed to fetch promotion target details';
            throw new Error(errorMessage);
        }
        throw error;
    }
};

export const getPromotionBonusDetails = async (
    promotionId: string,
): Promise<GetPromotionBonusDetailsResponse> => {
    try {
        return await Fetch.get<GetPromotionBonusDetailsResponse>(
            `${PROMOTION_API_BASE_URL}/promotions/${promotionId}/bonus`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch bonus configuration';
            throw new Error(errorMessage);
        }
        throw error;
    }
};

export const getPromotionUsage = async (
    promotionId: string,
): Promise<GetPromotionsUsageResponse> => {
    try {
        return await Fetch.get<GetPromotionsUsageResponse>(
            `${PROMOTION_API_BASE_URL}/promotions/usage?promotion_id=${promotionId}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch promotion usage data';
            throw new Error(errorMessage);
        }
        throw error;
    }
};

export const getPromotionThumbnails = async (
    promotionId: string,
): Promise<GetPromotionThumbnails[]> => {
    try {
        return await Fetch.get<GetPromotionThumbnails[]>(
            `${PROMOTION_API_BASE_URL}/promotions/thumbnails?promotion_id=${promotionId}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch promotion thumbnails';
            throw new Error(errorMessage);
        }
        throw error;
    }
};

export const getPromotionBanners = async (promotionId: string): Promise<GetPromotionBanners[]> => {
    try {
        return await Fetch.get<GetPromotionBanners[]>(
            `${PROMOTION_API_BASE_URL}/promotions/banners?promotion_id=${promotionId}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch promotion banners';
            throw new Error(errorMessage);
        }
        throw error;
    }
};
