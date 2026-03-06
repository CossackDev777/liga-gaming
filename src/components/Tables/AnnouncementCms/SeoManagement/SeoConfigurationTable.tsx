'use client';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Paginator } from 'primereact/paginator';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Check, X } from 'lucide-react';
import ComboBox from '@/components/ui/combo-box';
import React from 'react';

export interface SeoRow {
    id: string;
    domainId: string;
    domainUrl: string;
    status: string;
    noOfScript: number;
    canonicalAmpUrl: string;
    ampEnabled: boolean;
    lastUpdated: string;
    updatedBy: string;
}

interface Props {
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    data: SeoRow[];
    onEdit: (id: string) => void;
}

type ComboBoxType = 'confirm' | 'danger' | 'pending';

const STATUS_DISPLAY_MAP: Record<string, { type: ComboBoxType; label: string }> = {
    active: { type: 'confirm', label: 'Active' },
    inactive: { type: 'danger', label: 'Inactive' },
    pending: { type: 'pending', label: 'Pending' },
};

export default function SeoConfigurationTable({
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    data,
    loading,
    onEdit,
}: Props) {
    const renderStatus = (row: SeoRow) => {
        const statusConfig = STATUS_DISPLAY_MAP[row.status] || {
            type: 'pending' as ComboBoxType,
            label: row.status,
        };
        return <ComboBox type={statusConfig.type} label={statusConfig.label} />;
    };

    const renderAmpEnabled = (row: SeoRow) => (
        <div className="flex justify-center">
            {row.ampEnabled ? (
                <Check className="h-5 w-5 text-green-600" />
            ) : (
                <X className="h-5 w-5 text-red-600" />
            )}
        </div>
    );

    const renderLastUpdated = (row: SeoRow) => (
        <div className="flex flex-col text-xs">
            <span>{row.lastUpdated}</span>
            <span className="text-gray-500">By {row.updatedBy}</span>
        </div>
    );

    const renderAction = (row: SeoRow) => (
        <Button
            className="cursor-pointer"
            size="icon"
            variant="ghost"
            onClick={() => onEdit(row.id)}
        >
            <Image src="/editBtn.png" alt="edit" width={36} height={30} className="h-[30px] w-9" />
        </Button>
    );

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading SEO configs...</p>
            </div>
        );
    }

    return (
        <div className="rounded-xl bg-white">
            <DataTable
                value={data}
                tableStyle={{ minWidth: '1400px' }}
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-xl text-left"
                footer={
                    <div className="float-right w-[100%] rounded-b-[15px] border border-t-0 border-gray-200">
                        <Paginator
                            className="float-right mr-3"
                            first={(currentPage - 1) * rowsPerPage}
                            rows={rowsPerPage}
                            totalRecords={totalCount}
                            rowsPerPageOptions={[5, 10, 25]}
                            template="PrevPageLink PageLinks NextPageLink RowsPerPageDropdown"
                            onPageChange={(e) => {
                                const newPage = Math.floor((e.first ?? 0) / e.rows) + 1;
                                onPageChange(newPage, e.rows);
                            }}
                        />
                    </div>
                }
            >
                <Column field="domainUrl" header="Domain URL" />
                <Column header="Status" body={renderStatus} />
                <Column field="noOfScript" header="No of Script" />
                <Column field="canonicalAmpUrl" header="Canonical / AMP URL" />
                <Column header="AMP Enable" body={renderAmpEnabled} />
                <Column header="Last Updated" body={renderLastUpdated} />
                <Column header="Action" body={renderAction} />
            </DataTable>
        </div>
    );
}
