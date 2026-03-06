const actions = [
    'UPDATE_TENANT_LANGUAGES',
    'UPDATE_TENANT_BRANDING',
    'UPDATE_SYSTEM_ACCESS',
    'UPDATE_TENANT_COLORS',
    'UPDATE_TENANT_THEME',
    'UPDATE_TENANT_CURRENCIES',
    'UPDATE_PT_TEMPLATE',
    'UPDATE_TENANT_COUNTRY',
    'UPDATE_TENANT_TIMEZONE',
    'UPDATE_WHITELISTED_IPS',
];

const oldValues = [
    { languages: ['en'] },
    { logo_url: 'https://cdn.example.com/old-logo.png' },
    { promotion_enabled: false },
    { primary: '#000000', secondary: '#FFFFFF' },
    { theme_id: 'theme-001' },
    { currencies: ['USD'] },
    { template_id: 'pt-001' },
    { country: 'US' },
    { timezone: 'America/New_York' },
    { ips: ['192.168.1.1'] },
];

const newValues = [
    { languages: ['en', 'zh', 'es'] },
    { logo_url: 'https://cdn.example.com/new-logo.png' },
    { promotion_enabled: true },
    { primary: '#FF5733', secondary: '#33FF57' },
    { theme_id: 'theme-002' },
    { currencies: ['USD', 'EUR', 'GBP'] },
    { template_id: 'pt-002' },
    { country: 'GB' },
    { timezone: 'Europe/London' },
    { ips: ['192.168.1.1', '192.168.1.2'] },
];

const reasons = [
    'Multi-language support',
    'Brand refresh',
    'Enable promotions module',
    'Theme customization',
    'UI refresh',
    'Multi-currency support',
    'Updated PT configuration',
    'Region change',
    'Timezone alignment',
    'Add new office IP',
];

const ipAddresses = ['192.168.1.100', '192.168.1.105', '192.168.1.110'];
const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
];

const generateConfigurationLogs = (count: number) => {
    const logs = [];
    const baseTimestamp = 1742503883;
    const baseTenantId = '660e8400-e29b-41d4-a716-446655440001';

    for (let i = 0; i < count; i++) {
        const actionIndex = i % actions.length;
        logs.push({
            audit_id: `audit-${String(i).padStart(4, '0')}`,
            tenant_id: baseTenantId,
            action: actions[actionIndex],
            old_value: oldValues[actionIndex],
            new_value: newValues[actionIndex],
            admin_user_id: `admin-${(i % 3) + 2}`,
            ip_address: ipAddresses[i % ipAddresses.length],
            user_agent: userAgents[i % userAgents.length],
            reason: reasons[actionIndex],
            timestamp: baseTimestamp - i * 500,
        });
    }

    return logs;
};

export const getMockConfigurationLogs = () => {
    return generateConfigurationLogs(15);
};
