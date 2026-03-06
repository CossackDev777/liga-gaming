import { KycApplicationStatus } from '@/types/kycManagementTypes';

export const KYC_STATUSES: KycApplicationStatus[] = [
    KycApplicationStatus.PENDING,
    KycApplicationStatus.IN_REVIEW,
    KycApplicationStatus.APPROVED,
    KycApplicationStatus.REJECTED,
];

export const KYC_STATUS_LABELS: Record<KycApplicationStatus, string> = {
    [KycApplicationStatus.PENDING]: 'Pending',
    [KycApplicationStatus.IN_REVIEW]: 'In Review',
    [KycApplicationStatus.APPROVED]: 'Approved',
    [KycApplicationStatus.REJECTED]: 'Rejected',
};

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD'];

export const CURRENCY_LABELS: Record<string, string> = {
    USD: 'US Dollar',
    EUR: 'Euro',
    GBP: 'British Pound',
    JPY: 'Japanese Yen',
    AUD: 'Australian Dollar',
    CAD: 'Canadian Dollar',
};
