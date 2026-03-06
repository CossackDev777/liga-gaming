'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Eye, Edit, Check, X, AlertTriangle } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import { PaymentGateway } from '@/types/paymentTypes';

const columns = [
    { key: 'logo', label: 'Logo' },
    { key: 'gatewayName', label: 'Gateway Name' },
    { key: 'provider', label: 'Provider' },
    { key: 'type', label: 'Type' },
    { key: 'flowType', label: 'Flow Type' },
    { key: 'status', label: 'Status' },
    { key: 'limits', label: 'Limits' },
    { key: 'usageStats', label: 'Usage Stats' },
    { key: 'actions', label: 'Action' },
    { key: 'eye', label: '' },
];

interface GatewayTableProps {
    gateways: PaymentGateway[];
    loading?: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onEditGateway?: (gateway: PaymentGateway) => void;
}

export default function GatewayTable({
    gateways = [],
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onEditGateway,
}: GatewayTableProps) {
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
        Object.fromEntries(columns.map((col) => [col.key, true])),
    );
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const first = (currentPage - 1) * rowsPerPage;

    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const TableEyeOptions = () => (
        <div className="relative inline-block" ref={dropdownRef}>
            <button onClick={() => setShowDropdown((prev) => !prev)}>
                <Eye className="mx-auto h-4 w-4 text-[#2463EB]" />
            </button>
            {showDropdown && (
                <ViewColumnOption
                    options={columns}
                    checkedItems={checkedItems}
                    onToggle={toggleOption}
                />
            )}
        </div>
    );

    const renderLogo = (gateway: PaymentGateway) => {
        return (
            <div className="flex justify-center">
                {gateway.logo_url ? (
                    <img
                        src={gateway.logo_url}
                        alt={`${gateway.provider} logo`}
                        className="h-8 w-8 rounded object-contain"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                    />
                ) : null}
                <div
                    className={`flex h-8 w-8 items-center justify-center rounded bg-[#2463EB]/10 text-xs font-semibold text-[#2463EB] ${gateway.logo_url ? 'hidden' : ''}`}
                >
                    {gateway.provider.substring(0, 2).toUpperCase()}
                </div>
            </div>
        );
    };

    const renderGatewayName = (gateway: PaymentGateway) => {
        return (
            <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">{gateway.gateway_name}</span>
                <span className="mt-1 inline-flex w-fit items-center rounded bg-[#669AC833] px-2 py-0.5 text-xs font-medium text-[#2463EB]">
                    {gateway.gateway_code}
                </span>
            </div>
        );
    };

    const renderProvider = (gateway: PaymentGateway) => {
        return <span className="text-sm text-gray-900 capitalize">{gateway.provider}</span>;
    };

    const renderType = (gateway: PaymentGateway) => {
        return <span className="text-sm text-gray-900 capitalize">{gateway.type}</span>;
    };

    const renderFlowType = (gateway: PaymentGateway) => {
        const flowTypeMap: Record<string, string> = {
            SDK: 'SDK',
            REDIRECT: 'Redirect',
            QR_DEEPLINK: 'QR DeepLink',
        };

        return (
            <span className="text-sm text-gray-900">
                {flowTypeMap[gateway.flow_type] || gateway.flow_type}
            </span>
        );
    };

    const renderStatus = (gateway: PaymentGateway) => {
        const getStatusIcon = (status: string) => {
            const normalizedStatus = status?.toLowerCase();

            switch (normalizedStatus) {
                case 'active':
                    return <Check className="h-5 w-5 text-green-600" />;
                case 'inactive':
                    return <X className="h-5 w-5 text-red-600" />;
                case 'maintenance':
                    return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
                default:
                    return <X className="h-5 w-5 text-red-600" />;
            }
        };

        return <div className="flex justify-center">{getStatusIcon(gateway.status)}</div>;
    };

    const renderLimits = (gateway: PaymentGateway) => {
        let limits = gateway.limits;

        if (Array.isArray(limits)) {
            limits = limits[0];
        }

        if (!limits) {
            return <span className="text-sm text-gray-400">No limits set</span>;
        }

        return (
            <div className="min-w-[120px] space-y-1 text-sm">
                <div className="flex items-center gap-2">
                    <span className="w-10 text-xs text-gray-500">Min:</span>
                    <span className="font-medium text-black">
                        ${limits.min_amount?.toLocaleString() || '0'}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-10 text-xs text-gray-500">Max:</span>
                    <span className="font-medium text-black">
                        ${limits.max_amount?.toLocaleString() || '0'}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-10 text-xs text-gray-500">Daily:</span>
                    <span className="font-medium text-black">
                        ${limits.daily_limit?.toLocaleString() || '0'}
                    </span>
                </div>
            </div>
        );
    };

    const renderUsageStats = (gateway: PaymentGateway) => {
        const stats = gateway.usage_stats;

        if (!stats) {
            return <span className="text-sm text-gray-400">No data</span>;
        }

        return (
            <div className="min-w-[140px] space-y-1 text-sm">
                <div className="flex items-center gap-2">
                    <span className="w-20 text-xs text-gray-500">Transactions:</span>
                    <span className="font-medium text-black">
                        {stats.total_transactions?.toLocaleString() || '0'}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-20 text-xs text-gray-500">Success Rate:</span>
                    <span className="font-medium text-black">
                        {stats.success_rate?.toFixed(2) || '0'}%
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="w-20 text-xs text-gray-500">Volume:</span>
                    <span className="font-medium text-black">
                        ${stats.total_volume?.toLocaleString() || '0'}
                    </span>
                </div>
            </div>
        );
    };

    const renderActions = (gateway: PaymentGateway) => {
        const handleEditClick = () => {
            if (onEditGateway) {
                onEditGateway(gateway);
            }
        };

        return (
            <div className="flex justify-center">
                <button
                    onClick={handleEditClick}
                    className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
                    title="Edit Gateway"
                >
                    <Edit size={16} className="stroke-white" />
                </button>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading gateways...</p>
            </div>
        );
    }

    if (gateways.length === 0) {
        return (
            <div className="flex h-40 items-center justify-center">
                <span className="text-[#757575]">No payment gateways found.</span>
            </div>
        );
    }

    return (
        <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
            <DataTable
                value={gateways}
                dataKey="gateway_id"
                tableStyle={{ minWidth: '80rem' }}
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
                {checkedItems.logo && (
                    <Column
                        header="Logo"
                        headerClassName="py-[15px] text-center"
                        bodyClassName="py-[15px]"
                        body={renderLogo}
                    />
                )}

                {checkedItems.gatewayName && (
                    <Column
                        header="Gateway Name"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderGatewayName}
                    />
                )}

                {checkedItems.provider && (
                    <Column
                        header="Provider"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderProvider}
                    />
                )}

                {checkedItems.type && (
                    <Column
                        header="Type"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderType}
                    />
                )}

                {checkedItems.flowType && (
                    <Column
                        header="Flow Type"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderFlowType}
                    />
                )}

                {checkedItems.status && (
                    <Column
                        header="Status"
                        headerClassName="py-[15px] text-center"
                        bodyClassName="py-[15px]"
                        body={renderStatus}
                    />
                )}

                {checkedItems.limits && (
                    <Column
                        header="Limits"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderLimits}
                    />
                )}

                {checkedItems.usageStats && (
                    <Column
                        header="Usage Stats"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={renderUsageStats}
                    />
                )}

                {checkedItems.actions && (
                    <Column
                        header="Action"
                        headerClassName="py-[15px] text-center"
                        bodyClassName="py-[15px]"
                        body={renderActions}
                    />
                )}

                {checkedItems.eye && (
                    <Column
                        header={<TableEyeOptions />}
                        headerClassName="py-[15px] text-center"
                        bodyClassName="py-[15px]"
                    />
                )}
            </DataTable>
        </div>
    );
}
