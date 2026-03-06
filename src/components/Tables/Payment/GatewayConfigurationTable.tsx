'use client';

import React from 'react';
import { Edit, Check, X } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { GatewayWithConfig } from '@/types/paymentTypes';
import { Paginator } from 'primereact/paginator';

interface GatewayConfigTableProps {
    gatewayConfigs: GatewayWithConfig[];
    loading?: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onEditGatewayConfig?: (config: GatewayWithConfig) => void;
}

interface TransformedGatewayConfig {
    id: string;
    gatewayName: string;
    gatewayCode: string;
    provider: string;
    type: 'fiat' | 'crypto' | 'FIAT' | 'CRYPTO';
    flowType: 'SDK' | 'REDIRECT' | 'QR_DEEPLINK' | string;
    currencies: string[];
    isEnabled: boolean;
    credentialsSet: boolean;
    limits: { min_amount: number; max_amount: number } | null;
    displayOrder: number;
    originalConfig: GatewayWithConfig;
    isInvalid: boolean;
}

function transformGatewayConfigData(config: GatewayWithConfig): TransformedGatewayConfig {
    if (!config || !config.gateway_id) {
        console.error('Invalid gateway config data:', config);
        return {
            id: '',
            gatewayName: '',
            gatewayCode: '',
            provider: '',
            type: 'fiat' as const,
            flowType: '',
            currencies: [],
            isEnabled: false,
            credentialsSet: false,
            limits: null,
            displayOrder: 0,
            originalConfig: config || ({} as GatewayWithConfig),
            isInvalid: true,
        };
    }

    return {
        id: config.gateway_id,
        gatewayName: config.gateway_name || '',
        gatewayCode: config.gateway_code || '',
        provider: config.provider || '',
        type: config.type || 'fiat',
        flowType: config.flow_type || '',
        currencies: config.currencies || [],
        isEnabled: config.tenant_config?.is_enabled || false,
        credentialsSet: config.tenant_config?.credentials_configured || false,
        limits: config.tenant_config?.limits || null,
        displayOrder: config.tenant_config?.display_order || 0,
        originalConfig: config,
        isInvalid: false,
    };
}

export default function GatewayConfigTable({
    gatewayConfigs = [],
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onEditGatewayConfig,
}: GatewayConfigTableProps) {
    const first = (currentPage - 1) * rowsPerPage;

    const transformedConfigs = gatewayConfigs
        .filter((config) => config && config.gateway_id)
        .map((config) => transformGatewayConfigData(config))
        .filter((item) => !item.isInvalid);

    const renderGatewayName = (row: TransformedGatewayConfig) => {
        return (
            <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-900">{row.gatewayName}</span>
                <span className="mt-1 inline-flex w-fit items-center rounded bg-[#669AC833] px-2 py-0.5 text-xs font-medium text-[#2463EB]">
                    {row.gatewayCode}
                </span>
            </div>
        );
    };

    const renderFlowType = (row: TransformedGatewayConfig) => {
        return <span className="text-sm text-gray-900">{row.flowType || '-'}</span>;
    };

    const renderProvider = (row: TransformedGatewayConfig) => {
        return <span className="text-sm text-gray-900 capitalize">{row.provider}</span>;
    };

    const renderType = (row: TransformedGatewayConfig) => {
        return <span className="text-sm text-gray-900 capitalize">{row.type}</span>;
    };

    const renderCurrencies = (row: TransformedGatewayConfig) => {
        if (!row.currencies || row.currencies.length === 0) {
            return <span className="text-sm text-gray-400">-</span>;
        }

        if (row.currencies.length <= 3) {
            return (
                <div className="flex flex-wrap gap-1">
                    {row.currencies.map((currency) => (
                        <span
                            key={currency}
                            className="inline-flex items-center rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700"
                        >
                            {currency}
                        </span>
                    ))}
                </div>
            );
        }

        return (
            <div className="flex flex-wrap gap-1">
                {row.currencies.slice(0, 2).map((currency) => (
                    <span
                        key={currency}
                        className="inline-flex items-center rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700"
                    >
                        {currency}
                    </span>
                ))}
                <span className="inline-flex items-center rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
                    +{row.currencies.length - 2}
                </span>
            </div>
        );
    };

    const renderEnabled = (row: TransformedGatewayConfig) => {
        return (
            <div className="flex justify-center">
                {row.isEnabled ? (
                    <Check className="h-5 w-5 text-green-600" />
                ) : (
                    <X className="h-5 w-5 text-red-600" />
                )}
            </div>
        );
    };

    const renderCredentialsSet = (row: TransformedGatewayConfig) => {
        return (
            <div className="flex justify-center">
                {row.credentialsSet ? (
                    <Check className="h-5 w-5 text-green-600" />
                ) : (
                    <X className="h-5 w-5 text-red-600" />
                )}
            </div>
        );
    };

    const renderLimits = (row: TransformedGatewayConfig) => {
        const { limits } = row;

        if (!limits || (limits.min_amount === 0 && limits.max_amount === 0)) {
            return <span className="text-sm text-gray-400">Not set</span>;
        }

        return (
            <span className="text-sm text-gray-900">
                ${limits.min_amount?.toLocaleString() || '0'} – $
                {limits.max_amount?.toLocaleString() || '0'}
            </span>
        );
    };

    const renderDisplayOrder = (row: TransformedGatewayConfig) => {
        return (
            <div className="flex justify-center">
                <span className="text-sm text-gray-900">{row.displayOrder || 0}</span>
            </div>
        );
    };

    const renderActions = (row: TransformedGatewayConfig) => {
        const handleEditClick = () => {
            if (onEditGatewayConfig) {
                onEditGatewayConfig(row.originalConfig);
            }
        };

        return (
            <div className="flex justify-center">
                <button
                    onClick={handleEditClick}
                    className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
                    title="Configure Gateway"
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
                <p className="mt-2 text-gray-600">Loading gateway configurations...</p>
            </div>
        );
    }

    if (gatewayConfigs.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No gateway configurations found.</p>
            </div>
        );
    }

    return (
        <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
            <DataTable
                value={transformedConfigs}
                dataKey="id"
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
                <Column
                    header="Gateway Name"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderGatewayName}
                />

                <Column
                    header="Flow Type"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderFlowType}
                />

                <Column
                    header="Provider"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderProvider}
                />

                <Column
                    header="Type"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderType}
                />

                <Column
                    header="Currencies"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderCurrencies}
                />

                <Column
                    header="Enabled"
                    headerClassName="py-[15px] text-center"
                    bodyClassName="py-[15px]"
                    body={renderEnabled}
                />

                <Column
                    header="Credentials Set"
                    headerClassName="py-[15px] text-center"
                    bodyClassName="py-[15px]"
                    body={renderCredentialsSet}
                />

                <Column
                    header="Min/Max Limits"
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderLimits}
                />

                <Column
                    header="Display Order"
                    headerClassName="py-[15px] text-center"
                    bodyClassName="py-[15px]"
                    body={renderDisplayOrder}
                />

                <Column
                    header="Actions"
                    headerClassName="py-[15px] text-center"
                    bodyClassName="py-[15px]"
                    body={renderActions}
                />
            </DataTable>
        </div>
    );
}
