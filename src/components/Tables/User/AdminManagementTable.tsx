'use client';

import React, { FC, useState, useRef, useEffect } from 'react';
import { Eye, Wallet, Edit, Trash2 } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import { toast } from 'react-toastify';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import { deleteAdmin } from '@/data/api/User/adminManagementTable';
import { Admin } from '@/data/mock/User/adminTableData';
import { Paginator } from 'primereact/paginator';

const columns = [
    { key: 'username', label: 'Username' },
    { key: 'nickname', label: 'Nickname' },
    { key: 'contact', label: 'Contact Info' },
    { key: 'role', label: 'Account Role' },
    { key: 'permissionTemplate', label: 'Permission Template' },
    { key: 'lastLoginIp', label: 'Last Login IP' },
    { key: 'lastLoginTime', label: 'Last Login Time' },
    { key: 'status', label: 'Status' },
    { key: 'balance', label: 'Balance & Currency' },
    { key: 'createdAt', label: 'Created' },
    { key: 'actions', label: 'Actions' },
    { key: 'eye', label: '' },
];

interface AdminManagementTableProps {
    admins: Admin[];
    loading?: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onEditAdmin?: (admin: Admin) => void;
    onViewAdmin?: (admin: Admin) => void;
    onDeleteAdmin?: (adminId: string) => void;
    onAdminDeleted?: () => void;
}

const transformAdminData = (admin: Admin) => {
    if (!admin || !admin.admin_id) {
        console.warn('Invalid admin data:', admin);
        return null;
    }

    return {
        id: admin.admin_id,
        username: admin.username || '',
        nickname: admin.nickname || '',
        contact: {
            email: admin.contact?.email || '',
            phone: admin.contact?.phone || '',
        },
        role: admin.role || 'ADMIN',
        permissionTemplate: admin.permission_template?.template_name || 'No template',
        lastLoginIp: admin.last_login_ip || 'N/A',
        lastLoginTime:
            admin.last_active_at > 10000000000 ? admin.last_active_at : admin.last_active_at * 1000,
        createdAt: admin.created_at > 10000000000 ? admin.created_at : admin.created_at * 1000,
        status: admin.status || 'ACTIVE',
        balance: {
            currency: admin.currency || 'USD',
            amount: admin.balance || 0,
            maxAmount: 50000.0,
        },
        originalAdmin: admin,
    };
};

type TransformedAdmin = NonNullable<ReturnType<typeof transformAdminData>>;

const AdminManagementTable: FC<AdminManagementTableProps> = ({
    admins = [],
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onViewAdmin,
    onAdminDeleted,
}) => {
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
        Object.fromEntries(columns.map((col) => [col.key, true])),
    );
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [deleteLoading, setDeleteLoading] = useState<string | null>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [adminToDelete, setAdminToDelete] = useState<Admin | null>(null);

    const first = (currentPage - 1) * rowsPerPage;

    const transformedAdmins: TransformedAdmin[] = admins
        .filter((admin): admin is Admin => Boolean(admin && admin.admin_id))
        .map(transformAdminData)
        .filter((admin): admin is TransformedAdmin => admin !== null);

    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handleDeleteClick = (admin: Admin) => {
        setAdminToDelete(admin);
        setShowDeleteDialog(true);
    };

    const handleConfirmDelete = async () => {
        if (!adminToDelete) return;

        setShowDeleteDialog(false);
        setDeleteLoading(adminToDelete.admin_id);

        try {
            await deleteAdmin(adminToDelete.admin_id);
            toast.success(`Admin "${adminToDelete.username}" deleted successfully!`);
            if (onAdminDeleted) {
                onAdminDeleted();
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to delete admin';
            toast.error(errorMessage);
        } finally {
            setDeleteLoading(null);
            setAdminToDelete(null);
        }
    };

    const handleCancelDelete = () => {
        setShowDeleteDialog(false);
        setAdminToDelete(null);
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

    const formatDateTime = (input: number) => {
        if (!input) return '-';
        const date = new Date(input);
        return new Intl.DateTimeFormat('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(date);
    };

    const renderContact = (row: TransformedAdmin) => {
        const { email, phone } = row.contact;
        return (
            <div className="space-y-1 text-sm">
                {email && (
                    <div className="flex items-center">
                        <span className="mr-1 text-xs text-gray-500">•</span>
                        <span>{email}</span>
                    </div>
                )}
                {phone && (
                    <div className="flex items-center">
                        <span className="mr-1 text-xs text-gray-500">•</span>
                        <span>{phone}</span>
                    </div>
                )}
                {!email && !phone && <span className="text-xs text-gray-400">No contact info</span>}
            </div>
        );
    };

    const renderBalance = (row: TransformedAdmin) => {
        const { currency, amount } = row.balance;

        return (
            <div className="flex h-full w-full items-center justify-center gap-[16px]">
                <div className="flex flex-col items-center">
                    <span className="text-sm leading-none font-medium">
                        {currency} {amount.toFixed(2)}
                    </span>
                    <span className="mt-1 text-xs text-gray-400">Balance</span>
                </div>
                <button className="rounded p-1" title="View Wallet Details">
                    <Wallet size={18} className="stroke-[#2463EB]" />
                </button>
            </div>
        );
    };

    const renderStatus = (status: string) => {
        const getStatusStyle = (status: string) => {
            switch (status) {
                case 'ACTIVE':
                    return 'bg-[#E3FAEA] text-[#00A66F] border-[#00A66F]';
                case 'SUSPENDED':
                    return 'bg-[#FFEBD8] text-[#FF9C26] border-[#FF9C26]';
                default:
                    return 'bg-gray-100 text-gray-600 border-gray-300';
            }
        };

        return (
            <span
                className={`inline-flex items-center rounded-full border px-2 py-1 text-xs font-medium ${getStatusStyle(status)}`}
            >
                {status}
            </span>
        );
    };

    const renderActionButtons = (row: TransformedAdmin) => {
        const handleEditClick = () => {
            onViewAdmin?.(row.originalAdmin);
        };

        const handleDeleteButtonClick = () => {
            handleDeleteClick(row.originalAdmin);
        };

        const isDeleting = deleteLoading === row.originalAdmin.admin_id;

        return (
            <div className="flex items-center justify-center gap-[6px]">
                <button
                    onClick={handleEditClick}
                    className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
                    title="View Admin Details"
                >
                    <Edit size={16} className="stroke-white" />
                </button>

                <button
                    onClick={handleDeleteButtonClick}
                    disabled={isDeleting}
                    className="flex items-center justify-center rounded-[7px] bg-[#EC6D62] p-[6px_10px] transition-colors hover:bg-[#dc2626] disabled:opacity-50"
                    title="Delete Admin"
                >
                    <Trash2 size={16} className="stroke-white" />
                </button>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading admins...</p>
            </div>
        );
    }

    if (admins.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No admins found.</p>
            </div>
        );
    }

    return (
        <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
            <DataTable
                value={transformedAdmins}
                dataKey="id"
                tableStyle={{ minWidth: '60rem' }}
                rowClassName={(data) => `h-14 border-b admin-row-${data.id}`}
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
                {checkedItems.username && (
                    <Column
                        field="username"
                        header="Username"
                        sortable
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                    />
                )}
                {checkedItems.nickname && (
                    <Column
                        field="nickname"
                        header="Nickname"
                        sortable
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                    />
                )}
                {checkedItems.contact && (
                    <Column
                        header="Contact Info"
                        headerClassName=" py-[15px]"
                        bodyClassName=" py-[15px]"
                        body={renderContact}
                    />
                )}
                {checkedItems.role && (
                    <Column
                        field="role"
                        header="Account Role"
                        sortable
                        headerClassName=" py-[15px]"
                        bodyClassName=" py-[15px]"
                        body={(row: TransformedAdmin) => (
                            <span>{row.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}</span>
                        )}
                    />
                )}
                {checkedItems.permissionTemplate && (
                    <Column
                        field="permissionTemplate"
                        header="Permission Template"
                        headerClassName=" py-[15px]"
                        bodyClassName=" py-[15px]"
                    />
                )}
                {checkedItems.lastLoginIp && (
                    <Column
                        field="lastLoginIp"
                        header="Last Login IP"
                        headerClassName=" py-[15px]"
                        bodyClassName=" py-[15px]"
                    />
                )}
                {checkedItems.lastLoginTime && (
                    <Column
                        header="Last Login Time"
                        headerClassName=" py-[15px]"
                        bodyClassName=" py-[15px]"
                        body={(row: TransformedAdmin) => formatDateTime(row.lastLoginTime)}
                    />
                )}
                {checkedItems.createdAt && (
                    <Column
                        header="Created"
                        headerClassName=" py-[15px]"
                        bodyClassName=" py-[15px]"
                        body={(row: TransformedAdmin) => formatDateTime(row.createdAt)}
                    />
                )}
                {checkedItems.status && (
                    <Column
                        header="Status"
                        headerClassName=" py-[15px]"
                        bodyClassName=" py-[15px]"
                        body={(row: TransformedAdmin) => renderStatus(row.status)}
                        sortable
                    />
                )}
                {checkedItems.balance && (
                    <Column
                        header="Balance & Currency"
                        headerClassName=" py-[15px]"
                        bodyClassName=" py-[15px]"
                        body={renderBalance}
                    />
                )}
                {checkedItems.actions && (
                    <Column
                        header="Actions"
                        headerClassName=" py-[15px]"
                        bodyClassName=" py-[15px]"
                        body={renderActionButtons}
                    />
                )}

                {checkedItems.eye && (
                    <Column
                        header={<TableEyeOptions />}
                        headerClassName="text-center  py-[15px]"
                        bodyClassName=" py-[15px]"
                    />
                )}
            </DataTable>

            <ConfirmDialog
                open={showDeleteDialog}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
                message={`Are you sure you want to delete admin "${adminToDelete?.username}"? This action cannot be undone and the admin will lose access immediately.`}
            />
        </div>
    );
};

export default AdminManagementTable;
