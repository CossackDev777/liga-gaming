'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Eye } from 'lucide-react';
import { Button } from '../../ui/button';
import { Paginator } from 'primereact/paginator';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import { useDispatch, useSelector } from 'react-redux';
import { ThemeFullInfoType } from '@/types/themeTypes';
import Image from 'next/image';
import { RootState } from '@/lib/store';
import { deleteTheme as deleteThemeStore } from '@/lib/store/slices/tableSlices/Tenant/themeManagementTableSlice';
import { toast } from 'react-toastify';
import { deleteTheme } from '@/data/api/Tenant/themeManagementTable';
import DeleteConfirmationDialog from '@/components/Dialog/DeleteConfirmationDialog';

interface Props {
    loading: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onThemeEdit: (themeFullInfo: ThemeFullInfoType) => void;
}

const tenantPageOptions = [
    { key: 'themeName', label: 'Theme Name' },
    { key: 'description', label: 'Description' },
    { key: 'endpoint', label: 'Application Endpoint' },
    { key: 'createdAt', label: 'Created At' },
    { key: 'action', label: 'Action' },
];

export default function ThemeManagementTable({
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onThemeEdit,
}: Props) {
    const t = useTranslations('themeManagement');
    const [tableLoading] = useState(false);
    const themes = useSelector((state: RootState) => state.themeManagementTable.themes);
    const dispatch = useDispatch();

    // View Columns selector
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
        themeName: true,
        description: true,
        endpoint: true,
        createdAt: true,
        updatedAt: true,
        action: true,
    });

    const [showDropdown, setShowDropdown] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [themeToDelete, setThemeToDelete] = useState<string | null>(null);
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

    const TableEyeOptions = () => (
        <div className="relative inline-block" ref={dropdownRef}>
            <button onClick={() => setShowDropdown((prev) => !prev)}>
                <Eye className="auto items-right flex h-4 w-4 cursor-pointer text-[#2463EB]" />
            </button>
            {showDropdown && (
                <ViewColumnOption
                    options={tenantPageOptions}
                    checkedItems={checkedItems}
                    onToggle={toggleOption}
                />
            )}
        </div>
    );

    const handleEditClick = (themeId: string) => {
        const theme = themes.find((t) => t.id === themeId);
        if (!theme) return;

        const themeFullInfo: ThemeFullInfoType = {
            id: theme.id,
            name: theme.name,
            description: theme.description,
            created_at: theme.created_at,
            updated_at: theme.updated_at,

            status: 'active',
            version: '1.0.0',
            cloudfront_origin_domain: theme.application_endpoint,
            cloudfront_distribution_id: '',
        };

        onThemeEdit(themeFullInfo);
    };

    const confirmDelete = (themeId: string) => {
        setThemeToDelete(themeId);
        setShowDeleteDialog(true);
    };

    const handleDeleteConfirmed = async () => {
        if (!themeToDelete) return;

        const response = await deleteTheme(themeToDelete);
        if (response) {
            toast.success(t('toast.deleteThemeSuccess'));
            dispatch(deleteThemeStore(themeToDelete));
        } else {
            toast.error(t('toast.deleteThemeFailed'));
        }

        setShowDeleteDialog(false);
        setThemeToDelete(null);
    };

    const handleDeleteCanceled = () => {
        setShowDeleteDialog(false);
        setThemeToDelete(null);
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading themes...</p>
            </div>
        );
    }

    if (themes.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No tenants found.</p>
            </div>
        );
    }
    return (
        <div className="rounded-xl bg-white">
            <DataTable
                value={themes}
                loading={tableLoading}
                dataKey="id"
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
                {checkedItems['themeName'] && <Column field="name" header="THEME NAME" />}
                {checkedItems['description'] && (
                    <Column className="text-left" field="description" header="DESCRIPTION" />
                )}
                {checkedItems['endpoint'] && (
                    <Column field="application_endpoint" header="APPLICATION ENDPOINT" />
                )}

                {checkedItems['createdAt'] && (
                    <Column
                        field="createdAt"
                        header="CREATE AT"
                        body={(row) => {
                            const date = new Date(row.created_at * 1000);
                            return new Intl.DateTimeFormat('en-US', {
                                year: '2-digit',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                            }).format(date);
                        }}
                    />
                )}
                {checkedItems['lastUpdated'] && (
                    <Column
                        field="lastUpdated"
                        header="LAST UPDATED"
                        body={(row) => {
                            const date = new Date(row.updated_at * 1000);
                            return new Intl.DateTimeFormat('en-US', {
                                year: '2-digit',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                            }).format(date);
                        }}
                    />
                )}
                {checkedItems['action'] && (
                    <Column
                        header="ACTION"
                        body={(row) => (
                            <div className="flex">
                                <div className="flex gap-2">
                                    <Button
                                        className="cursor-pointer"
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => handleEditClick(row.id)}
                                    >
                                        <Image
                                            src="/editBtn.png"
                                            alt="edit"
                                            width={36}
                                            height={30}
                                            className="h-[30px] w-9"
                                        />
                                    </Button>
                                </div>
                                <div className="flex gap-2 pl-[10px]">
                                    <Button
                                        className="cursor-pointer"
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => confirmDelete(row.id)}
                                    >
                                        <Image
                                            src="/delBtn.png"
                                            alt="delete"
                                            width={36}
                                            height={30}
                                            className="h-[30px] w-9"
                                        />
                                    </Button>
                                </div>
                            </div>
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
            <DeleteConfirmationDialog
                open={showDeleteDialog}
                onConfirm={handleDeleteConfirmed}
                onCancel={handleDeleteCanceled}
            />
        </div>
    );
}
