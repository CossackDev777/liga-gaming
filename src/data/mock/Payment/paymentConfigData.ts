import { v4 as uuid } from 'uuid';

export interface CurrencyLimits {
  [currency: string]: number;
}

export interface AutoApprovalConfig {
  enabled: boolean;
  threshold: CurrencyLimits;
}

export interface DepositConfig {
  min_amount: CurrencyLimits;
  max_amount: CurrencyLimits;
  daily_limit: CurrencyLimits;
  auto_approval: AutoApprovalConfig;
}

export interface WithdrawalConfig {
  min_amount: CurrencyLimits;
  max_amount: CurrencyLimits;
  daily_limit: CurrencyLimits;
  require_kyc_above: CurrencyLimits;
  auto_approval: AutoApprovalConfig;
}

export interface PaymentConfig {
  deposit: DepositConfig;
  withdrawal: WithdrawalConfig;
}

export interface PaymentConfigUpdateRequest {
  deposit?: Partial<DepositConfig>;
  withdrawal?: Partial<WithdrawalConfig>;
}

export interface QuickDepositConfig {
  config_id: string;
  currency_id: string;
  amounts: number[];
  updated_at: number;
  updated_by: string;
}

export interface PaymentTypes {
  accepts_fiat: boolean;
  accepts_crypto: boolean;
  quick_deposit_enabled: boolean;
  last_updated: number;
  updated_by: string;
}

export interface PaymentTypesUpdateRequest {
  accepts_fiat?: boolean;
  accepts_crypto?: boolean;
}

function generateDefaultPaymentConfig(): PaymentConfig {
  return {
    deposit: {
      min_amount: {
        USD: 10,
        EUR: 10,
        GBP: 8,
        THB: 300,
        MYR: 45,
        SGD: 15,
      },
      max_amount: {
        USD: 10000,
        EUR: 8000,
        GBP: 7000,
        THB: 300000,
        MYR: 45000,
        SGD: 13000,
      },
      daily_limit: {
        USD: 50000,
        EUR: 40000,
        GBP: 35000,
        THB: 1500000,
        MYR: 200000,
        SGD: 65000,
      },
      auto_approval: {
        enabled: true,
        threshold: {
          USD: 100,
          EUR: 100,
          GBP: 80,
          THB: 3000,
          MYR: 450,
          SGD: 150,
        },
      },
    },
    withdrawal: {
      min_amount: {
        USD: 20,
        EUR: 20,
        GBP: 15,
        THB: 600,
        MYR: 90,
        SGD: 30,
      },
      max_amount: {
        USD: 5000,
        EUR: 4000,
        GBP: 3500,
        THB: 150000,
        MYR: 22500,
        SGD: 6500,
      },
      daily_limit: {
        USD: 10000,
        EUR: 8000,
        GBP: 7000,
        THB: 300000,
        MYR: 45000,
        SGD: 13000,
      },
      require_kyc_above: {
        USD: 2000,
        EUR: 2000,
        GBP: 1500,
        THB: 60000,
        MYR: 9000,
        SGD: 2600,
      },
      auto_approval: {
        enabled: true,
        threshold: {
          USD: 1000,
          EUR: 800,
          GBP: 700,
          THB: 30000,
          MYR: 4500,
          SGD: 1300,
        },
      },
    },
  };
}

function generateDefaultQuickDeposits(): QuickDepositConfig[] {
  const now = Math.floor(Date.now() / 1000);

  return [
    {
      config_id: `qdc-${uuid()}`,
      currency_id: 'USD',
      amounts: [100, 500, 1000, 2500, 5000, 10000],
      updated_at: now - 3600,
      updated_by: 'admin-123',
    },
    {
      config_id: `qdc-${uuid()}`,
      currency_id: 'EUR',
      amounts: [100, 400, 800, 2000, 4000, 8000],
      updated_at: now - 3600,
      updated_by: 'admin-123',
    },
    {
      config_id: `qdc-${uuid()}`,
      currency_id: 'THB',
      amounts: [500, 1000, 3000, 5000, 10000, 30000],
      updated_at: now - 3600,
      updated_by: 'admin-123',
    },
    {
      config_id: `qdc-${uuid()}`,
      currency_id: 'MYR',
      amounts: [50, 200, 500, 1000, 2000, 5000],
      updated_at: now - 3600,
      updated_by: 'admin-123',
    },
  ];
}

function generateDefaultPaymentTypes(): PaymentTypes {
  return {
    accepts_fiat: true,
    accepts_crypto: true,
    quick_deposit_enabled: true,
    last_updated: Math.floor(Date.now() / 1000) - 3600,
    updated_by: 'admin-123',
  };
}

declare global {
  var mockPaymentConfigsGlobal: Record<string, PaymentConfig> | undefined;
  var mockQuickDepositsGlobal: Record<string, QuickDepositConfig[]> | undefined;
  var mockPaymentTypesGlobal: Record<string, PaymentTypes> | undefined;
}

if (!globalThis.mockPaymentConfigsGlobal) {
  globalThis.mockPaymentConfigsGlobal = {};
}
if (!globalThis.mockQuickDepositsGlobal) {
  globalThis.mockQuickDepositsGlobal = {};
}
if (!globalThis.mockPaymentTypesGlobal) {
  globalThis.mockPaymentTypesGlobal = {};
}

const mockPaymentConfigs = globalThis.mockPaymentConfigsGlobal;
const mockQuickDeposits = globalThis.mockQuickDepositsGlobal;
const mockPaymentTypes = globalThis.mockPaymentTypesGlobal;

// Payment Config Functions
export function getMockPaymentConfig(tenantId: string): PaymentConfig {
  if (!mockPaymentConfigs[tenantId]) {
    mockPaymentConfigs[tenantId] = generateDefaultPaymentConfig();
  }
  return mockPaymentConfigs[tenantId];
}

export function updateMockPaymentConfig(
  tenantId: string,
  updates: PaymentConfigUpdateRequest,
): PaymentConfig {
  const currentConfig = getMockPaymentConfig(tenantId);

  // Deep merge the updates
  if (updates.deposit) {
    currentConfig.deposit = {
      ...currentConfig.deposit,
      ...updates.deposit,
      auto_approval: updates.deposit.auto_approval
        ? { ...currentConfig.deposit.auto_approval, ...updates.deposit.auto_approval }
        : currentConfig.deposit.auto_approval,
    };
  }

  if (updates.withdrawal) {
    currentConfig.withdrawal = {
      ...currentConfig.withdrawal,
      ...updates.withdrawal,
      auto_approval: updates.withdrawal.auto_approval
        ? { ...currentConfig.withdrawal.auto_approval, ...updates.withdrawal.auto_approval }
        : currentConfig.withdrawal.auto_approval,
    };
  }

  mockPaymentConfigs[tenantId] = currentConfig;
  return currentConfig;
}

// Quick Deposits Functions
export function getMockQuickDeposits(tenantId: string): QuickDepositConfig[] {
  if (!mockQuickDeposits[tenantId]) {
    mockQuickDeposits[tenantId] = generateDefaultQuickDeposits();
  }
  return mockQuickDeposits[tenantId];
}

export function updateMockQuickDeposit(
  tenantId: string,
  currencyId: string,
  amounts: number[],
): QuickDepositConfig {
  const configs = getMockQuickDeposits(tenantId);
  const existingIndex = configs.findIndex((config) => config.currency_id === currencyId);

  const updatedConfig: QuickDepositConfig = {
    config_id: existingIndex >= 0 ? configs[existingIndex].config_id : `qdc-${uuid()}`,
    currency_id: currencyId,
    amounts,
    updated_at: Math.floor(Date.now() / 1000),
    updated_by: 'admin-123',
  };

  if (existingIndex >= 0) {
    configs[existingIndex] = updatedConfig;
  } else {
    configs.push(updatedConfig);
  }

  mockQuickDeposits[tenantId] = configs;
  return updatedConfig;
}

// Payment Types Functions
export function getMockPaymentTypes(tenantId: string): PaymentTypes {
  if (!mockPaymentTypes[tenantId]) {
    mockPaymentTypes[tenantId] = generateDefaultPaymentTypes();
  }
  return mockPaymentTypes[tenantId];
}

export function updateMockPaymentTypes(
  tenantId: string,
  updates: PaymentTypesUpdateRequest,
): PaymentTypes {
  const currentTypes = getMockPaymentTypes(tenantId);

  const updatedTypes: PaymentTypes = {
    ...currentTypes,
    ...updates,
    last_updated: Math.floor(Date.now() / 1000),
    updated_by: 'admin-123',
  };

  mockPaymentTypes[tenantId] = updatedTypes;
  return updatedTypes;
}

// Supported currencies for validation
export const supportedCurrencies = ['USD', 'EUR', 'GBP', 'THB', 'MYR', 'SGD'];

// Currency formatting helpers
export const currencySymbols: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  THB: '฿',
  MYR: 'RM',
  SGD: 'S$',
};

export const currencyNames: Record<string, string> = {
  USD: 'US Dollar',
  EUR: 'Euro',
  GBP: 'British Pound',
  THB: 'Thai Baht',
  MYR: 'Malaysian Ringgit',
  SGD: 'Singapore Dollar',
};
