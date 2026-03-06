import { v4 as uuid } from 'uuid';

export interface BankAccount {
  account_id: string;
  account_name: string;
  logo_url: string | null;
  current_balance: number;
  account_type: 'bank' | 'gateway';
  currency: string;
}

export interface BankBookEntry {
  date: number;
  transaction_id: string;
  reference: string;
  description: string;
  debit: number | null;
  credit: number | null;
  balance: number;
  reconciled: boolean;
  transaction_type: string;
  account_id: string;
  account_type: 'bank' | 'gateway';
  currency: string;
}

export interface BankBookFilters {
  startDate: number;
  endDate: number;
  accountId: string;
  accountType: 'bank' | 'gateway';
  transactionType?: string;
  currency?: string;
  reference?: string;
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

export interface BankBookResponse {
  account_info: {
    account_id: string;
    account_type: string;
    account_name: string;
    currency: string;
    opening_balance: number;
    closing_balance: number;
  };
  transactions: BankBookEntry[];
  summary: {
    total_deposits: number;
    total_withdrawals: number;
    total_debit: number;
    total_credit: number;
    net_change: number;
    statement_period: {
      from: number;
      to: number;
    };
  };
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
  timestamp: number;
  request_id: string;
}

export interface ReconciliationResponse {
  reconciliation_id: string;
  reconciled_entries: Array<{
    transaction_id: string;
    status: string;
  }>;
  failed_entries: Array<{
    transaction_id: string;
    reason: string;
  }>;
  reconciled_at: number;
  reconciled_by: string;
  message: string;
  timestamp: number;
  request_id: string;
}

export interface BankBookSummary {
  period: {
    start: number;
    end: number;
    days: number;
  };
  accounts: Array<{
    account_id: string;
    bank_name: string;
    currency: string;
    opening_balance: number;
    closing_balance: number;
    total_debit: number;
    total_credit: number;
    net_movement: number;
    transaction_count: number;
    reconciliation: {
      reconciled: number;
      unreconciled: number;
      disputed: number;
    };
  }>;
  reconciliation_status: {
    last_reconciled: number;
    coverage_percentage: number;
  };
  timestamp: number;
  request_id: string;
}

// Global mock data storage
declare global {
  var mockBankAccountsGlobal: Record<string, BankAccount[]> | undefined;
  var mockBankBookEntriesGlobal: Record<string, BankBookEntry[]> | undefined;
}

if (!globalThis.mockBankAccountsGlobal) {
  globalThis.mockBankAccountsGlobal = {};
}
if (!globalThis.mockBankBookEntriesGlobal) {
  globalThis.mockBankBookEntriesGlobal = {};
}

const mockBankAccounts = globalThis.mockBankAccountsGlobal;
const mockBankBookEntries = globalThis.mockBankBookEntriesGlobal;

// Generate default bank accounts
function generateDefaultBankAccounts(): BankAccount[] {
  return [
    {
      account_id: 'ma-123e4567',
      account_name: 'Kasikorn Bank - Company Ltd',
      logo_url: null,
      current_balance: 1250000.0,
      account_type: 'bank',
      currency: 'THB',
    },
    {
      account_id: 'ma-234e5678',
      account_name: 'HSBC Business Account',
      logo_url: null,
      current_balance: 45230.5,
      account_type: 'bank',
      currency: 'USD',
    },
    {
      account_id: 'gw-stripe-usd',
      account_name: 'Stripe USD Gateway',
      logo_url: 'https://cdn.example.com/stripe-logo.png',
      current_balance: 15750.25,
      account_type: 'gateway',
      currency: 'USD',
    },
    {
      account_id: 'gw-paypal-eur',
      account_name: 'PayPal EUR Gateway',
      logo_url: 'https://cdn.example.com/paypal-logo.png',
      current_balance: 8900.75,
      account_type: 'gateway',
      currency: 'EUR',
    },
  ];
}

// Generate default bank book entries
function generateDefaultBankBookEntries(): BankBookEntry[] {
  const now = Math.floor(Date.now() / 1000);
  const entries: BankBookEntry[] = [];

  // Generate entries for the past 30 days
  for (let i = 0; i < 50; i++) {
    const daysAgo = Math.floor(Math.random() * 30);
    const timestamp = now - daysAgo * 24 * 60 * 60 - Math.random() * 24 * 60 * 60;
    const accounts = ['ma-123e4567', 'ma-234e5678', 'gw-stripe-usd', 'gw-paypal-eur'];
    const accountId = accounts[Math.floor(Math.random() * accounts.length)];
    const accountType = accountId.startsWith('ma-') ? 'bank' : 'gateway';
    const currency = accountId.includes('usd')
      ? 'USD'
      : accountId.includes('eur')
        ? 'EUR'
        : accountId.includes('123e4567')
          ? 'THB'
          : 'USD';

    const isDebit = Math.random() > 0.6; // 40% chance of debit
    const amount = Math.random() * 5000 + 100;
    const transactionTypes = isDebit
      ? ['WITHDRAWAL', 'FEE', 'ADJUSTMENT']
      : ['DEPOSIT', 'REFUND', 'BONUS'];
    const transactionType = transactionTypes[Math.floor(Math.random() * transactionTypes.length)];

    entries.push({
      date: Math.floor(timestamp),
      transaction_id: `txn-${uuid()}`,
      reference: `${transactionType}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      description: generateTransactionDescription(transactionType),
      debit: isDebit ? Math.round(amount * 100) / 100 : null,
      credit: !isDebit ? Math.round(amount * 100) / 100 : null,
      balance: Math.random() * 50000 + 10000, // Will be recalculated
      reconciled: Math.random() > 0.3, // 70% reconciled
      transaction_type: transactionType,
      account_id: accountId,
      account_type: accountType,
      currency,
    });
  }

  // Sort by date descending
  entries.sort((a, b) => b.date - a.date);

  // Recalculate balances
  let runningBalance = 50000;
  for (let i = entries.length - 1; i >= 0; i--) {
    const entry = entries[i];
    if (entry.credit) {
      runningBalance += entry.credit;
    }
    if (entry.debit) {
      runningBalance -= entry.debit;
    }
    entry.balance = Math.round(runningBalance * 100) / 100;
  }

  return entries;
}

function generateTransactionDescription(type: string): string {
  const descriptions = {
    DEPOSIT: [
      'Deposit from user123 - Online Banking',
      'Customer deposit via credit card',
      'Wire transfer deposit',
      'Bank transfer from customer',
    ],
    WITHDRAWAL: [
      'Withdrawal to user456 - Bank Transfer',
      'Customer withdrawal request',
      'ATM withdrawal fee',
      'Wire transfer to customer',
    ],
    FEE: [
      'Transaction fee for deposit',
      'Monthly account maintenance fee',
      'Wire transfer fee',
      'Gateway processing fee',
    ],
    ADJUSTMENT: [
      'Balance adjustment - reconciliation',
      'Manual adjustment by admin',
      'Currency conversion adjustment',
    ],
    REFUND: [
      'Refund to customer - cancelled transaction',
      'Chargeback refund processing',
      'Dispute resolution refund',
    ],
    BONUS: ['Welcome bonus credit', 'Promotional bonus payment', 'Loyalty reward credit'],
  };

  const typeDescriptions = descriptions[type as keyof typeof descriptions] || ['Transaction'];
  return typeDescriptions[Math.floor(Math.random() * typeDescriptions.length)];
}

// Helper functions
export function getMockBankAccounts(
  tenantId: string,
  filters?: { currency?: string; status?: string; type?: string },
): BankAccount[] {
  if (!mockBankAccounts[tenantId]) {
    mockBankAccounts[tenantId] = generateDefaultBankAccounts();
  }

  let accounts = mockBankAccounts[tenantId];

  if (filters?.currency) {
    accounts = accounts.filter((acc) => acc.currency === filters.currency);
  }

  if (filters?.type && filters.type !== 'all') {
    accounts = accounts.filter((acc) => acc.account_type === filters.type);
  }

  return accounts;
}

export function getMockBankBookEntries(
  tenantId: string,
  filters: BankBookFilters,
): BankBookResponse {
  if (!mockBankBookEntries[tenantId]) {
    mockBankBookEntries[tenantId] = generateDefaultBankBookEntries();
  }

  let entries = mockBankBookEntries[tenantId].filter(
    (entry) =>
      entry.account_id === filters.accountId &&
      entry.account_type === filters.accountType &&
      entry.date >= filters.startDate &&
      entry.date <= filters.endDate,
  );

  // Apply additional filters
  if (filters.transactionType) {
    entries = entries.filter((entry) => entry.transaction_type === filters.transactionType);
  }

  if (filters.currency) {
    entries = entries.filter((entry) => entry.currency === filters.currency);
  }

  if (filters.reference) {
    entries = entries.filter(
      (entry) =>
        entry.reference.toLowerCase().includes(filters.reference!.toLowerCase()) ||
        entry.description.toLowerCase().includes(filters.reference!.toLowerCase()),
    );
  }

  // Sort entries
  entries.sort((a, b) => {
    const aVal = filters.sortBy === 'amount' ? a.credit || a.debit || 0 : a.date;
    const bVal = filters.sortBy === 'amount' ? b.credit || b.debit || 0 : b.date;

    return filters.sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
  });

  // Calculate summary
  const totalCredits = entries.filter((e) => e.credit).reduce((sum, e) => sum + (e.credit || 0), 0);
  const totalDebits = entries.filter((e) => e.debit).reduce((sum, e) => sum + (e.debit || 0), 0);
  const deposits = entries.filter((e) =>
    ['DEPOSIT', 'REFUND', 'BONUS'].includes(e.transaction_type),
  ).length;
  const withdrawals = entries.filter((e) =>
    ['WITHDRAWAL', 'FEE'].includes(e.transaction_type),
  ).length;

  // Pagination
  const totalCount = entries.length;
  const totalPages = Math.ceil(totalCount / filters.pageSize);
  const startIndex = (filters.page - 1) * filters.pageSize;
  const paginatedEntries = entries.slice(startIndex, startIndex + filters.pageSize);

  // Get account info
  const account = getMockBankAccounts(tenantId).find((acc) => acc.account_id === filters.accountId);
  const openingBalance =
    entries.length > 0
      ? entries[entries.length - 1].balance -
        (entries[entries.length - 1].credit || 0) +
        (entries[entries.length - 1].debit || 0)
      : 0;
  const closingBalance = entries.length > 0 ? entries[0].balance : 0;

  return {
    account_info: {
      account_id: filters.accountId,
      account_type: filters.accountType,
      account_name: account?.account_name || 'Unknown Account',
      currency: account?.currency || 'USD',
      opening_balance: openingBalance,
      closing_balance: closingBalance,
    },
    transactions: paginatedEntries,
    summary: {
      total_deposits: deposits,
      total_withdrawals: withdrawals,
      total_debit: Math.round(totalDebits * 100) / 100,
      total_credit: Math.round(totalCredits * 100) / 100,
      net_change: Math.round((totalCredits - totalDebits) * 100) / 100,
      statement_period: {
        from: filters.startDate,
        to: filters.endDate,
      },
    },
    page: filters.page,
    page_size: filters.pageSize,
    total_count: totalCount,
    total_pages: totalPages,
    timestamp: Math.floor(Date.now() / 1000),
    request_id: `req-${Math.random().toString(36).slice(2)}`,
  };
}

export function reconcileBankBookEntries(
  tenantId: string,
  transactionIds: string[],
): ReconciliationResponse {
  if (!mockBankBookEntries[tenantId]) {
    mockBankBookEntries[tenantId] = generateDefaultBankBookEntries();
  }

  const entries = mockBankBookEntries[tenantId];
  const reconciledEntries: Array<{ transaction_id: string; status: string }> = [];
  const failedEntries: Array<{ transaction_id: string; reason: string }> = [];

  transactionIds.forEach((txnId) => {
    const entry = entries.find((e) => e.transaction_id === txnId);

    if (!entry) {
      failedEntries.push({
        transaction_id: txnId,
        reason: 'Transaction not found',
      });
      return;
    }

    if (entry.reconciled) {
      failedEntries.push({
        transaction_id: txnId,
        reason: 'Already reconciled',
      });
      return;
    }

    // Mark as reconciled
    entry.reconciled = true;
    reconciledEntries.push({
      transaction_id: txnId,
      status: 'RECONCILED',
    });
  });

  const now = Math.floor(Date.now() / 1000);

  return {
    reconciliation_id: `rec-${uuid()}`,
    reconciled_entries: reconciledEntries,
    failed_entries: failedEntries,
    reconciled_at: now,
    reconciled_by: 'admin-770e8400-e29b-41d4-a716-446655440002',
    message: `${reconciledEntries.length} entries reconciled successfully`,
    timestamp: now,
    request_id: `req-${Math.random().toString(36).slice(2)}`,
  };
}

export function getMockBankBookSummary(
  tenantId: string,
  options: {
    period: string;
    startDate?: number;
    endDate?: number;
    accountId?: string;
    currency?: string;
  },
): BankBookSummary {
  const now = Math.floor(Date.now() / 1000);
  let startDate: number;
  let endDate: number;
  let days: number;

  switch (options.period) {
    case 'today':
      startDate = now - (now % (24 * 60 * 60));
      endDate = startDate + 24 * 60 * 60 - 1;
      days = 1;
      break;
    case 'yesterday':
      endDate = now - (now % (24 * 60 * 60)) - 1;
      startDate = endDate - 24 * 60 * 60 + 1;
      days = 1;
      break;
    case 'week':
      endDate = now;
      startDate = now - 7 * 24 * 60 * 60;
      days = 7;
      break;
    case 'month':
      endDate = now;
      startDate = now - 30 * 24 * 60 * 60;
      days = 30;
      break;
    case 'custom':
      startDate = options.startDate || now - 24 * 60 * 60;
      endDate = options.endDate || now;
      days = Math.ceil((endDate - startDate) / (24 * 60 * 60));
      break;
    default:
      startDate = now - 24 * 60 * 60;
      endDate = now;
      days = 1;
  }

  const accounts = getMockBankAccounts(tenantId);
  let filteredAccounts = accounts;

  if (options.accountId) {
    filteredAccounts = accounts.filter((acc) => acc.account_id === options.accountId);
  }

  if (options.currency) {
    filteredAccounts = accounts.filter((acc) => acc.currency === options.currency);
  }

  const accountSummaries = filteredAccounts.map((account) => {
    if (!mockBankBookEntries[tenantId]) {
      mockBankBookEntries[tenantId] = generateDefaultBankBookEntries();
    }

    const entries = mockBankBookEntries[tenantId].filter(
      (entry) =>
        entry.account_id === account.account_id && entry.date >= startDate && entry.date <= endDate,
    );

    const totalCredits = entries
      .filter((e) => e.credit)
      .reduce((sum, e) => sum + (e.credit || 0), 0);
    const totalDebits = entries.filter((e) => e.debit).reduce((sum, e) => sum + (e.debit || 0), 0);
    const reconciled = entries.filter((e) => e.reconciled).length;
    const unreconciled = entries.filter((e) => !e.reconciled).length;

    return {
      account_id: account.account_id,
      bank_name: account.account_name,
      currency: account.currency,
      opening_balance: account.current_balance - (totalCredits - totalDebits),
      closing_balance: account.current_balance,
      total_debit: Math.round(totalDebits * 100) / 100,
      total_credit: Math.round(totalCredits * 100) / 100,
      net_movement: Math.round((totalCredits - totalDebits) * 100) / 100,
      transaction_count: entries.length,
      reconciliation: {
        reconciled,
        unreconciled,
        disputed: 0,
      },
    };
  });

  // Calculate overall reconciliation status
  const totalEntries = accountSummaries.reduce((sum, acc) => sum + acc.transaction_count, 0);
  const totalReconciled = accountSummaries.reduce(
    (sum, acc) => sum + acc.reconciliation.reconciled,
    0,
  );
  const coveragePercentage =
    totalEntries > 0 ? Math.round((totalReconciled / totalEntries) * 100 * 10) / 10 : 0;

  return {
    period: {
      start: startDate,
      end: endDate,
      days,
    },
    accounts: accountSummaries,
    reconciliation_status: {
      last_reconciled: now - 3600, // 1 hour ago
      coverage_percentage: coveragePercentage,
    },
    timestamp: now,
    request_id: `req-${Math.random().toString(36).slice(2)}`,
  };
}
