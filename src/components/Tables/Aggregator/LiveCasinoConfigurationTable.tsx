'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { toast } from 'react-toastify';

interface BettingPackage {
    value: string;
    label: string;
    minBet: number | null;
    maxBet: number | null;
}

const BETTING_PACKAGES: BettingPackage[] = [
    { value: 'none', label: 'None', minBet: null, maxBet: null },
    { value: 'package_a', label: 'Package A', minBet: 1, maxBet: 600 },
    { value: 'package_b', label: 'Package B', minBet: 10, maxBet: 1200 },
    { value: 'package_c', label: 'Package C', minBet: 10, maxBet: 10000 },
];

export interface LiveCasinoProviderRow {
    id: string;
    name: string;
    configurations: Record<string, string>;
}

interface LiveCasinoConfigurationTableProps {
    providers: LiveCasinoProviderRow[];
    currencies: string[];
    loading?: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onPackageChange: (providerId: string, currency: string, packageValue: string) => void;
}

interface PackageDropdownProps {
    providerId: string;
    currency: string;
    currentValue: string;
    onSelect: (providerId: string, currency: string, packageValue: string) => void;
}

function PackageDropdown({ providerId, currency, currentValue, onSelect }: PackageDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const currentPackage =
        BETTING_PACKAGES.find((p) => p.value === currentValue) || BETTING_PACKAGES[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = async (packageValue: string) => {
        setIsOpen(false);
        onSelect(providerId, currency, packageValue);

        try {
            await new Promise((resolve) => setTimeout(resolve, 300));
            toast.success('Configuration saved');
        } catch {
            toast.error('Failed to save configuration');
        }
    };

    const getMinMaxDisplay = (pkg: BettingPackage) => {
        if (pkg.minBet === null || pkg.maxBet === null) {
            return 'Min/Max Bet: N/A';
        }
        return `Min/Max Bet: ${pkg.minBet}/${pkg.maxBet}`;
    };

    return (
        <div ref={dropdownRef} className="relative">
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="flex h-[52px] min-w-[140px] flex-col items-start justify-center rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-left transition-colors hover:bg-gray-100"
            >
                <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">
                        {currentPackage.label}
                    </span>
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                </div>
                <span className="text-xs text-gray-500">{getMinMaxDisplay(currentPackage)}</span>
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 z-50 mt-1 w-[180px] rounded-md border border-gray-200 bg-white shadow-lg">
                    {BETTING_PACKAGES.map((pkg) => (
                        <button
                            key={pkg.value}
                            type="button"
                            onClick={() => handleSelect(pkg.value)}
                            className={`flex w-full flex-col items-start px-3 py-2 text-left first:rounded-t-md last:rounded-b-md hover:bg-gray-50 ${
                                currentValue === pkg.value ? 'bg-blue-50' : ''
                            }`}
                        >
                            <span className="text-sm font-medium text-gray-900">{pkg.label}</span>
                            <span className="text-xs text-gray-500">{getMinMaxDisplay(pkg)}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function LiveCasinoConfigurationTable({
    providers,
    currencies,
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onPackageChange,
}: LiveCasinoConfigurationTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const renderProviderName = (row: LiveCasinoProviderRow) => {
        return <span className="text-sm font-medium text-gray-900">{row.name}</span>;
    };

    const renderCurrencyCell = (row: LiveCasinoProviderRow, currency: string) => {
        const currentPackageValue = row.configurations[currency] || 'none';

        return (
            <PackageDropdown
                providerId={row.id}
                currency={currency}
                currentValue={currentPackageValue}
                onSelect={onPackageChange}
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

    if (providers.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No live casino providers found.</p>
            </div>
        );
    }

    return (
        <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
            <DataTable
                value={providers}
                dataKey="id"
                tableStyle={{ minWidth: '100%' }}
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-[15px]"
                footer={
                    <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                        <Paginator
                            className="float-right mr-3"
                            first={first}
                            rows={rowsPerPage}
                            totalRecords={totalCount}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                            onPageChange={(e) => {
                                const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                onPageChange(newPage, e.rows);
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

                {currencies.map((currency) => (
                    <Column
                        key={currency}
                        header={currency}
                        headerClassName="py-[15px] text-center"
                        bodyClassName="py-[15px]"
                        body={(row: LiveCasinoProviderRow) => renderCurrencyCell(row, currency)}
                        style={{ minWidth: '160px' }}
                    />
                ))}
            </DataTable>
        </div>
    );
}
