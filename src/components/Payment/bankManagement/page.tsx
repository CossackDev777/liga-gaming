'use client';

import { useState, useEffect, useCallback } from 'react';
import { ChevronDown, Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import Searchbar from '@/components/Search/Search';
import { RootState } from '@/lib/store';
import BankManagementTable from '@/components/Tables/Payment/BankManagementTable';
import BankManagementModal from '@/components/Modal/Payment/bankManagementModal';
import {
    fetchBanks,
    updateBank,
    deleteBank,
    FetchBanksParams,
} from '@/data/api/Payment/bankManagementTable';
import { Bank } from '@/types/paymentTypes';
import {
    setLoading,
    setError,
    setBanks,
    setPagination,
    setCurrentPage,
    setPageSize,
    setSearchTerm,
    setFilters,
    clearFilters,
    toggleBankStatus,
    BankManagementFilterState,
} from '@/lib/store/slices/tableSlices/Payment/bankManagementTableSlice';
import { openModal } from '@/lib/store/slices/modalSlices/Payment/bankManagementModalSlice';
import { useDebounce } from '@/hooks/useDebounce';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';

const STATUS_OPTIONS = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
] as const;

const COUNTRY_OPTIONS = [
    { value: 'all', label: 'All Countries' },
    { value: 'TH', label: 'Thailand (TH)' },
    { value: 'MY', label: 'Malaysia (MY)' },
    { value: 'PH', label: 'Philippines (PH)' },
    { value: 'SG', label: 'Singapore (SG)' },
    { value: 'VN', label: 'Vietnam (VN)' },
    { value: 'ID', label: 'Indonesia (ID)' },
] as const;

const CURRENCY_OPTIONS = [
    { value: 'all', label: 'All Currencies' },
    { value: 'THB', label: 'THB' },
    { value: 'MYR', label: 'MYR' },
    { value: 'PHP', label: 'PHP' },
    { value: 'SGD', label: 'SGD' },
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
] as const;

type StatusValue = (typeof STATUS_OPTIONS)[number]['value'];
type CountryValue = (typeof COUNTRY_OPTIONS)[number]['value'];
type CurrencyValue = (typeof CURRENCY_OPTIONS)[number]['value'];

function convertFiltersToApiParams(filters: BankManagementFilterState): Partial<FetchBanksParams> {
    const params: Partial<FetchBanksParams> = {};

    if (filters.status && filters.status !== 'all') {
        params.status = filters.status;
    }

    if (filters.country && filters.country !== 'all') {
        params.country = filters.country;
    }

    if (filters.currency && filters.currency !== 'all') {
        params.currency = filters.currency;
    }

    return params;
}

export default function BankManagementPage() {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const { banks, loading, error, currentPage, totalCount, pageSize, filters } = useSelector(
        (state: RootState) => state.bankManagement,
    );

    const searchTerm = filters.searchTerm || '';

    const [status, setStatus] = useState<StatusValue>('all');
    const [country, setCountry] = useState<CountryValue>('all');
    const [currency, setCurrency] = useState<CurrencyValue>('all');

    const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
    const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
    const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);
    const [deletingBankId, setDeletingBankId] = useState<string | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<{
        open: boolean;
        bank: Bank | null;
    }>({ open: false, bank: null });

    const loadBanks = useCallback(async () => {
        if (!tenantId) {
            dispatch(setError('No tenant ID available'));
            return;
        }

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const filterParams = convertFiltersToApiParams(filters);

            const params: FetchBanksParams = {
                page: currentPage,
                page_size: pageSize,
                ...filterParams,
            };

            if (searchTerm && searchTerm.length >= 3) {
                params.search = searchTerm;
            }

            const data = await fetchBanks(params);

            if (!data || !data.banks) {
                throw new Error('Invalid response format');
            }

            dispatch(setBanks(data.banks));
            dispatch(
                setPagination({
                    currentPage: data.page ?? currentPage,
                    totalPages: data.total_pages ?? 1,
                    totalCount: data.total_count ?? 0,
                }),
            );
        } catch (err) {
            console.error('Failed to fetch banks:', err);
            dispatch(setError(err instanceof Error ? err.message : 'Failed to fetch banks'));
            dispatch(setBanks([]));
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

    const debouncedLoadBanks = useDebounce(loadBanks, 500);

    useEffect(() => {
        debouncedLoadBanks();
    }, [debouncedLoadBanks]);

    const handleAddBank = () => {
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

    const handleEditBank = (bank: Bank) => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        dispatch(
            openModal({
                mode: 'edit',
                bankData: bank,
                bankId: bank.bank_id,
                tenantId: tenantId,
            }),
        );
    };

    const handleDeleteBank = (bank: Bank) => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        setConfirmDelete({
            open: true,
            bank: bank,
        });
    };

    const handleConfirmDelete = async () => {
        const bank = confirmDelete.bank;
        if (!bank || !tenantId) return;

        setConfirmDelete({ open: false, bank: null });
        setDeletingBankId(bank.bank_id);

        try {
            await deleteBank(bank.bank_id);

            toast.success(`Bank "${bank.bank_name}" has been deactivated successfully`);

            loadBanks();
        } catch (err) {
            console.error('Failed to delete bank:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to delete bank';
            toast.error(errorMessage);
        } finally {
            setDeletingBankId(null);
        }
    };

    const handleCancelDelete = () => {
        setConfirmDelete({ open: false, bank: null });
    };

    const handleToggleStatus = async (bankId: string, newStatus: 'active' | 'inactive') => {
        if (!tenantId) {
            toast.error('No tenant selected');
            return;
        }

        // Optimistic update - update UI immediately
        const apiStatus = newStatus.toUpperCase() as 'ACTIVE' | 'INACTIVE';
        dispatch(toggleBankStatus({ bankId, status: apiStatus }));

        try {
            // Backend expects uppercase ACTIVE/INACTIVE
            await updateBank(bankId, { status: apiStatus });

            toast.success(`Bank status updated to ${newStatus}`);
        } catch (err) {
            console.error('Failed to update bank status:', err);
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to update bank status';
            toast.error(errorMessage);

            // Revert on error - toggle back to previous status
            const revertStatus = newStatus === 'active' ? 'INACTIVE' : 'ACTIVE';
            dispatch(toggleBankStatus({ bankId, status: revertStatus }));
        }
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

    const handleCountryChange = (newCountry: CountryValue) => {
        setCountry(newCountry);
        setIsCountryDropdownOpen(false);
        dispatch(
            setFilters({
                ...filters,
                country: newCountry !== 'all' ? newCountry : undefined,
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
        if (country !== 'all') count++;
        if (currency !== 'all') count++;
        return count;
    };

    const handleClearAllFilters = () => {
        setStatus('all');
        setCountry('all');
        setCurrency('all');
        dispatch(clearFilters());
    };

    const handleModalSuccess = useCallback(() => {
        loadBanks();
    }, [loadBanks]);

    if (error && !loading) {
        return (
            <div className="w-full">
                <div className="px-8 py-2">
                    <div className="rounded-md border border-red-200 bg-red-50 p-4">
                        <h3 className="font-medium text-red-800">Error Loading Banks</h3>
                        <p className="mt-1 text-red-600">{error}</p>
                        <button
                            onClick={() => loadBanks()}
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
                        <h1 className="text-xl font-semibold text-[#222222]">Bank Management</h1>
                        <button
                            onClick={handleAddBank}
                            className="flex items-center gap-2 rounded-[10px] bg-[#2463EB] px-4 py-2 text-white transition-colors hover:bg-[#1d4ed8]"
                        >
                            <Plus className="h-4 w-4" />
                            <span>New Bank</span>
                        </button>
                    </div>

                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <div className="w-full lg:flex-1">
                            <Searchbar
                                triggerType="header"
                                color="#ffffff"
                                searchTerm={searchTerm}
                                onSearchChange={handleSearchChange}
                                placeholder="Search by name or bank code (partial match supported)"
                            />
                        </div>

                        <div className="flex flex-wrap gap-2 sm:flex-nowrap lg:flex-nowrap">
                            {/* Status Dropdown */}
                            <div className="relative min-w-[120px] flex-1 sm:w-auto sm:flex-initial">
                                <button
                                    className="flex h-[45px] w-full items-center justify-between rounded-[10px] border border-[#E0E0E0] bg-white px-[13px] py-[11px] transition-colors hover:bg-gray-50 sm:w-[150px]"
                                    onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                                >
                                    <span className="truncate text-sm text-gray-700">
                                        {STATUS_OPTIONS.find((opt) => opt.value === status)?.label}
                                    </span>
                                    <ChevronDown className="ml-2 h-4 w-4 flex-shrink-0 text-gray-500" />
                                </button>

                                {isStatusDropdownOpen && (
                                    <div className="absolute top-full left-0 z-50 mt-1 w-full rounded-md border border-gray-200 bg-white shadow-lg sm:w-[150px]">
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

                            {/* Country Dropdown */}
                            <div className="relative min-w-[120px] flex-1 sm:w-auto sm:flex-initial">
                                <button
                                    className="flex h-[45px] w-full items-center justify-between rounded-[10px] border border-[#E0E0E0] bg-white px-[13px] py-[11px] transition-colors hover:bg-gray-50 sm:w-[180px]"
                                    onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                                >
                                    <span className="truncate text-sm text-gray-700">
                                        {
                                            COUNTRY_OPTIONS.find((opt) => opt.value === country)
                                                ?.label
                                        }
                                    </span>
                                    <ChevronDown className="ml-2 h-4 w-4 flex-shrink-0 text-gray-500" />
                                </button>

                                {isCountryDropdownOpen && (
                                    <div className="absolute top-full left-0 z-50 mt-1 max-h-[300px] w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg sm:w-[180px]">
                                        {COUNTRY_OPTIONS.map((option) => (
                                            <button
                                                key={option.value}
                                                className="w-full px-3 py-2 text-left text-sm first:rounded-t-md last:rounded-b-md hover:bg-gray-50"
                                                onClick={() => handleCountryChange(option.value)}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Currency Dropdown */}
                            <div className="relative min-w-[120px] flex-1 sm:w-auto sm:flex-initial">
                                <button
                                    className="flex h-[45px] w-full items-center justify-between rounded-[10px] border border-[#E0E0E0] bg-white px-[13px] py-[11px] transition-colors hover:bg-gray-50 sm:w-[180px]"
                                    onClick={() =>
                                        setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)
                                    }
                                >
                                    <span className="truncate text-sm text-gray-700">
                                        {
                                            CURRENCY_OPTIONS.find((opt) => opt.value === currency)
                                                ?.label
                                        }
                                    </span>
                                    <ChevronDown className="ml-2 h-4 w-4 flex-shrink-0 text-gray-500" />
                                </button>

                                {isCurrencyDropdownOpen && (
                                    <div className="absolute top-full left-0 z-50 mt-1 max-h-[300px] w-full overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg sm:w-[180px]">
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
                            {country !== 'all' && (
                                <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                                    Country:{' '}
                                    {COUNTRY_OPTIONS.find((opt) => opt.value === country)?.label}
                                </span>
                            )}
                            {currency !== 'all' && (
                                <span className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800">
                                    Currency:{' '}
                                    {CURRENCY_OPTIONS.find((opt) => opt.value === currency)?.label}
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
                    <BankManagementTable
                        banks={banks}
                        loading={loading}
                        currentPage={currentPage}
                        totalCount={totalCount}
                        rowsPerPage={pageSize}
                        onPageChange={handlePageChange}
                        onEditBank={handleEditBank}
                        onDeleteBank={handleDeleteBank}
                        onToggleStatus={handleToggleStatus}
                        deletingBankId={deletingBankId}
                    />
                </div>
            </div>

            <BankManagementModal onSuccess={handleModalSuccess} />

            <ConfirmDialog
                open={confirmDelete.open}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
                message={
                    confirmDelete.bank
                        ? `Are you sure you want to deactivate the bank "${confirmDelete.bank.bank_name}"? This will make the bank inactive but preserve it for audit purposes.`
                        : ''
                }
            />
        </div>
    );
}
