import { BlacklistActionRestriction } from '@/types/blacklistManagementTypes';

export const ACTION_RESTRICTIONS: BlacklistActionRestriction[] = [
    BlacklistActionRestriction.REGISTRATION,
    BlacklistActionRestriction.LOGIN,
    BlacklistActionRestriction.DEPOSIT,
    BlacklistActionRestriction.WITHDRAW,
];

export const ACTION_RESTRICTION_LABELS: Record<BlacklistActionRestriction, string> = {
    [BlacklistActionRestriction.REGISTRATION]: 'Block Registration',
    [BlacklistActionRestriction.LOGIN]: 'Block Login',
    [BlacklistActionRestriction.DEPOSIT]: 'Block Deposit',
    [BlacklistActionRestriction.WITHDRAW]: 'Block Withdraw',
};
