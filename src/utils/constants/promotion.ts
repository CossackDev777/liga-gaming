import { PromotionStatusType } from '@/types/promotionManagementTypes';

export const PROMOTION_STATUSES: PromotionStatusType[] = ['ACTIVE', 'INACTIVE', 'EXPIRED', 'DRAFT'];

export const STATUS_TYPES = {
    ACTIVE: 'confirm',
    INACTIVE: 'danger',
    EXPIRED: 'pending',
    DRAFT: 'purple',
} as const;

export const PROMOTION_TYPES = {
    DEPOSIT_BONUS: 'Deposit Bonus',
    CASH_BACK: 'Cash Back',
    REWARD_POINT: 'Reward Point',
    REFERRAL: 'Referral',
};

export const CATEGORY_TYPES = {
    CASINO: 'danger',
    SLOT: 'purple',
    SPORTS: 'confirm',
    'ALL GAMES': 'allGames',
} as const;

export const TIERED_PERCENTAGE_TYPE_VALUE = {
    bonusType: 'percentage',
    bonusPercentage: '10',
    maximumBonusAmount: '100',
    minAmount: '0',
    maxAmount: '100',
};

export const PERCENTAGE_BONUS_TYPE_VALUE = {
    currencyCode: 'usd',
    bonusAmount: '10',
    minimumDeposit: '0',
    maximumDeposit: '100',
    status: true,
};

export const FIXED_BONUS_TYPE_VALUE = {
    currencyCode: 'usd',
    bonusAmount: '10',
    minimumDeposit: '0',
    status: true,
};

export const TIERED_BONUS_TYPE_VALUE = {
    currencyCode: 'usd',
    tiers: [TIERED_PERCENTAGE_TYPE_VALUE],
};

export const FREE_SPIN_BONUS_TYPE_VALUE = {
    currencyCode: 'usd',
    spinValue: '0',
    minimumDeposit: '0',
    maximumWin: '100',
    status: true,
};

export const BONUS_TYPE_INITIAL_VALUES_MAP = {
    percentage: [PERCENTAGE_BONUS_TYPE_VALUE],
    fixed: [FIXED_BONUS_TYPE_VALUE],
    tiered: [TIERED_BONUS_TYPE_VALUE],
    freeSpin: [FREE_SPIN_BONUS_TYPE_VALUE],
};
