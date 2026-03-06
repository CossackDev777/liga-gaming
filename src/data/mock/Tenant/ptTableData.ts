import { PtManagementTableDataType } from "@/types/ptTypes";


const basePtTemplates = [
    {
        id: "standard-whitelabel",
        name: "Standard Whitelabel",
        description: "Balanced configuration for typical whitelabel partners",
        pt_percentage_by_category: {
            casino: [
                { provider: "pragmatic_play", provider_name: "Pragmatic Play", pt_percentage: 85.0 },
                { provider: "evolution", provider_name: "Evolution Gaming", pt_percentage: 85.0 }
            ],
            sports: [
                { provider: "afb_sports", provider_name: "AFB Sports", pt_percentage: 88.0 },
                { provider: "ibc_sports", provider_name: "IBC Sports", pt_percentage: 88.0 }
            ],
            slots: [
                { provider: "jili", provider_name: "JILI", pt_percentage: 87.0 },
                { provider: "pg_soft", provider_name: "PG Soft", pt_percentage: 87.0 },
                { provider: "pg_soft", provider_name: "PG Soft", pt_percentage: 87.0 },
                { provider: "pg_soft", provider_name: "PG Soft", pt_percentage: 87.0 },
                { provider: "pg_soft", provider_name: "PG Soft", pt_percentage: 87.0 },
                { provider: "pg_soft", provider_name: "PG Soft", pt_percentage: 87.0 }
            ]
        },
        created_at: 1731503883,
        updated_at: 1742503883
    },
    {
        id: "aggressive-whitelabel",
        name: "Aggressive Whitelabel",
        description: "Higher for premium partners with volume commitments",
        pt_percentage_by_category: {
            casino: [
                { provider: "pragmatic_play", provider_name: "Pragmatic Play", pt_percentage: 88.0 },
                { provider: "evolution", provider_name: "Evolution Gaming", pt_percentage: 88.0 }
            ],
            sports: [
                { provider: "afb_sports", provider_name: "AFB Sports", pt_percentage: 91.0 },
                { provider: "ibc_sports", provider_name: "IBC Sports", pt_percentage: 90.0 }
            ],
            slots: [
                { provider: "jili", provider_name: "JILI", pt_percentage: 89.0 },
                { provider: "pg_soft", provider_name: "PG Soft", pt_percentage: 89.0 }
            ]
        },
        created_at: 1731503883,
        updated_at: 1742503883
    }
];

const baseProviders = {
    slots: [
        {
            provider: "pragmatic_play",
            provider_name: "Pragmatic Play",
            status: "ACTIVE"
        },
        {
            provider: "pg_soft",
            provider_name: "PG Soft",
            status: "ACTIVE"
        },
        {
            provider: "jili",
            provider_name: "JILI",
            status: "ACTIVE"
        },
        {
            provider: "netent",
            provider_name: "NetEnt",
            status: "ACTIVE"
        }
    ],
    casino: [
        {
            provider: "evolution",
            provider_name: "Evolution Gaming",
            status: "ACTIVE"
        },
        {
            provider: "pragmatic_live",
            provider_name: "Pragmatic Play Live",
            status: "ACTIVE"
        },
        {
            provider: "ezugi",
            provider_name: "Ezugi",
            status: "ACTIVE"
        }
    ],
    sports: [
        {
            provider: "afb_sports",
            provider_name: "AFB Sports",
            status: "ACTIVE"
        },
        {
            provider: "ibc_sports",
            provider_name: "IBC Sports",
            status: "ACTIVE"
        },
        {
            provider: "sbo_sports",
            provider_name: "SBO Sports",
            status: "ACTIVE"
        },
        {
            provider: "tf_sports",
            provider_name: "TF Sports",
            status: "ACTIVE"
        }
    ],
    lottery: [
        {
            provider: "lottery_mart",
            provider_name: "Lottery Mart",
            status: "ACTIVE"
        }
    ],
    cockfight: [
        {
            provider: "sv388",
            provider_name: "SV388",
            status: "ACTIVE"
        },
        {
            provider: "digmaan",
            provider_name: "Digmaan",
            status: "ACTIVE"
        }
    ]
}
export const getMockTenantByTenantId = (tenantId: string) => {
    return {
        id: tenantId,
        code: "WL001",
        name: "Premium Gaming Partner",
        type: "whitelabel",
        status: "active",
        timezone: "America/Los_Angeles",
        accepted_currencies: ["USD", "EUR", "GBP"],
        pt_template: {
            id: "standard-whitelabel",
            name: "Standard Whitelabel Template",
            description: "Default configuration for whitelabel partners"
        },
        system_access: {
            promotion_enabled: true,
            vip_system_enabled: true,
            affiliate_enabled: false,
            achievement_enabled: true,
            rebate_enabled: true,
            cashback_enabled: true,
            referral_enabled: true
        },
        theme: {
            id: "sports-pro",
            name: "Sports Pro Theme"
        },
        whitelisted_ips: [
            "203.0.113.0",
            "198.51.100.5",
            "192.168.1.100"
        ],
        root_admin_username: "wl001_admin",
        created_at: 1742503883,
        updated_at: 1742507483,
    };
};
export const getMockPtTemplates = (): PtManagementTableDataType[] => {
    return basePtTemplates
}
export const getMockProviders = () => {
    return baseProviders
}