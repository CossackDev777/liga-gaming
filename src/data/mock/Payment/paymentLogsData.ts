import { v4 as uuid } from 'uuid';

export interface AuditLogEntry {
    audit_id: string;
    username: string;
    occurred_at: number;
    action_type: string;
    before: object;
    after: object;
    ip_address: string;
    device_id: string;
    device_name: string;
    browser_fingerprint: string;
    system_reason: string;
    admin_remark: string;
}

export interface AuditLogsResponse {
    logs: AuditLogEntry[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
    timestamp: number;
    request_id: string;
}

export interface UpdateRemarkParams {
    admin_remark: string;
}

export interface UpdateRemarkResponse {
    audit_id: string;
    admin_remark: string;
    updated_by: string;
    updated_at: number;
    timestamp: number;
    request_id: string;
}

const mockAuditLogs: AuditLogEntry[] = [
    {
        audit_id: 'audit-123e4567-e89b-12d3-a456-426614174000',
        username: 'admin@tenant.com',
        occurred_at: 1742503883,
        action_type: 'DEPOSIT_MANUAL_APPROVAL',
        before: {
            status: 'PENDING_APPROVAL',
            deposit_id: 'dep-abc123456',
            player_username: 'player_john_doe',
            amount: 1000.0,
            currency: 'USD',
        },
        after: {
            status: 'COMPLETED',
            deposit_id: 'dep-abc123456',
            player_username: 'player_john_doe',
            amount: 1000.0,
            currency: 'USD',
        },
        ip_address: '192.168.1.100',
        device_id: 'dev-987654321',
        device_name: 'Chrome on Windows',
        browser_fingerprint: 'fp-hash-abc123def',
        system_reason: 'Transaction approved after KYC verification',
        admin_remark: 'Documents verified manually - all clear',
    },
    {
        audit_id: 'audit-234e5678-e89b-12d3-a456-426614174001',
        username: 'finance_admin',
        occurred_at: 1742503900,
        action_type: 'WITHDRAWAL_APPROVED',
        before: {
            status: 'PENDING',
            withdrawal_id: 'wth-xyz789012',
            player_username: 'vip_player_88',
            amount: 1000.0,
            currency: 'USD',
        },
        after: {
            status: 'APPROVED',
            withdrawal_id: 'wth-xyz789012',
            player_username: 'vip_player_88',
            amount: 1000.0,
            currency: 'USD',
            refund_amount: 950.0,
        },
        ip_address: '192.168.1.101',
        device_id: 'dev-123456789',
        device_name: 'Safari on MacBook Pro',
        browser_fingerprint: 'fp-hash-xyz789ghi',
        system_reason: 'Partial refund due to processing fee',
        admin_remark: 'Customer complaint resolved - agreed to partial refund',
    },
    {
        audit_id: 'audit-345e6789-e89b-12d3-a456-426614174002',
        username: 'risk_admin',
        occurred_at: 1742503820,
        action_type: 'DEPOSIT_BLOCKED',
        before: {
            status: 'PROCESSING',
            deposit_id: 'dep-def456789',
            player_username: 'suspicious_user',
            amount: 5000.0,
            currency: 'USD',
        },
        after: {
            status: 'BLOCKED',
            deposit_id: 'dep-def456789',
            player_username: 'suspicious_user',
            amount: 5000.0,
            currency: 'USD',
            block_reason: 'SUSPICIOUS_ACTIVITY',
        },
        ip_address: '10.0.0.50',
        device_id: 'dev-555666777',
        device_name: 'Firefox on Ubuntu',
        browser_fingerprint: 'fp-hash-def456ghi',
        system_reason: 'Automated fraud detection triggered',
        admin_remark: '',
    },
    {
        audit_id: 'audit-456e7890-e89b-12d3-a456-426614174003',
        username: 'admin@tenant.com',
        occurred_at: 1742503750,
        action_type: 'GATEWAY_CONFIG_UPDATED',
        before: {
            is_enabled: false,
            min_amount: 10.0,
        },
        after: {
            is_enabled: true,
            min_amount: 25.0,
        },
        ip_address: '192.168.1.100',
        device_id: 'dev-987654321',
        device_name: 'Chrome on Windows',
        browser_fingerprint: 'fp-hash-abc123def',
        system_reason: 'Gateway configuration modified',
        admin_remark: 'Updated minimum amount per compliance requirements',
    },
    {
        audit_id: 'audit-567e8901-e89b-12d3-a456-426614174004',
        username: 'support_admin',
        occurred_at: 1742503680,
        action_type: 'WITHDRAWAL_STATUS_OVERRIDE',
        before: {
            status: 'FAILED',
            withdrawal_id: 'wth-ghi123456',
            player_username: 'lucky_player_77',
            amount: 500.0,
            currency: 'USD',
        },
        after: {
            status: 'COMPLETED',
            withdrawal_id: 'wth-ghi123456',
            player_username: 'lucky_player_77',
            amount: 500.0,
            currency: 'USD',
        },
        ip_address: '172.16.0.25',
        device_id: 'dev-888999000',
        device_name: 'Edge on Windows',
        browser_fingerprint: 'fp-hash-ghi789jkl',
        system_reason: 'Manual status override by support',
        admin_remark: 'Payment was successful but gateway callback failed - manually confirmed',
    },
];

function generateAdditionalAuditLogs(count: number): AuditLogEntry[] {
    const actionTypes = [
        'DEPOSIT_MANUAL_APPROVAL',
        'WITHDRAWAL_APPROVED',
        'DEPOSIT_CONFIRMED',
        'WITHDRAWAL_REJECTED',
        'DEPOSIT_BLOCKED',
        'WITHDRAWAL_STATUS_OVERRIDE',
        'GATEWAY_CONFIG_UPDATED',
        'KYC_STATUS_UPDATED',
        'LIMIT_ADJUSTMENT',
    ];

    const usernames = [
        'admin@tenant.com',
        'finance_admin',
        'risk_admin',
        'support_admin',
        'compliance_admin',
    ];

    const playerUsernames = [
        'player001',
        'player002',
        'vip_player_88',
        'lucky_player_77',
        'newbie_123',
        'pro_gamer',
        'high_roller',
    ];

    const statuses = [
        'PENDING',
        'COMPLETED',
        'APPROVED',
        'REJECTED',
        'FAILED',
        'PROCESSING',
        'BLOCKED',
    ];

    const deviceNames = [
        'Chrome on Windows',
        'Safari on MacBook Pro',
        'Firefox on Ubuntu',
        'Edge on Windows',
        'Chrome on macOS',
    ];

    const logs: AuditLogEntry[] = [];
    const baseTime = 1742503000;

    for (let i = 0; i < count; i++) {
        const actionType = actionTypes[Math.floor(Math.random() * actionTypes.length)];
        const isDeposit = actionType.includes('DEPOSIT');
        const isWithdrawal = actionType.includes('WITHDRAWAL');
        const isTransaction = isDeposit || isWithdrawal;

        let before: Record<string, unknown> = {};
        let after: Record<string, unknown> = {};

        if (isTransaction) {
            const transactionId = isDeposit
                ? `dep-${Math.random().toString(36).substr(2, 9)}`
                : `wth-${Math.random().toString(36).substr(2, 9)}`;

            const playerUsername =
                playerUsernames[Math.floor(Math.random() * playerUsernames.length)];
            const amount = Math.floor(Math.random() * 10000) + 100;
            const beforeStatus = statuses[Math.floor(Math.random() * statuses.length)];
            const afterStatus = statuses[Math.floor(Math.random() * statuses.length)];

            before = {
                status: beforeStatus,
                ...(isDeposit ? { deposit_id: transactionId } : { withdrawal_id: transactionId }),
                player_username: playerUsername,
                amount: amount,
                currency: 'USD',
            };

            after = {
                status: afterStatus,
                ...(isDeposit ? { deposit_id: transactionId } : { withdrawal_id: transactionId }),
                player_username: playerUsername,
                amount: amount,
                currency: 'USD',
            };
        } else {
            before = { status: 'PENDING' };
            after = { status: 'COMPLETED' };
        }

        logs.push({
            audit_id: `audit-${uuid()}`,
            username: usernames[Math.floor(Math.random() * usernames.length)],
            occurred_at: baseTime + i * 300 + Math.floor(Math.random() * 300),
            action_type: actionType,
            before: before,
            after: after,
            ip_address: `192.168.1.${100 + Math.floor(Math.random() * 50)}`,
            device_id: `dev-${Math.random().toString(36).substr(2, 9)}`,
            device_name: deviceNames[Math.floor(Math.random() * deviceNames.length)],
            browser_fingerprint: `fp-hash-${Math.random().toString(36).substr(2, 9)}`,
            system_reason: 'System generated audit entry',
            admin_remark: Math.random() > 0.7 ? `Admin comment ${i + 1}` : '',
        });
    }

    return logs;
}

const allMockAuditLogs = [...mockAuditLogs, ...generateAdditionalAuditLogs(200)];

declare global {
    var mockAuditLogsGlobal: Record<string, AuditLogEntry[]> | undefined;
}

if (!globalThis.mockAuditLogsGlobal) {
    globalThis.mockAuditLogsGlobal = {};
}

const mockTenantAuditLogs = globalThis.mockAuditLogsGlobal;

export function getMockAuditLogs(
    tenantId: string,
    filters: {
        action_type?: string;
        resource_type?: string;
        resource_id?: string;
        user_id?: string;
        date_from?: number;
        date_to?: number;
        ip_address?: string;
        page?: number;
        page_size?: number;
        sort_by?: string;
        sort_order?: string;
    } = {},
): AuditLogsResponse {
    if (!mockTenantAuditLogs[tenantId]) {
        mockTenantAuditLogs[tenantId] = [...allMockAuditLogs];
    }

    let logs = [...mockTenantAuditLogs[tenantId]];

    if (filters.action_type) {
        logs = logs.filter((log) => log.action_type === filters.action_type);
    }

    if (filters.user_id) {
        const userId = filters.user_id;
        logs = logs.filter((log) => log.username.includes(userId));
    }

    if (filters.date_from) {
        logs = logs.filter((log) => log.occurred_at >= filters.date_from!);
    }

    if (filters.date_to) {
        logs = logs.filter((log) => log.occurred_at <= filters.date_to!);
    }

    if (filters.ip_address) {
        logs = logs.filter((log) => log.ip_address === filters.ip_address);
    }

    const sortBy = filters.sort_by || 'occurred_at';
    const sortOrder = filters.sort_order || 'desc';

    logs.sort((a, b) => {
        let aValue = a[sortBy as keyof AuditLogEntry];
        let bValue = b[sortBy as keyof AuditLogEntry];

        if (typeof aValue === 'string') {
            aValue = aValue.toLowerCase();
            bValue = (bValue as string).toLowerCase();
        }

        if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
        return 0;
    });

    const page = filters.page || 1;
    const pageSize = filters.page_size || 20;
    const totalCount = logs.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedLogs = logs.slice(startIndex, endIndex);

    return {
        logs: paginatedLogs,
        page,
        page_size: pageSize,
        total_count: totalCount,
        total_pages: totalPages,
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    };
}

export function updateMockAuditRemark(
    tenantId: string,
    auditId: string,
    adminRemark: string,
    updatedBy: string,
): UpdateRemarkResponse {
    if (!mockTenantAuditLogs[tenantId]) {
        throw new Error('AUDIT_NOT_FOUND');
    }

    const logIndex = mockTenantAuditLogs[tenantId].findIndex((log) => log.audit_id === auditId);

    if (logIndex === -1) {
        throw new Error('AUDIT_NOT_FOUND');
    }

    mockTenantAuditLogs[tenantId][logIndex].admin_remark = adminRemark;

    const metaAuditEntry: AuditLogEntry = {
        audit_id: `audit-${uuid()}`,
        username: updatedBy,
        occurred_at: Math.floor(Date.now() / 1000),
        action_type: 'AUDIT_REMARK_UPDATED',
        before: {
            admin_remark: mockTenantAuditLogs[tenantId][logIndex].admin_remark,
        },
        after: {
            admin_remark: adminRemark,
        },
        ip_address: '192.168.1.100',
        device_id: 'dev-system',
        device_name: 'Admin Panel',
        browser_fingerprint: 'fp-admin-system',
        system_reason: `Admin remark updated for audit ${auditId}`,
        admin_remark: '',
    };

    mockTenantAuditLogs[tenantId].unshift(metaAuditEntry);

    return {
        audit_id: auditId,
        admin_remark: adminRemark,
        updated_by: updatedBy,
        updated_at: Math.floor(Date.now() / 1000),
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    };
}
