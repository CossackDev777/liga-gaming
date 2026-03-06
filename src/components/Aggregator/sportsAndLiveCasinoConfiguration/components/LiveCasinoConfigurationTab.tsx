'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Filter, ChevronDown } from 'lucide-react';
import { toast } from 'react-toastify';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import Searchbar from '@/components/Search/Search';
import LiveCasinoFilterPanel, {
    LiveCasinoFilterState,
    defaultLiveCasinoFilterState,
} from '@/components/Sheet/aggregator/liveCasinoFilterPanel';
import {
    fetchAggregatorConfigs,
    fetchTenantCurrencies,
    updateAggregatorConfig,
    ProviderConfigRow,
    getLiveCasinoConfig,
    extractCurrenciesFromConfigs,
    BetPackageOption,
} from '@/data/api/Aggregator/sportsAndLiveCasinoApi';

// ============ TYPES ============

interface LiveCasinoProviderRow {
    id: string;
    name: string;
    currencyConfigs: Record<
        string,
        {
            aggregator_config_id: string;
            selected_bet_packages: string | null;
            bet_packages: BetPackageOption[];
        }
    >;
}

// ============ PACKAGE DROPDOWN COMPONENT ============

interface PackageDropdownProps {
    configId: string;
    currentValue: string | null;
    options: BetPackageOption[];
    onSelect: (configId: string, packageId: string) => void;
}

function PackageDropdown({ configId, currentValue, options, onSelect }: PackageDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const currentPackage = options.find((p) => p.master_table_id === currentValue);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (packageId: string) => {
        setIsOpen(false);
        onSelect(configId, packageId);
    };

    const getDisplayLabel = (pkg: BetPackageOption | undefined) => {
        if (!pkg) return 'None';
        return pkg.ref_dec;
    };

    const getMinMaxDisplay = (pkg: BetPackageOption | undefined) => {
        if (!pkg || !pkg.ref_value) return 'Min/Max Bet: N/A';
        const [min, max] = pkg.ref_value.split('-');
        return `Min/Max Bet: ${min}/${max}`;
    };

    return (
        <div ref={dropdownRef} className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex h-[52px] min-w-[160px] flex-col items-start justify-center rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-left transition-colors hover:bg-gray-100"
            >
                <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">
                        {currentPackage
                            ? currentPackage.ref_dec.split(' ')[0] +
                              ' ' +
                              currentPackage.ref_dec.split(' ')[1]
                            : 'None'}
                    </span>
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                </div>
                <span className="text-xs text-gray-500">{getMinMaxDisplay(currentPackage)}</span>
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 z-50 mt-1 w-[220px] rounded-md border border-gray-200 bg-white shadow-lg">
                    {/* None option */}
                    <button
                        type="button"
                        onClick={() => handleSelect('')}
                        className={`flex w-full flex-col items-start px-3 py-2 text-left first:rounded-t-md hover:bg-gray-50 ${
                            !currentValue ? 'bg-blue-50' : ''
                        }`}
                    >
                        <span className="text-sm font-medium text-gray-900">None</span>
                        <span className="text-xs text-gray-500">Min/Max Bet: N/A</span>
                    </button>

                    {/* Package options from API */}
                    {options.map((pkg) => (
                        <button
                            key={pkg.master_table_id}
                            type="button"
                            onClick={() => handleSelect(pkg.master_table_id)}
                            className={`flex w-full flex-col items-start px-3 py-2 text-left last:rounded-b-md hover:bg-gray-50 ${
                                currentValue === pkg.master_table_id ? 'bg-blue-50' : ''
                            }`}
                        >
                            <span className="text-sm font-medium text-gray-900">
                                {getDisplayLabel(pkg)}
                            </span>
                            <span className="text-xs text-gray-500">{getMinMaxDisplay(pkg)}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

// ============ MAIN COMPONENT ============

const LiveCasinoConfigurationTab: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [providers, setProviders] = useState<LiveCasinoProviderRow[]>([]);
    const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setFilters] = useState<LiveCasinoFilterState>(defaultLiveCasinoFilterState);

    // Load live casino configs from API
    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch tenant currencies from Wallet Service
            let currencies: string[] = [];
            try {
                currencies = await fetchTenantCurrencies();
            } catch (error) {
                console.warn('Failed to fetch tenant currencies, extracting from configs:', error);
            }

            // Fetch live casino configs
            const response = await fetchAggregatorConfigs('LIVE_CASINO');

            // If no currencies from wallet service, extract from config response
            if (currencies.length === 0) {
                currencies = extractCurrenciesFromConfigs(response);
            }

            setAvailableCurrencies(currencies);

            // Transform API response to table format
            const tableData: LiveCasinoProviderRow[] = response.configs.map(
                (row: ProviderConfigRow) => {
                    const currencyConfigs: Record<
                        string,
                        {
                            aggregator_config_id: string;
                            selected_bet_packages: string | null;
                            bet_packages: BetPackageOption[];
                        }
                    > = {};

                    // Extract package selections for each currency
                    for (const currency of currencies) {
                        const config = getLiveCasinoConfig(row, currency);
                        if (config) {
                            currencyConfigs[currency] = {
                                aggregator_config_id: config.aggregator_config_id,
                                selected_bet_packages: config.selected_bet_packages,
                                bet_packages: config.bet_packages || [],
                            };
                        }
                    }

                    return {
                        id: row.game_provider.game_provider_id,
                        name: row.game_provider.name,
                        currencyConfigs,
                    };
                },
            );

            setProviders(tableData);
        } catch (error) {
            console.error('Failed to load live casino configs:', error);
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Failed to load live casino configurations',
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleFilterClick = () => {
        setIsFilterOpen(true);
    };

    const handleSearchChange = (term: string) => {
        setSearchTerm(term);
        setCurrentPage(1);
    };

    const handleFiltersChange = (newFilters: LiveCasinoFilterState) => {
        setFilters(newFilters);
        setCurrentPage(1);
    };

    const handlePackageChange = async (configId: string, packageId: string) => {
        try {
            // Update via API
            await updateAggregatorConfig(configId, {
                selected_bet_packages: packageId || '',
            });

            // Update local state
            setProviders((prev) =>
                prev.map((provider) => {
                    const updatedConfigs = { ...provider.currencyConfigs };
                    for (const currency of Object.keys(updatedConfigs)) {
                        if (updatedConfigs[currency].aggregator_config_id === configId) {
                            updatedConfigs[currency] = {
                                ...updatedConfigs[currency],
                                selected_bet_packages: packageId || null,
                            };
                        }
                    }
                    return { ...provider, currencyConfigs: updatedConfigs };
                }),
            );

            toast.success('Configuration saved');
        } catch (error) {
            console.error('Failed to update package:', error);
            toast.error(error instanceof Error ? error.message : 'Failed to save configuration');
        }
    };

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        setCurrentPage(newPage);
        setRowsPerPage(newRowsPerPage);
    };

    // Get active currencies from filter
    const activeCurrencies = useMemo(() => {
        const selected = Object.entries(filters.currencies)
            .filter(([, isSelected]) => isSelected)
            .map(([currency]) => currency);
        return selected.length > 0 ? selected : availableCurrencies;
    }, [filters.currencies, availableCurrencies]);

    // Filter providers by search term
    const filteredProviders = useMemo(() => {
        return providers.filter((provider) =>
            provider.name.toLowerCase().includes(searchTerm.toLowerCase()),
        );
    }, [searchTerm, providers]);

    // Paginate data
    const paginatedData = useMemo(() => {
        const first = (currentPage - 1) * rowsPerPage;
        return filteredProviders.slice(first, first + rowsPerPage);
    }, [filteredProviders, currentPage, rowsPerPage]);

    const hasActiveFilters = Object.values(filters.currencies).some(Boolean);

    const handleClearAllFilters = () => {
        setFilters(defaultLiveCasinoFilterState);
    };

    // Table column renderers
    const renderProviderName = (row: LiveCasinoProviderRow) => {
        return <span className="text-sm font-medium text-gray-900">{row.name}</span>;
    };

    const renderCurrencyCell = (row: LiveCasinoProviderRow, currency: string) => {
        const config = row.currencyConfigs[currency];
        if (!config) {
            return <span className="text-sm text-gray-400">-</span>;
        }

        return (
            <PackageDropdown
                configId={config.aggregator_config_id}
                currentValue={config.selected_bet_packages}
                options={config.bet_packages}
                onSelect={handlePackageChange}
            />
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading live casino configurations...</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Search and Filter */}
            <div className="flex items-center justify-between gap-3">
                <div className="w-full">
                    <Searchbar
                        triggerType="header"
                        color="#ffffff"
                        searchTerm={searchTerm}
                        onSearchChange={handleSearchChange}
                        placeholder="Search by provider name"
                    />
                </div>
                <div className="flex gap-2">
                    <button
                        className="flex h-[45px] items-center justify-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-[#EEE] px-5 transition-colors hover:bg-gray-200"
                        onClick={handleFilterClick}
                    >
                        <Filter className="h-4 w-4" />
                        <span>Filter</span>
                    </button>
                </div>
            </div>

            {/* Active Filters */}
            {hasActiveFilters && (
                <div className="flex flex-wrap gap-2">
                    <span className="text-sm text-gray-600">Active filters:</span>
                    {Object.entries(filters.currencies)
                        .filter(([, isSelected]) => isSelected)
                        .map(([currency]) => (
                            <span
                                key={currency}
                                className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-800"
                            >
                                Currency: {currency}
                            </span>
                        ))}
                    <button
                        onClick={handleClearAllFilters}
                        className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600 hover:bg-gray-200"
                    >
                        Clear all
                    </button>
                </div>
            )}

            {/* Title */}
            <h2 className="text-lg font-semibold text-[#222222]">Live Casino Provider</h2>

            {/* Table */}
            {providers.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                    <p>No live casino providers found.</p>
                </div>
            ) : (
                <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
                    <DataTable
                        value={paginatedData}
                        dataKey="id"
                        tableStyle={{ minWidth: '100%' }}
                        rowClassName={() => 'h-14 border-b'}
                        className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                        footer={
                            <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                                <Paginator
                                    className="float-right mr-3"
                                    first={(currentPage - 1) * rowsPerPage}
                                    rows={rowsPerPage}
                                    totalRecords={filteredProviders.length}
                                    rowsPerPageOptions={[5, 10, 25, 50]}
                                    template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                                    onPageChange={(e) => {
                                        const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                        handlePageChange(newPage, e.rows);
                                    }}
                                />
                            </div>
                        }
                    >
                        <Column
                            header="Live Casino Provider"
                            headerClassName="py-[15px]"
                            bodyClassName="py-[15px]"
                            body={renderProviderName}
                            style={{ minWidth: '200px' }}
                        />

                        {activeCurrencies.map((currency) => (
                            <Column
                                key={currency}
                                header={currency}
                                headerClassName="py-[15px] text-center"
                                bodyClassName="py-[15px]"
                                body={(row: LiveCasinoProviderRow) =>
                                    renderCurrencyCell(row, currency)
                                }
                                style={{ minWidth: '180px' }}
                            />
                        ))}
                    </DataTable>
                </div>
            )}

            {/* Filter Panel */}
            <LiveCasinoFilterPanel
                isOpen={isFilterOpen}
                onOpenChange={setIsFilterOpen}
                currentFilters={filters}
                onFiltersChange={handleFiltersChange}
            />
        </div>
    );
};

export default LiveCasinoConfigurationTab;
