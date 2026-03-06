import { Audit } from '@/types/auditTypes';

const eventTypes = [
    'tenant.status_changed',
    'pt_percentage.updated',
    'user.created',
    'user.deleted',
    'user.status_changed',
    'user.password_changed',
    'wallet.adjustment',
    'tenant.config_updated',
    'tenant.limits_updated',
    'promotion.created',
    'promotion.deleted',
    'payment.method_added',
    'game.provider_added',
];

const operators = [
    { id: 'admin-123', name: 'admin@ligagaming.com', role: 'super_admin' },
    { id: 'admin-456', name: 'manager@ligagaming.com', role: 'tenant_manager' },
    { id: 'admin-789', name: 'support@ligagaming.com', role: 'support_admin' },
];

const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Safari/605.1.15',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
];

const reasons = [
    'Compliance review required',
    'Performance optimization',
    'User request',
    'Security update',
    'Market adjustment',
    'VIP tier adjustment',
    'Suspicious activity detected',
    'New promotion campaign',
    'Payment option expansion',
    'Provider integration',
    'Review completed',
    'Seasonal adjustment',
    'Limit increase request',
    'Bonus credit',
];

const generateBeforeAfter = (eventType: string, index: number) => {
    switch (eventType) {
        case 'tenant.status_changed':
            return {
                before: { status: index % 2 === 0 ? 'active' : 'suspended' },
                after: { status: index % 2 === 0 ? 'suspended' : 'active' },
            };
        case 'pt_percentage.updated':
            const categories = ['sports', 'casino', 'slots'];
            const providers = ['AFB', 'EVO', 'PG', 'PP'];
            const category = categories[index % categories.length];
            const provider = providers[index % providers.length];
            const oldVal = 85.0 + (index % 10);
            const newVal = oldVal + 1.0;
            return {
                before: {
                    [`${category}.default`]: oldVal,
                    [`${category}.providers.${provider}`]: oldVal,
                },
                after: {
                    [`${category}.default`]: newVal,
                    [`${category}.providers.${provider}`]: newVal,
                },
            };
        case 'user.created':
            return {
                before: {},
                after: {
                    user_id: `user-${String(index).padStart(3, '0')}`,
                    email: `user${index}@example.com`,
                    role: 'player',
                },
            };
        case 'user.deleted':
            return {
                before: { user_id: `user-${String(index).padStart(3, '0')}`, status: 'active' },
                after: { user_id: `user-${String(index).padStart(3, '0')}`, status: 'deleted' },
            };
        case 'user.status_changed':
            return {
                before: { status: 'active' },
                after: { status: 'suspended' },
            };
        case 'wallet.adjustment':
            return {
                before: { balance: 1000.0 + index * 100 },
                after: { balance: 1500.0 + index * 100 },
            };
        case 'promotion.created':
            return {
                before: {},
                after: {
                    promotion_id: `promo-${String(index).padStart(3, '0')}`,
                    type: 'deposit_bonus',
                    percentage: 50 + (index % 5) * 10,
                },
            };
        case 'payment.method_added':
            const methods = [
                { method: 'crypto', currency: 'BTC' },
                { method: 'bank_transfer', currency: 'USD' },
                { method: 'e-wallet', currency: 'EUR' },
            ];
            return {
                before: {},
                after: methods[index % methods.length],
            };
        case 'tenant.limits_updated':
            return {
                before: { daily_withdraw_limit: 50000 + index * 5000 },
                after: { daily_withdraw_limit: 75000 + index * 5000 },
            };
        default:
            return {
                before: { value: `old_${index}` },
                after: { value: `new_${index}` },
            };
    }
};

function generateAuditLogs(count: number = 15): Audit[] {
    const logs: Audit[] = [];
    const baseTimestamp = 1742503883;

    for (let i = 0; i < count; i++) {
        const operator = operators[i % operators.length];
        const eventType = eventTypes[i % eventTypes.length];
        const { before, after } = generateBeforeAfter(eventType, i);

        logs.push({
            id: `log_${789012 - i}`,
            tenant_id: '770e8400-e29b-41d4-a716-446655440001',
            event_type: eventType,
            operator_id: operator.id,
            operator_name: operator.name,
            operator_role: operator.role,
            before,
            after,
            metadata: {
                reason: reasons[i % reasons.length],
                ticket_id: `TICK-${12345 + i}`,
            },
            ip_address: `192.168.1.${100 + i}`,
            user_agent: userAgents[i % userAgents.length],
            created_at: baseTimestamp - i * 500,
        });
    }

    return logs;
}

export const getMockAuditLogs = () => {
    return generateAuditLogs(15);
};
