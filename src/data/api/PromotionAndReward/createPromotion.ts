import {
    CreatePromotionRequest,
    CreatePromotionResponse,
    PromotionFormValues,
    GetActiveCategoriesResponse,
    GetGamesByCategoryResponse,
} from '@/types/promotionManagementTypes';
import { PROMOTION_API_BASE_URL, AGGREGATOR_API_BASE_URL } from '@/lib/config';
import Fetch from '@/lib/api';
import { ApiError } from '@/lib/api-utils';
import { getTenantId } from '@/utils/authStorage';

type ImageUploadResponse = {
    image_url: string;
};

const uploadImage = async (file: File): Promise<string> => {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await Fetch.post<FormData, ImageUploadResponse>(
            `${PROMOTION_API_BASE_URL}/promotions/images/pre-upload`,
            {
                body: formData,
                isFormData: true,
            },
        );

        return response.image_url;
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to upload image';
            throw new Error(errorMessage);
        }
        throw error;
    }
};

export const transformFormDataToRequest = async (
    data: PromotionFormValues,
): Promise<CreatePromotionRequest> => {
    const tenantId = getTenantId();

    const start_date = data.dateRange![0].getTime();
    const end_date = data.dateRange![1].getTime();

    const contentsPromises = Object.entries(data.bonusData).map(async ([lang, content]) => {
        const [bannerUrl, thumbnailUrl] = await Promise.all([
            content.banner ? uploadImage(content.banner) : Promise.resolve(undefined),
            content.thumbnail ? uploadImage(content.thumbnail) : Promise.resolve(undefined),
        ]);

        return {
            language_code: lang,
            name: content.promotionName,
            short_description: content.shortDesc,
            full_description: content.fullDesc,
            terms_and_conditions: content.terms,
            banner_image_url: bannerUrl,
            thumbnail_image_url: thumbnailUrl,
        };
    });

    const contents = await Promise.all(contentsPromises);

    const baseBonusConfig = {
        bonus_structure_type: data.bonusType.toUpperCase() as 'PERCENTAGE' | 'FIXED' | 'TIER',
        turnover_multiplier: parseInt(data.turnoverMultiplier) || 35,
        expiry_days: parseInt(data.expiryDays) || 30,
        apply_to_deposit: (data.applyToDeposit === 'first_deposit_only'
            ? 'FIRST_DEPOSIT_ONLY'
            : 'ALL_DEPOSITS') as 'FIRST_DEPOSIT_ONLY' | 'ALL_DEPOSITS',
    };

    let bonus_config: {
        bonus_structure_type: 'PERCENTAGE' | 'FIXED' | 'TIER';
        turnover_multiplier: number;
        expiry_days: number;
        apply_to_deposit: 'FIRST_DEPOSIT_ONLY' | 'ALL_DEPOSITS';
        percentage_configs?: {
            currency: string;
            max_deposit: number;
            min_deposit: number;
            max_bonus_amount: number;
        }[];
        fixed_configs?: {
            currency: string;
            bonus_amount: number;
            min_deposit: number;
        }[];
        tier_configs?: {
            currency: string;
            tier_level: number;
            min_deposit: number;
            max_deposit?: number;
            bonus_percentage: number;
        }[];
    };
    if (data.bonusType === 'percentage') {
        bonus_config = {
            ...baseBonusConfig,
            percentage_configs: data.currency.map((curr) => ({
                currency: curr.currencyCode,
                max_deposit: parseFloat(curr.maximumDeposit),
                min_deposit: parseFloat(curr.minimumDeposit),
                max_bonus_amount: parseFloat(curr.bonusAmount),
            })),
        };
    } else if (data.bonusType === 'fixed') {
        bonus_config = {
            ...baseBonusConfig,
            fixed_configs: data.currency.map((curr) => ({
                currency: curr.currencyCode,
                bonus_amount: parseFloat(curr.bonusAmount),
                min_deposit: parseFloat(curr.minimumDeposit),
            })),
        };
    } else if (data.bonusType === 'tiered') {
        bonus_config = {
            ...baseBonusConfig,
            tier_configs: data.currency.flatMap((curr) =>
                curr.tiers.map((tier, index) => ({
                    currency: curr.currencyCode,
                    tier_level: index + 1,
                    min_deposit: parseFloat(tier.minAmount),
                    max_deposit: tier.maxAmount ? parseFloat(tier.maxAmount) : undefined,
                    bonus_percentage:
                        tier.bonusType === 'percentage'
                            ? parseFloat(tier.bonusPercentage)
                            : parseFloat(tier.bonusAmount),
                })),
            ),
        };
    } else {
        bonus_config = baseBonusConfig;
    }

    const game_eligibility = Object.entries(data.gameConfig).flatMap(([category, games]) =>
        Object.entries(games)
            .filter(([_game, isSelected]) => isSelected)
            .map(([_game, _isSelected]) => ({
                game_category: category,
            })),
    );

    const target_audience: {
        target_type: ('ALL' | 'NEW_USER' | 'VIP_TIER')[];
        new_user_eligibility_days?: number;
        claims_per_user?: number;
        frequency_restriction?: 'ONCE_PER_LIFE_TIME' | 'UNLIMITED';
        target_value?: string[];
    } = {
        target_type: data.isNewUsersOnly ? ['NEW_USER'] : ['ALL'],
    };

    if (data.frequency === 'once_per_lifetime') {
        target_audience.frequency_restriction = 'ONCE_PER_LIFE_TIME';
    } else {
        target_audience.frequency_restriction = 'UNLIMITED';
    }

    if (data.claimsPerUser) {
        target_audience.claims_per_user = parseInt(data.claimsPerUser);
    }

    if (data.vipLevels.length > 0) {
        target_audience.target_type = [...target_audience.target_type, 'VIP_TIER'];
        target_audience.target_value = data.vipLevels;
    }

    return {
        tenant_id: tenantId,
        code: data.promotionCode,
        title: data.name,
        description: data.description,
        promotion_type: data.promotionType as
            | 'DEPOSIT_BONUS'
            | 'CASH_BACK'
            | 'REWARD_POINT'
            | 'REFERRAL',
        banner_position: data.bannerPosition,
        start_date,
        end_date,
        status: 'ACTIVE' as const,
        categories: data.categories,
        display_order: 1,
        contents,
        bonus_config,
        game_eligibility,
        target_audience,
    };
};

export const createPromotion = async (
    data: CreatePromotionRequest,
): Promise<CreatePromotionResponse> => {
    try {
        return await Fetch.post<CreatePromotionRequest, CreatePromotionResponse>(
            `${PROMOTION_API_BASE_URL}/promotions`,
            { body: data },
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to create promotion';
            throw new Error(errorMessage);
        }
        throw error;
    }
};

export const getActiveCategories = async (): Promise<GetActiveCategoriesResponse> => {
    try {
        return await Fetch.get<GetActiveCategoriesResponse>(
            `${AGGREGATOR_API_BASE_URL}/aggregator/active-categories`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message || error.message || 'Failed to fetch active categories';
            throw new Error(errorMessage);
        }
        throw error;
    }
};

export const getGamesByCategory = async (
    category: string,
    language: string,
    currency: string,
): Promise<GetGamesByCategoryResponse> => {
    try {
        return await Fetch.get<GetGamesByCategoryResponse>(
            `${AGGREGATOR_API_BASE_URL}/aggregator/game/${category}/tenant-games?language=${language}&currency=${currency}`,
        );
    } catch (error) {
        if (error instanceof ApiError) {
            const errorMessage =
                error.details?.message ||
                error.message ||
                `Failed to fetch games for category ${category}`;
            throw new Error(errorMessage);
        }
        throw error;
    }
};
