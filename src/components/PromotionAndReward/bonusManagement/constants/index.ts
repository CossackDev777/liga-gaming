import {
    BonusActionType,
    ReviewStatusOption,
    BonusStatusType,
    BonusTypeKey,
    PromotionTypeFilter,
    CurrencyCode,
} from '@/types/bonusManagementTypes';

export const APPROVAL_STATUSES: Record<ReviewStatusOption, BonusActionType> = {
    CHECKING: 'checking',
    ACTIVE: 'approved',
    REJECTED: 'rejected',
};

export const BONUS_STATUS_OPTIONS: { value: BonusStatusType; label: string }[] = [
    { value: 'ACTIVE', label: 'Approved' },
    { value: 'CHECKING', label: 'Checking' },
    { value: 'REJECTED', label: 'Rejected' },
];

export const PROMOTION_TYPE_OPTIONS: { value: PromotionTypeFilter; label: string }[] = [
    { value: 'DEPOSIT_BONUS', label: 'Deposit Bonus' },
    { value: 'FREE_SPINS', label: 'Free Spins' },
    { value: 'CASHBACK', label: 'Cashback' },
    { value: 'REWARD_POINT', label: 'Reward Point' },
];

export const BONUS_TYPE_OPTIONS: { value: BonusTypeKey; label: string }[] = [
    { value: 'NO_DEPOSIT', label: 'No Deposit' },
    { value: 'FREE_SPINS', label: 'Free Spins' },
    { value: 'MANUAL', label: 'Manual' },
];

export const CURRENCY_OPTIONS: { value: CurrencyCode; label: string }[] = [
    { value: 'MYR', label: 'RM' },
    { value: 'THB', label: 'TH' },
    { value: 'USD', label: 'USD' },
    { value: 'SGD', label: 'SGD' },
];

export const USERNAME_SORT_OPTIONS = [
    { value: 'asc' as const, label: 'A to Z' },
    { value: 'desc' as const, label: 'Z to A' },
];
