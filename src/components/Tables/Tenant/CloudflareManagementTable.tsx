'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Eye, Trash2 } from 'lucide-react';
import { Button } from '../../ui/button';
import { Paginator } from 'primereact/paginator';

import ConfirmDialog from '../../Dialog/ConfirmDialog';

import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import { Cloudflare } from '@/data/api/Tenant/cloudflareManagementTable';
import { formatDateTime } from '@/utils/textFormattingUtil';

interface Props {
    cloudflares: Cloudflare[];
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onAccountDelete: (deletingAccountId: string) => Promise<boolean>;
}
const cloudflarePageOptions = [
    { key: 'email', label: 'Cloudflare Account' },
    { key: 'connectedAt', label: 'Connected At' },
    { key: 'lastSync', label: 'Last Sync' },
    { key: 'permissionValid', label: 'Permission Valid' },
    { key: 'status', label: 'Status' },
    { key: 'action', label: 'Action' },
];

export default function CloudflareManagementTable({
    cloudflares,
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onAccountDelete,
}: Props) {
    const t = useTranslations('cloudflareManagement');
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deletingAccountId, setDeletingAccountId] = useState<string | null>(null);

    // View Columns selector
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
        email: true,
        connectedAt: true,
        lastSync: true,
        permissionValid: true,
        status: true,
        action: true,
    });
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // TableEyeOptions
    const TableEyeOptions = () => (
        <div className="relative inline-block" ref={dropdownRef}>
            <button onClick={() => setShowDropdown((prev) => !prev)}>
                <Eye className="auto items-right flex h-4 w-4 cursor-pointer text-[#2463EB]" />
            </button>
            {showDropdown && (
                <ViewColumnOption
                    options={cloudflarePageOptions}
                    checkedItems={checkedItems}
                    onToggle={toggleOption}
                />
            )}
        </div>
    );

    // DELETE logic
    const handleRequestDelete = (id: string) => {
        setConfirmOpen(true);
        setDeletingAccountId(id);
    };
    const handleConfirmDelete = async () => {
        if (!deletingAccountId) return;
        const success: boolean = await onAccountDelete(deletingAccountId);
        setConfirmOpen(false);
        if (success) {
            toast.success(t('toast.successfullyDeletedCloudflareAccount'));
        } else {
            toast.error(t('toast.failedToDeleteCloudflareAccount'));
        }
        setDeletingAccountId(null);
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading cloudflares...</p>
            </div>
        );
    }

    if (cloudflares.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No cloudflares found.</p>
            </div>
        );
    }

    // RENDER
    return (
        <div className="rounded-xl bg-white">
            <DataTable
                value={cloudflares}
                loading={loading}
                dataKey="id"
                tableStyle={{ minWidth: '60rem' }}
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-t-[15px]"
                first={(currentPage - 1) * rowsPerPage}
                rows={rowsPerPage}
                totalRecords={totalCount}
                rowsPerPageOptions={[5, 10, 25]}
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
                {checkedItems.email && <Column field="account_email" header="CLOUDFLARE ACCOUNT" />}
                {checkedItems.connectedAt && (
                    <Column
                        field="connected_at"
                        header="CONNECTED AT"
                        body={(row: Cloudflare) => formatDateTime(row.connected_at)}
                    />
                )}
                {checkedItems.lastSync && (
                    <Column
                        field="last_sync"
                        header="LAST SYNC"
                        body={(row: Cloudflare) => formatDateTime(row.last_sync)}
                    />
                )}
                {checkedItems.permissionValid && (
                    <Column
                        field="permissions_valid"
                        header="PERMISSION VALID"
                        body={(row: Cloudflare) =>
                            row.permissions_valid ? (
                                <span style={{ color: '#00A66F' }}>True</span>
                            ) : (
                                <span style={{ color: '#FF4D4F' }}>False</span>
                            )
                        }
                    />
                )}
                {checkedItems.status && (
                    <Column
                        field="status"
                        header="STATUS"
                        body={(row: Cloudflare) =>
                            row.status === 'ACTIVED' ? (
                                <span className="rounded-full bg-[#f3f6fa] px-3 py-1 text-[#717C8A]">
                                    {t('status.actived')}
                                </span>
                            ) : (
                                <button className="rounded-full border border-[#2463EB] bg-white px-3 py-1 text-[#2463EB]">
                                    {t('status.inactived')}
                                </button>
                            )
                        }
                    />
                )}
                {checkedItems.action && (
                    <Column
                        header={
                            <div className="items-left justify-space-between flex gap-2">
                                <div>ACTION</div>
                            </div>
                        }
                        headerClassName="text-center"
                        className="text-center"
                        body={(row: Cloudflare) => (
                            <Button
                                size="icon"
                                className="items-left flex h-8 w-8 cursor-pointer bg-[#ff9500] text-white hover:bg-[#ff9500]/90"
                                onClick={() => handleRequestDelete(row.id)}
                            >
                                <Trash2 className="items-left flex h-4 w-4" />
                            </Button>
                        )}
                    />
                )}
                <Column
                    header={
                        <div className="items-left justify-space-between flex gap-2">
                            <TableEyeOptions />
                        </div>
                    }
                ></Column>
            </DataTable>

            <ConfirmDialog
                open={confirmOpen}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmOpen(false)}
                message={t('message.confirmLetter')}
            />
        </div>
    );
}
