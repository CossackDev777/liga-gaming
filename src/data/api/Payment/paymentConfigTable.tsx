import { getAccessToken, getTenantId } from '@/utils/authStorage';
import { PAYMENT_API_BASE_URL } from '@/lib/config';
import {
    CurrencyConfig,
    DepositConfig,
    WithdrawalConfig,
    WithdrawalCurrencyConfig,
    DepositConfigResponse,
    WithdrawalConfigResponse,
    DepositConfigUpdateRequest,
    WithdrawalConfigUpdateRequest,
    ConfigUpdateResponse,
    PaymentConfig,
    PaymentConfigResponse,
    PaymentConfigUpdateRequest,
    PaymentConfigUpdateResponse,
    QuickDepositConfig,
    QuickDepositsResponse,
    UpdateQuickDepositResponse,
    PaymentTypesResponse,
    PaymentTypesUpdateRequest,
    PaymentTypesUpdateResponse,
} from '@/types/paymentTypes';

// Re-export types for backwards compatibility
export type {
    CurrencyConfig,
    DepositConfig,
    WithdrawalConfig,
    WithdrawalCurrencyConfig,
    DepositConfigResponse,
    WithdrawalConfigResponse,
    DepositConfigUpdateRequest,
    WithdrawalConfigUpdateRequest,
    ConfigUpdateResponse,
    PaymentConfig,
    PaymentConfigResponse,
    PaymentConfigUpdateRequest,
    PaymentConfigUpdateResponse,
    QuickDepositConfig,
    QuickDepositsResponse,
    UpdateQuickDepositResponse,
    PaymentTypesResponse,
    PaymentTypesUpdateRequest,
    PaymentTypesUpdateResponse,
};

// ============ HELPER FUNCTIONS ============

const getUserIdFromToken = (): string | null => {
    const token = getAccessToken();
    if (!token) return null;

    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;
        const payload = JSON.parse(atob(parts[1]));
        return payload.sub || null;
    } catch {
        return null;
    }
};

const getHeaders = (): HeadersInit => {
    const token = getAccessToken();
    const tenantId = getTenantId();
    const userId = getUserIdFromToken();

    return {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(tenantId && { 'X-Tenant-ID': tenantId }),
        ...(userId && { 'X-Admin-User-ID': userId }),
        'X-Request-ID': `req-${Date.now()}`,
    };
};

// ============================================
// User-Friendly Error Messages
// ============================================

const userFriendlyErrors: Record<string, string> = {
    UNAUTHORIZED: 'Your session has expired. Please log in again.',
    FORBIDDEN: 'You do not have permission to perform this action.',
    TENANT_NOT_FOUND: 'Tenant configuration not found.',
    VALIDATION_ERROR: 'Invalid configuration values provided.',
    INVALID_CURRENCY: 'Invalid currency code provided.',
    INVALID_LIMITS: 'Invalid limit configuration. Please check your amounts.',
    CURRENCY_NOT_SUPPORTED: 'Currency not supported by tenant.',
    INSUFFICIENT_PERMISSIONS: 'You do not have permission to update payment configuration.',
    INVALID_AMOUNTS: 'Invalid amounts provided. Amounts must be positive numbers.',
    TOO_MANY_AMOUNTS: 'Too many amounts provided. Maximum 6 amounts allowed.',
    CURRENCY_NOT_FOUND: 'Currency not supported.',
    AMOUNT_EXCEEDS_LIMIT: 'One or more amounts exceed the deposit limit.',
    INVALID_PAYMENT_TYPES: 'At least one payment type must be enabled.',
    INTERNAL_ERROR: 'An unexpected error occurred. Please try again.',
};

function getUserFriendlyError(errorCode: string, defaultMessage: string): string {
    return userFriendlyErrors[errorCode] || defaultMessage;
}

// ============================================
// Deposit Configuration API
// ============================================

export async function fetchDepositConfig(): Promise<DepositConfigResponse> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/config/deposit`, {
        headers: getHeaders(),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to fetch deposit configuration',
            ),
        );
    }

    return res.json();
}

export async function updateDepositConfig(
    updates: DepositConfigUpdateRequest,
): Promise<ConfigUpdateResponse> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/config/deposit`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to update deposit configuration',
            ),
        );
    }

    return res.json();
}

// ============================================
// Withdrawal Configuration API
// ============================================

export async function fetchWithdrawalConfig(): Promise<WithdrawalConfigResponse> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/config/withdrawal`, {
        headers: getHeaders(),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to fetch withdrawal configuration',
            ),
        );
    }

    return res.json();
}

export async function updateWithdrawalConfig(
    updates: WithdrawalConfigUpdateRequest,
): Promise<ConfigUpdateResponse> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/config/withdrawal`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to update withdrawal configuration',
            ),
        );
    }

    return res.json();
}

// ============================================
// Legacy Combined Config API (for backwards compatibility)
// ============================================

export async function fetchPaymentConfig(): Promise<PaymentConfigResponse> {
    // Fetch both deposit and withdrawal configs and combine them
    const [depositRes, withdrawalRes] = await Promise.all([
        fetch(`${PAYMENT_API_BASE_URL}/payment/config/deposit`, {
            headers: getHeaders(),
        }),
        fetch(`${PAYMENT_API_BASE_URL}/payment/config/withdrawal`, {
            headers: getHeaders(),
        }),
    ]);

    if (!depositRes.ok) {
        const error = await depositRes.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to fetch payment configuration',
            ),
        );
    }

    if (!withdrawalRes.ok) {
        const error = await withdrawalRes.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to fetch payment configuration',
            ),
        );
    }

    const depositData = await depositRes.json();
    const withdrawalData = await withdrawalRes.json();

    // Transform to legacy format
    const depositConfig = depositData.deposit_config;
    const withdrawalConfig = withdrawalData.withdrawal_config;

    // Extract currency configs
    const currencies = Object.keys(depositConfig).filter((k) => k !== 'auto_approval_enabled');

    const payment_config: PaymentConfig = {
        deposit: {
            min_amount: {},
            max_amount: {},
            daily_limit: {},
            auto_approval: {
                enabled: depositConfig.auto_approval_enabled || false,
                threshold: {},
            },
        },
        withdrawal: {
            min_amount: {},
            max_amount: {},
            daily_limit: {},
            require_kyc_above: {},
            auto_approval: {
                enabled: withdrawalConfig.auto_approval_enabled || false,
                threshold: {},
            },
        },
    };

    currencies.forEach((currency) => {
        const depCfg = depositConfig[currency] as CurrencyConfig;
        if (depCfg && typeof depCfg === 'object') {
            payment_config.deposit.min_amount[currency] = depCfg.min_amount;
            payment_config.deposit.max_amount[currency] = depCfg.max_amount;
            payment_config.deposit.daily_limit[currency] = depCfg.daily_limit;
            payment_config.deposit.auto_approval.threshold[currency] =
                depCfg.auto_approval_threshold;
        }
    });

    const wdCurrencies = Object.keys(withdrawalConfig).filter((k) => k !== 'auto_approval_enabled');
    wdCurrencies.forEach((currency) => {
        const wdCfg = withdrawalConfig[currency] as WithdrawalCurrencyConfig;
        if (wdCfg && typeof wdCfg === 'object') {
            payment_config.withdrawal.min_amount[currency] = wdCfg.min_amount;
            payment_config.withdrawal.max_amount[currency] = wdCfg.max_amount;
            payment_config.withdrawal.daily_limit[currency] = wdCfg.daily_limit;
            payment_config.withdrawal.require_kyc_above[currency] = wdCfg.require_kyc_above;
            payment_config.withdrawal.auto_approval.threshold[currency] =
                wdCfg.auto_approval_threshold;
        }
    });

    return {
        tenant_id: depositData.tenant_id,
        tenant_name: '',
        parent_tenant_id: null,
        payment_config,
        last_updated: depositData.last_updated,
        updated_by: depositData.updated_by,
        timestamp: depositData.timestamp,
        request_id: depositData.request_id,
    };
}

export async function updatePaymentConfig(
    updates: PaymentConfigUpdateRequest,
): Promise<PaymentConfigUpdateResponse> {
    const promises: Promise<Response>[] = [];

    if (updates.deposit) {
        // Transform to new format
        const depositUpdate: DepositConfigUpdateRequest = {};
        if (updates.deposit.auto_approval?.enabled !== undefined) {
            depositUpdate.auto_approval_enabled = updates.deposit.auto_approval.enabled;
        }
        // Add currency-specific updates if needed

        promises.push(
            fetch(`${PAYMENT_API_BASE_URL}/payment/config/deposit`, {
                method: 'PATCH',
                headers: getHeaders(),
                body: JSON.stringify(depositUpdate),
            }),
        );
    }

    if (updates.withdrawal) {
        const withdrawalUpdate: WithdrawalConfigUpdateRequest = {};
        if (updates.withdrawal.auto_approval?.enabled !== undefined) {
            withdrawalUpdate.auto_approval_enabled = updates.withdrawal.auto_approval.enabled;
        }

        promises.push(
            fetch(`${PAYMENT_API_BASE_URL}/payment/config/withdrawal`, {
                method: 'PATCH',
                headers: getHeaders(),
                body: JSON.stringify(withdrawalUpdate),
            }),
        );
    }

    const responses = await Promise.all(promises);

    for (const res of responses) {
        if (!res.ok) {
            const error = await res.json();
            throw new Error(
                getUserFriendlyError(
                    error.error_code,
                    error.message || error.error || 'Failed to update payment configuration',
                ),
            );
        }
    }

    return {
        success: true,
        message: 'Payment configuration updated successfully',
        timestamp: Date.now(),
        request_id: `req-${Date.now()}`,
    };
}

// ============================================
// Quick Deposits API
// ============================================

export async function fetchQuickDeposits(): Promise<QuickDepositsResponse> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/quick-deposits`, {
        headers: getHeaders(),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to fetch quick deposit configuration',
            ),
        );
    }

    return res.json();
}

export async function updateQuickDeposit(
    currencyId: string,
    amounts: number[],
): Promise<UpdateQuickDepositResponse> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/quick-deposits/${currencyId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ amounts }),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to update quick deposit configuration',
            ),
        );
    }

    return res.json();
}

// ============================================
// Payment Types API
// ============================================

export async function fetchPaymentTypes(): Promise<PaymentTypesResponse> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/accept-payment-types`, {
        headers: getHeaders(),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to fetch payment types configuration',
            ),
        );
    }

    return res.json();
}

export async function updatePaymentTypes(
    updates: PaymentTypesUpdateRequest,
): Promise<PaymentTypesUpdateResponse> {
    const res = await fetch(`${PAYMENT_API_BASE_URL}/payment/accept-payment-types`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify(updates),
    });

    if (!res.ok) {
        const error = await res.json();
        throw new Error(
            getUserFriendlyError(
                error.error_code,
                error.message || error.error || 'Failed to update payment types configuration',
            ),
        );
    }

    return res.json();
}

// ============================================
// Validation Utilities
// ============================================

export function validateCurrencyAmounts(
    amounts: Record<string, number>,
    type: 'min' | 'max' | 'daily',
): string[] {
    const errors: string[] = [];

    Object.entries(amounts).forEach(([currency, amount]) => {
        if (amount <= 0) {
            errors.push(`${type} amount for ${currency} must be positive`);
        }
        if (!Number.isFinite(amount)) {
            errors.push(`${type} amount for ${currency} must be a valid number`);
        }
    });

    return errors;
}

export function validateLimitHierarchy(
    minAmounts: Record<string, number>,
    maxAmounts: Record<string, number>,
    dailyLimits: Record<string, number>,
): string[] {
    const errors: string[] = [];

    Object.keys(minAmounts).forEach((currency) => {
        const min = minAmounts[currency];
        const max = maxAmounts[currency];
        const daily = dailyLimits[currency];

        if (max && min >= max) {
            errors.push(`Maximum amount must be greater than minimum amount for ${currency}`);
        }

        if (daily && max && daily < max) {
            errors.push(
                `Daily limit must be greater than or equal to maximum amount for ${currency}`,
            );
        }
    });

    return errors;
}

export function validateQuickDepositAmounts(amounts: number[]): string[] {
    const errors: string[] = [];

    if (amounts.length === 0) {
        errors.push('At least one amount must be provided');
    }

    if (amounts.length > 6) {
        errors.push('Maximum 6 amounts allowed');
    }

    amounts.forEach((amount, index) => {
        if (amount <= 0) {
            errors.push(`Amount ${index + 1} must be positive`);
        }
        if (!Number.isFinite(amount)) {
            errors.push(`Amount ${index + 1} must be a valid number`);
        }
    });

    const uniqueAmounts = new Set(amounts);
    if (uniqueAmounts.size !== amounts.length) {
        errors.push('Duplicate amounts are not allowed');
    }

    return errors;
}

export function formatCurrencyAmount(amount: number, currency: string): string {
    const symbols: Record<string, string> = {
        USD: '$',
        EUR: '€',
        GBP: '£',
        THB: '฿',
        MYR: 'RM',
        SGD: 'S$',
    };

    const symbol = symbols[currency] || currency;
    return `${symbol}${amount.toLocaleString()}`;
}

export function parseCurrencyInput(input: string): number {
    const cleaned = input.replace(/[^\d.]/g, '');
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) ? 0 : parsed;
}
