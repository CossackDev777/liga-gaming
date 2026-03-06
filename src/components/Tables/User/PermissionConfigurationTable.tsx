'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Eye, Edit } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import { Paginator } from 'primereact/paginator';
import { toast } from 'react-toastify';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import {
    deletePermissionTemplate,
    PermissionTemplate,
} from '@/data/api/User/permissionManagementTable';

interface Permission {
    key: string;
    action: string;
    description: string;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
    dependencies: string[];
}

const columns = [
    { key: 'no', label: 'No.' },
    { key: 'templateName', label: 'Template Name' },
    { key: 'description', label: 'Description' },
    { key: 'actionAllowed', label: 'Action Allowed' },
    { key: 'remark', label: 'Remark' },
    { key: 'log', label: 'Log' },
    { key: 'actions', label: 'Actions' },
    { key: 'eye', label: '' },
];

interface PermissionTemplatesTableProps {
    templates: PermissionTemplate[];
    availablePermissions: Permission[];
    loading?: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onEditTemplate?: (template: PermissionTemplate) => void;
    onViewTemplate?: (template: PermissionTemplate) => void;
    onDeleteTemplate?: (templateId: string) => void;
    onTemplateDeleted?: () => void;
}

function transformTemplateData(
    template: PermissionTemplate,
    index: number,
    availablePermissions: Permission[],
) {
    if (!template || !template.template_id) {
        console.warn('Invalid template data:', template);
        return null;
    }

    const templatePermissions = template.permissions || [];
    const permissionDetails = templatePermissions
        .map((permKey) => availablePermissions.find((p) => p.key === permKey))
        .filter(Boolean) as Permission[];

    return {
        id: template.template_id,
        no: index + 1,
        templateName: template.template_name || '',
        description: template.description || '',
        permissions: templatePermissions,
        permissionDetails,
        remark: template.remarks || '',
        createdAt: template.created_at
            ? template.created_at > 10000000000
                ? template.created_at
                : template.created_at * 1000
            : Date.now(),
        createdBy: template.created_by || '',
        updatedAt: template.updated_at
            ? template.updated_at > 10000000000
                ? template.updated_at
                : template.updated_at * 1000
            : Date.now(),
        updatedBy: template.updated_by || '',
        adminCount: template.admin_count || 0,
        originalTemplate: template,
    };
}

type TransformedTemplate = NonNullable<ReturnType<typeof transformTemplateData>>;

export default function PermissionTemplatesTable({
    templates = [],
    availablePermissions = [],
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onEditTemplate,
    onTemplateDeleted,
}: PermissionTemplatesTableProps) {
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
        Object.fromEntries(columns.map((col) => [col.key, true])),
    );
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [templateToDelete, setTemplateToDelete] = useState<PermissionTemplate | null>(null);

    const first = (currentPage - 1) * rowsPerPage;

    const transformedTemplates: TransformedTemplate[] = templates
        .filter((template): template is PermissionTemplate =>
            Boolean(template && template.template_id),
        )
        .map((template, index) =>
            transformTemplateData(
                template,
                (currentPage - 1) * rowsPerPage + index,
                availablePermissions,
            ),
        )
        .filter((template): template is TransformedTemplate => template !== null);

    const toggleOption = (key: string) => {
        setCheckedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handleConfirmDelete = async () => {
        if (!templateToDelete) return;

        setShowDeleteDialog(false);

        try {
            const force = (templateToDelete.admin_count || 0) > 0;
            await deletePermissionTemplate(templateToDelete.template_id, force);
            toast.success(
                `Permission template "${templateToDelete.template_name}" deleted successfully!`,
            );
            if (onTemplateDeleted) {
                onTemplateDeleted();
            }
        } catch (err: unknown) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to delete permission template';
            toast.error(errorMessage);
        } finally {
            setTemplateToDelete(null);
        }
    };

    const handleCancelDelete = () => {
        setShowDeleteDialog(false);
        setTemplateToDelete(null);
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

    const formatDateOnly = (input: number) => {
        if (!input) return '-';
        const date = new Date(input);
        return new Intl.DateTimeFormat('en-CA', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).format(date);
    };

    const renderActionAllowed = (row: TransformedTemplate) => {
        const { permissionDetails } = row;
        const displayCount = 3;

        return (
            <div className="text-sm">
                {permissionDetails.slice(0, displayCount).map((permission: Permission) => (
                    <div key={permission.key} className="mb-1 flex items-center">
                        <span className="mr-2 h-2 w-2 rounded-full bg-gray-400"></span>
                        <span className="text-xs text-gray-700">{permission.key}</span>
                    </div>
                ))}
                {permissionDetails.length > displayCount && (
                    <div className="ml-4 text-xs text-gray-400">
                        +{permissionDetails.length - displayCount} more
                    </div>
                )}
                {permissionDetails.length === 0 && (
                    <span className="text-xs text-gray-400 italic">No permissions</span>
                )}
            </div>
        );
    };

    const renderLog = (row: TransformedTemplate) => {
        return (
            <div className="text-xs text-gray-600">
                <div className="mb-1">
                    <div>
                        Created At {formatDateOnly(row.createdAt)}{' '}
                        {new Date(row.createdAt).toLocaleTimeString('en-GB', {
                            hour: '2-digit',
                            minute: '2-digit',
                        })}
                    </div>
                    <div>Created By @{row.createdBy}</div>
                </div>
                {row.updatedBy && (
                    <div>
                        <div>
                            Updated At {formatDateOnly(row.updatedAt)}{' '}
                            {new Date(row.updatedAt).toLocaleTimeString('en-GB', {
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </div>
                        <div>Updated By @{row.updatedBy}</div>
                    </div>
                )}
            </div>
        );
    };

    const renderActionButtons = (row: TransformedTemplate) => {
        const handleEditClick = () => {
            console.log('Navigate to Permission Details for:', row.templateName);
            onEditTemplate?.(row.originalTemplate);
        };

        return (
            <div className="flex items-center justify-center gap-[6px]">
                <button
                    onClick={handleEditClick}
                    className="flex items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
                    title="Edit Template - Go to Permission Details"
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
                <p className="mt-2 text-gray-600">Loading permission templates...</p>
            </div>
        );
    }

    if (templates.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No permission templates found.</p>
            </div>
        );
    }

    return (
        <div className="rounded-[15px] bg-white text-left whitespace-nowrap">
            <DataTable
                value={transformedTemplates}
                dataKey="id"
                tableStyle={{ minWidth: '80rem' }}
                rowClassName={(data) => `h-14 border-b template-row-${data.id}`}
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
                {checkedItems.no && (
                    <Column
                        field="no"
                        header="No."
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        style={{ width: '60px' }}
                        body={(row: TransformedTemplate, options) => (
                            <span className="text-sm font-medium">
                                {row.no ? row.no : options.rowIndex + 1}
                            </span>
                        )}
                    />
                )}

                {checkedItems.templateName && (
                    <Column
                        field="templateName"
                        header="Template Name"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        sortable
                        body={(row: TransformedTemplate) => (
                            <span className="text-sm font-medium text-gray-900">
                                {row.templateName}
                            </span>
                        )}
                    />
                )}

                {checkedItems.description && (
                    <Column
                        field="description"
                        header="Description"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: TransformedTemplate) => (
                            <span className="text-sm text-gray-600">{row.description || '-'}</span>
                        )}
                    />
                )}

                {checkedItems.actionAllowed && (
                    <Column
                        header="Action Allowed"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        style={{ width: '200px' }}
                        body={renderActionAllowed}
                    />
                )}

                {checkedItems.remark && (
                    <Column
                        field="remark"
                        header="Remark"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        body={(row: TransformedTemplate) => (
                            <span className="text-sm text-gray-600">{row.remark || '-'}</span>
                        )}
                    />
                )}

                {checkedItems.log && (
                    <Column
                        header="Log"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        style={{ width: '180px' }}
                        body={renderLog}
                    />
                )}

                {checkedItems.actions && (
                    <Column
                        header="Actions"
                        headerClassName="py-[15px]"
                        bodyClassName="py-[15px]"
                        style={{ width: '100px' }}
                        body={renderActionButtons}
                    />
                )}

                {checkedItems.eye && (
                    <Column
                        header={<TableEyeOptions />}
                        headerClassName="text-center py-[15px]"
                        bodyClassName="py-[15px]"
                        style={{ width: '50px' }}
                    />
                )}
            </DataTable>

            <ConfirmDialog
                open={showDeleteDialog}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
                message={`Are you sure you want to delete permission template "${templateToDelete?.template_name}"? ${
                    (templateToDelete?.admin_count || 0) > 0
                        ? `This template is used by ${templateToDelete?.admin_count} admin(s). They will lose all permissions until assigned a new template.`
                        : 'This action cannot be undone.'
                }`}
            />
        </div>
    );
}
