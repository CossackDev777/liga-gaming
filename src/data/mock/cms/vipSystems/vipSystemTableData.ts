import { VipSystem } from '@/types/vipSystemTypes';

const baseVipSystems: VipSystem[] = [
    {
        vip_config_id: 'vip-550e8400',
        tenant_id: true,
        page_name: 'FAQ',
        vip_tier: 'GOLD',
        page_id: 'VIP_PROMO_001',
        meta_title: 'FAQ Page',
        meta_description: 'Frequently Asked Questions',
        status: 'ACTIVE',
        created_by: 'Admin',
        updated_by: 'Joseph',
        created_at: 1673797800,
        updated_at: 1673797800,
    },
    {
        vip_config_id: 'vip-660e8400',
        tenant_id: true,
        page_name: 'Terms',
        vip_tier: 'PLATINUM',
        page_id: 'VIP_PROMO_002',
        meta_title: 'Terms & Conditions',
        meta_description: 'Terms & Conditions for the service',
        status: 'INACTIVE',
        created_by: 'Admin',
        updated_by: 'Joseph',
        created_at: 1673797800,
        updated_at: 1673797800,
    },
    {
        vip_config_id: 'vip-770e8400',
        tenant_id: true,
        page_name: 'FAQ',
        vip_tier: 'SILVER',
        page_id: 'VIP_PROMO_003',
        meta_title: 'FAQ Page',
        meta_description: 'Frequently Asked Questions',
        status: 'ACTIVE',
        created_by: 'Admin',
        updated_by: 'Joseph',
        created_at: 1673797800,
        updated_at: 1673797800,
    },
];

export const getMockVipSystems = (): VipSystem[] => {
    return baseVipSystems;
};
