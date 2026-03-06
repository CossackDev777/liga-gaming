'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Eye, Edit, Trash2 } from 'lucide-react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import ViewColumnOption from '@/components/ViewOption/viewColumnOption';
import { Paginator } from 'primereact/paginator';
import { toast } from 'react-toastify';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import { deleteRoleTemplate } from '@/data/api/User/roleTemplateTable';
import { RoleAndPermissionTemplate } from '@/types/roleAndPermissionTypes';
const columns = [
    { key: 'templateName', label: 'Template Name' },
    { key: 'description', label: 'Description' },
    { key: 'createdBy', label: 'Created By' },
    { key: 'lastUpdatedBy', label: 'Last Updated By' },
    { key: 'lastUpdatedAt', label: 'Last Updated At' },
    { key: 'createdAt', label: 'Created At' },
    { key: 'status', label: 'Status' },
    { key: 'actions', label: 'Actions' },
    { key: 'eye', label: '' },
];

interface RoleTemplatesTableProps {
    templates: RoleAndPermissionTemplate[];
    loading?: boolean;
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (newPage: number, rowsPerPage: number) => void;
    onEditTemplate?: (template: RoleAndPermissionTemplate) => void;
    onViewTemplate?: (template: RoleAndPermissionTemplate) => void;
    onDeleteTemplate?: (templateId: string) => void;
    onTemplateDeleted?: () => void;
}

function transformTemplateData(template: RoleAndPermissionTemplate, index: number) {
    if (!template || !template.template_id) {
        console.warn('Invalid template data:', template);
        return null;
    }

    return {
        id: template.template_id,
        no: index + 1,
        templateName: template.template_name || '',
        description: template.description || '',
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
        originalTemplate: template,
    };
}

type TransformedTemplate = NonNullable<ReturnType<typeof transformTemplateData>>;

export default function RoleTemplatesTable({
    templates = [],
    loading = false,
    currentPage,
    totalCount,
    rowsPerPage,
    onPageChange,
    onEditTemplate,
    onTemplateDeleted,
}: RoleTemplatesTableProps) {
    const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
        Object.fromEntries(columns.map((col) => [col.key, true])),
    );
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [templateToDelete, setTemplateToDelete] = useState<RoleAndPermissionTemplate | null>(
        null,
    );

    const first = (currentPage - 1) * rowsPerPage;

    const transformedTemplates: TransformedTemplate[] = templates
        .filter((template): template is RoleAndPermissionTemplate =>
            Boolean(template && template.template_id),
        )
        .map((template, index) =>
            transformTemplateData(template, (currentPage - 1) * rowsPerPage + index),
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
            await deleteRoleTemplate(templateToDelete.template_id ?? '');
            toast.success(
                `Role template "${templateToDelete.template_name}" deleted successfully!`,
            );
            if (onTemplateDeleted) {
                onTemplateDeleted();
            }
        } catch (err: unknown) {
            const errorMessage =
                err instanceof Error ? err.message : 'Failed to delete role template';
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

    const renderActionButtons = (row: TransformedTemplate) => {
        const handleEditClick = () => {
            onEditTemplate?.(row.originalTemplate);
        };

        return (
            <div className="flex gap-[6px]">
                <div className="flex items-center justify-center gap-[6px]">
                    <button
                        onClick={handleEditClick}
                        className="flex cursor-pointer items-center justify-center rounded-[7px] bg-[#2463EB] p-[6px_10px] transition-colors hover:bg-[#1d4ed8]"
                        title="Edit Template - Go to Role Template Details"
                    >
                        <Edit size={16} className="stroke-white" />
                    </button>
                </div>
                <div className="flex items-center justify-center gap-[6px]">
                    <button
                        onClick={() => {
                            setShowDeleteDialog(true);
                            setTemplateToDelete(row.originalTemplate);
                        }}
                        className="flex cursor-pointer items-center justify-center rounded-[7px] bg-[#EC6D62] p-[6px_10px] transition-colors hover:bg-[#d65b53]"
                        title="Delete Template"
                    >
                        <Trash2 size={16} className="stroke-white" />
                    </button>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">Loading role templates...</p>
            </div>
        );
    }

    if (templates.length === 0) {
        return (
            <div className="p-8 text-center text-gray-500">
                <p>No role templates found.</p>
            </div>
        );
    }

    const mvpStatus = 'Active';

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
                <Column
                    field="no"
                    header="No"
                    hidden={!checkedItems.templateName}
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={(row: TransformedTemplate) => (
                        <span className="text-sm font-medium text-gray-900">{row.no}</span>
                    )}
                />
                <Column
                    field="templateName"
                    header="Template Name"
                    hidden={!checkedItems.templateName}
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    sortable
                    body={(row: TransformedTemplate) => (
                        <span className="text-sm font-medium text-gray-900">
                            {row.templateName}
                        </span>
                    )}
                />
                <Column
                    field="description"
                    header="Description"
                    hidden={!checkedItems.description}
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={(row: TransformedTemplate) => (
                        <span className="text-sm text-gray-600">{row.description || '-'}</span>
                    )}
                />
                <Column
                    field="createdAt"
                    header="Created At"
                    hidden={!checkedItems.createdAt}
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={(row: TransformedTemplate) => (
                        <span className="text-sm text-gray-600">
                            {formatDateOnly(row.createdAt) || '-'}
                        </span>
                    )}
                />
                <Column
                    field="createdBy"
                    header="Created By"
                    hidden={!checkedItems.createdBy}
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={(row: TransformedTemplate) => (
                        <span className="text-sm text-gray-600">{row.createdBy || '-'}</span>
                    )}
                />
                <Column
                    field="lastUpdatedBy"
                    header="Last Updated By"
                    hidden={!checkedItems.lastUpdatedBy}
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={(row: TransformedTemplate) => (
                        <span className="text-sm text-gray-600">{row.updatedBy || '-'}</span>
                    )}
                />
                <Column
                    field="lastUpdatedAt"
                    header="Last Updated At"
                    hidden={!checkedItems.lastUpdatedAt}
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={(row: TransformedTemplate) => (
                        <span className="text-sm text-gray-600">
                            {formatDateOnly(row.updatedAt) || '-'}
                        </span>
                    )}
                />
                <Column
                    field="status"
                    header="Status"
                    hidden={!checkedItems.status}
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={() => (
                        <span
                            className={`rounded-full px-3 py-1 text-xs ${
                                mvpStatus === 'Active'
                                    ? 'bg-[#E3FAEA] text-[#00A66F]'
                                    : mvpStatus === 'Inactive'
                                      ? 'bg-[#F3F4F6] text-[#6B7280]'
                                      : 'bg-[#FFEBD8] text-[#FF9C26]'
                            }`}
                        >
                            {mvpStatus}
                        </span>
                    )}
                />
                <Column
                    field="actions"
                    header="Actions"
                    hidden={!checkedItems.actions}
                    headerClassName="py-[15px]"
                    bodyClassName="py-[15px]"
                    body={renderActionButtons}
                />
                <Column
                    header={<TableEyeOptions />}
                    hidden={!checkedItems.eye}
                    headerClassName="text-center py-[15px]"
                    bodyClassName="py-[15px]"
                />
            </DataTable>

            <ConfirmDialog
                open={showDeleteDialog}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
                message={`Are you sure you want to delete role template`}
            />
        </div>
    );
}
