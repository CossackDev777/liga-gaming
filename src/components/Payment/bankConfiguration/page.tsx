'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Searchbar from '@/components/Search/Search';
import { RootState } from '@/lib/store';
import { MerchantBankAccount, Bank } from '@/types/paymentTypes';
import BankConfigurationTable from '@/components/Tables/Payment/BankConfigurationTable';
import BankConfigModal from '@/components/Modal/Payment/bankConfigModal';
import {
    fetchMerchantAccounts,
    FetchMerchantAccountsParams,
} from '@/data/api/Payment/bankConfigTable';
import { fetchBanks } from '@/data/api/Payment/bankManagementTable';
import {
    setLoading,
    setError,
    setAccounts,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    BankConfigFilterState,
} from '@/lib/store/slices/tableSlices/Payment/bankConfigTableSlice';
import { openModal } from '@/lib/store/slices/modalSlices/Payment/bankConfigModalSlice';
import { useDebounce } from '@/hooks/useDebounce';

const STATUS_OPTIONS = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'closed', label: 'Closed' },
    { value: 'capped', label: 'Capped' },
] as const;

const TYPE_OPTIONS = [
    { value: 'all', label: 'All Types' },
    { value: 'deposit', label: 'Deposit' },
    { value: 'withdrawal', label: 'Withdrawal' },
] as const;

const CURRENCY_OPTIONS = [
    { value: 'all', label: 'All Currency' },
    { value: 'THB', label: 'THB' },
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
    { value: 'MYR', label: 'MYR' },
] as const;

interface BankNameOption {
    value: string;
    label: string;
}

type StatusValue = (typeof STATUS_OPTIONS)[number]['value'];
type TypeValue = (typeof TYPE_OPTIONS)[number]['value'];
type CurrencyValue = (typeof CURRENCY_OPTIONS)[number]['value'];

function convertFiltersToApiParams(
    filters: BankConfigFilterState,
): Partial<FetchMerchantAccountsParams> {
    const params: Partial<FetchMerchantAccountsParams> = {};

    if (filters.status && filters.status !== 'all') {
        params.status = filters.status;
    }

    if (filters.type && filters.type !== 'all') {
        params.type = filters.type;
    }

    if (filters.currency && filters.currency !== 'all') {
        params.currency = filters.currency;
    }

    if (filters.bank_id && filters.bank_id !== 'all') {
        params.bank_id = filters.bank_id;
    }

    return params;
}

export default function BankConfigurationPage() {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const { accounts, loading, error, currentPage, totalCount, pageSize, filters } = useSelector(
        (state: RootState) => state.bankConfig,
    );

    const searchTerm = filters.searchTerm || '';

    const [status, setStatus] = useState<StatusValue>('all');
    const [type, setType] = useState<TypeValue>('all');
    const [currency, setCurrency] = useState<CurrencyValue>('all');
    const [bankName, setBankName] = useState<string>('all');

    // Dynamic bank options
    const [bankNameOptions, setBankNameOptions] = useState<BankNameOption[]>([
        { value: 'all', label: 'All Banks' },
    ]);

    // Full bank data for currency lookup in table
    const [banksData, setBanksData] = useState<Bank[]>([]);

    const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
    const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false);
    const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
    const [isBankNameDropdownOpen, setIsBankNameDropdownOpen] = useState(false);

    // Fetch banks for filter dropdown
    useEffect(() => {
        const loadBankOptions = async () => {
            try {
                const response = await fetchBanks({
                    page: 1,
                    page_size: 100,
                    status: 'ACTIVE',
                });

                // Store full bank data for currency lookup
                setBanksData(response.banks);

                const options: BankNameOption[] = [
                    { value: 'all', label: 'All Banks' },
                    ...response.banks.map((bank: Bank) => ({
                        value: bank.bank_id,
                        label: bank.bank_name,
                    })),
                ];

                setBankNameOptions(options);
            } catch (err) {
                console.error('Failed to fetch banks for filter:', err);
            }
        };

        loadBankOptions();
    }, []);

    const loadAccounts = useCallback(async () => {
        if (!tenantId) {
            dispatch(setError('No tenant ID available'));
            return;
        }

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const filterParams = convertFiltersToApiParams(filters);

            const params: FetchMerchantAccountsParams = {
                tenantId,
                page: currentPage,
                page_size: pageSize,
                ...filterParams,
            };

            if (searchTerm && searchTerm.length >= 3) {
                params.search = searchTerm;
            }

            const data = await fetchMerchantAccounts(params);

            if (!data || !data.accounts) {
                throw new Error('Invalid response format');
            }

            dispatch(setAccounts(data.accounts));
            dispatch(
                setPagination({
                    currentPage: data.page ?? currentPage,
                    totalPages: data.total_pages ?? 1,
                    totalCount: data.total_count ?? 0,
                }),
            );
        } catch (err) {
            console.error('Failed to fetch merchant accounts:', err);
            dispatch(
                setError(err instanceof Error ? err.message : 'Failed to fetch merchant accounts'),
            );
            dispatch(setAccounts([]));
            dispatch(
                setPagination({
                    currentPage: 1,
                    totalPages: 1,
                    totalCount: 0,
                }),
            );
        } finally {
            dispatch(setLoading(false));
        }
    }, [tenantId, dispatch, currentPage, pageSize, searchTerm, filters]);

    const debouncedLoadAccounts = useDebounce(loadAccounts, 500);

    useEffect(() => {
        debouncedLoadAccounts();
    }, [debouncedLoadAccounts]);

    const handleAddBankAccount = () => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openModal({
                mode: 'add',
                tenantId: tenantId,
            }),
        );
    };

    const handleEditAccount = (account: MerchantBankAccount) => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openModal({
                mode: 'edit',
                accountData: account,
                accountId: account.account_id,
                tenantId: tenantId,
            }),
        );
    };

    const handleSearchChange = (term: string) => {
        dispatch(setSearchTerm(term));
    };

    const handleStatusChange = (newStatus: StatusValue) => {
        setStatus(newStatus);
        setIsStatusDropdownOpen(false);
        dispatch(
            setFilters({
                ...filters,
                status: newStatus !== 'all' ? newStatus : undefined,
            }),
        );
    };

    const handleTypeChange = (newType: TypeValue) => {
        setType(newType);
        setIsTypeDropdownOpen(false);
        dispatch(
            setFilters({
                ...filters,
                type: newType !== 'all' ? newType : undefined,
            }),
        );
    };

    const handleCurrencyChange = (newCurrency: CurrencyValue) => {
        setCurrency(newCurrency);
        setIsCurrencyDropdownOpen(false);
        dispatch(
            setFilters({
                ...filters,
                currency: newCurrency !== 'all' ? newCurrency : undefined,
            }),
        );
    };

    const handleBankNameChange = (name: string) => {
        setBankName(name);
        setIsBankNameDropdownOpen(false);
        dispatch(
            setFilters({
                ...filters,
                bank_id: name !== 'all' ? name : undefined,
            }),
        );
    };

    const handlePageChange = useCallback(
        (newPage: number, newRowsPerPage: number) => {
            if (newRowsPerPage !== pageSize) {
                dispatch(setPageSize(newRowsPerPage));
            } else {
                dispatch(setCurrentPage(newPage));
            }
        },
        [dispatch, pageSize],
    );

    const getActiveFilterCount = () => {
        let count = 0;
        if (status !== 'all') count++;
        if (type !== 'all') count++;
        if (currency !== 'all') count++;
        if (bankName !== 'all') count++;
        return count;
    };

    const handleClearAllFilters = () => {
        setStatus('all');
        setType('all');
        setCurrency('all');
        setBankName('all');
        dispatch(clearFilters());
    };

    const handleModalSuccess = useCallback(() => {
        loadAccounts();
    }, [loadAccounts]);

    if (error && !loading) {
        return (
            <div className="w-full">
                <div className="px-8 py-2">
                    <div className="rounded-md border border-red-200 bg-red-50 p-4">
                        <h3 className="font-medium text-red-800">
                            Error Loading Bank Configuration
                        </h3>
                        <p className="mt-1 text-red-600">{error}</p>
                        <button
                            onClick={() => loadAccounts()}
                            className="mt-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#222222]">Bank Configuration</h1>
                        <button
                            onClick={handleAddBankAccount}
                            className="flex items-center gap-2 rounded-[10px] bg-[#2463EB] px-4 py-2 text-white transition-colors hover:bg-[#1d4ed8]"
                        >
                            <Plus className="h-4 w-4" />
                            <span>Add Bank Account</span>
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="w-full">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search by Account Name / Number / Bank Code"
                            />
                        </div>

                        <div className="flex gap-2">
                            {/* Status Dropdown */}
                            <div className="relative">
                                <button
                                    className="flex h-[45px] w-[150px] items-center justify-between rounded-[10px] border border-[#E0E0E0] bg-white px-[13px] py-[11px] transition-colors hover:bg-gray-50"
                                    onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                                >
                                    <span className="text-sm text-gray-700">
                                        {STATUS_OPTIONS.find((opt) => opt.value === status)?.label}
                                    </span>
                                    <ChevronDown className="h-4 w-4 text-gray-500" />
                                </button>

                                {isStatusDropdownOpen && (
                                    <div className="absolute top-full left-0 z-50 mt-1 w-[150px] rounded-md border border-gray-200 bg-white shadow-lg">
                                        {STATUS_OPTIONS.map((option) => (
                                            <button
                                                key={option.value}
                                                className="w-full px-3 py-2 text-left text-sm first:rounded-t-md last:rounded-b-md hover:bg-gray-50"
                                                onClick={() => handleStatusChange(option.value)}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Type Dropdown */}
                            <div className="relative">
                                <button
                                    className="flex h-[45px] w-[150px] items-center justify-between rounded-[10px] border border-[#E0E0E0] bg-white px-[13px] py-[11px] transition-colors hover:bg-gray-50"
                                    onClick={() => setIsTypeDropdownOpen(!isTypeDropdownOpen)}
                                >
                                    <span className="text-sm text-gray-700">
                                        {TYPE_OPTIONS.find((opt) => opt.value === type)?.label}
                                    </span>
                                    <ChevronDown className="h-4 w-4 text-gray-500" />
                                </button>

                                {isTypeDropdownOpen && (
                                    <div className="absolute top-full left-0 z-50 mt-1 w-[150px] rounded-md border border-gray-200 bg-white shadow-lg">
                                        {TYPE_OPTIONS.map((option) => (
                                            <button
                                                key={option.value}
                                                className="w-full px-3 py-2 text-left text-sm first:rounded-t-md last:rounded-b-md hover:bg-gray-50"
                                                onClick={() => handleTypeChange(option.value)}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Currency Dropdown */}
                            <div className="relative">
                                <button
                                    className="flex h-[45px] w-[150px] items-center justify-between rounded-[10px] border border-[#E0E0E0] bg-white px-[13px] py-[11px] transition-colors hover:bg-gray-50"
                                    onClick={() =>
                                        setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)
                                    }
                                >
                                    <span className="text-sm text-gray-700">
                                        {
                                            CURRENCY_OPTIONS.find((opt) => opt.value === currency)
                                                ?.label
                                        }
                                    </span>
                                    <ChevronDown className="h-4 w-4 text-gray-500" />
                                </button>

                                {isCurrencyDropdownOpen && (
                                    <div className="absolute top-full left-0 z-50 mt-1 w-[150px] rounded-md border border-gray-200 bg-white shadow-lg">
                                        {CURRENCY_OPTIONS.map((option) => (
                                            <button
                                                key={option.value}
                                                className="w-full px-3 py-2 text-left text-sm first:rounded-t-md last:rounded-b-md hover:bg-gray-50"
                                                onClick={() => handleCurrencyChange(option.value)}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Bank Name Dropdown */}
                            <div className="relative">
                                <button
                                    className="flex h-[45px] w-[180px] items-center justify-between rounded-[10px] border border-[#E0E0E0] bg-white px-[13px] py-[11px] transition-colors hover:bg-gray-50"
                                    onClick={() =>
                                        setIsBankNameDropdownOpen(!isBankNameDropdownOpen)
                                    }
                                >
                                    <span className="text-sm text-gray-700">
                                        {bankNameOptions.find((opt) => opt.value === bankName)
                                            ?.label || 'All Banks'}
                                    </span>
                                    <ChevronDown className="h-4 w-4 text-gray-500" />
                                </button>

                                {isBankNameDropdownOpen && (
                                    <div className="absolute top-full left-0 z-50 mt-1 max-h-[300px] w-[180px] overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg">
                                        {bankNameOptions.map((option) => (
                                            <button
                                                key={option.value}
                                                className="w-full px-3 py-2 text-left text-sm first:rounded-t-md last:rounded-b-md hover:bg-gray-50"
                                                onClick={() => handleBankNameChange(option.value)}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {getActiveFilterCount() > 0 && (
                        <div className="flex flex-wrap gap-2">
                            <span className="text-sm text-gray-600">Active filters:</span>
                            {status !== 'all' && (
                                <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                                    Status:{' '}
                                    {STATUS_OPTIONS.find((opt) => opt.value === status)?.label}
                                </span>
                            )}
                            {type !== 'all' && (
                                <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                                    Type: {TYPE_OPTIONS.find((opt) => opt.value === type)?.label}
                                </span>
                            )}
                            {currency !== 'all' && (
                                <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                                    Currency:{' '}
                                    {CURRENCY_OPTIONS.find((opt) => opt.value === currency)?.label}
                                </span>
                            )}
                            {bankName !== 'all' && (
                                <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                                    Bank:{' '}
                                    {bankNameOptions.find((opt) => opt.value === bankName)?.label}
                                </span>
                            )}
                            <button
                                onClick={handleClearAllFilters}
                                className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600 hover:bg-gray-200"
                            >
                                Clear all
                            </button>
                        </div>
                    )}
                </div>

                <div className="mt-4 flex-1">
                    <BankConfigurationTable
                        tenantId={tenantId}
                        accounts={accounts}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        banks={banksData}
                        onPageChange={handlePageChange}
                        onEditAccount={handleEditAccount}
                    />
                </div>
            </div>

            <BankConfigModal onSuccess={handleModalSuccess} />
        </div>
    );
}
