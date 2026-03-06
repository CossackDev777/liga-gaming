'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { ArrowLeft, Edit, Trash2 } from 'lucide-react';
import { CheckboxFormGroup } from '@/components/Forms/FormFields/CheckboxFormGroup';
import { TextareaFormGroup } from '@/components/Forms/FormFields/TextareaFormGroup';
import { FormikDirtyTracker } from '@/components/Forms/FormikDirtyTracker';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import {
    updatePermissionTemplate,
    deletePermissionTemplate,
    fetchAvailablePermissions,
    PermissionTemplate,
} from '@/data/api/User/permissionManagementTable';
import { USER_API_BASE_URL } from '@/lib/config';

interface Permission {
    key: string;
    action: string;
    description: string;
    risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
    dependencies: string[];
    category: string;
}

interface PermissionCategory {
    category: string;
    description: string;
    permissions: Permission[];
}

interface PermissionTemplateDetailsPageProps {
    template: PermissionTemplate;
    onBack: () => void;
    onTemplateUpdate?: (templateId: string, updates: Partial<PermissionTemplate>) => void;
    onTemplateDeleted?: (templateId: string) => void;
}

interface FormValues {
    description: string;
    remarks: string;
    [key: string]: string | boolean;
}

const validationSchema = Yup.object({
    description: Yup.string()
        .min(10, 'Description must be at least 10 characters')
        .max(500, 'Description must be at most 500 characters')
        .required('Description is required'),
    remarks: Yup.string().max(250, 'Remarks must be at most 250 characters'),
});

export default function PermissionTemplateDetailsPage({
    template: initialTemplate,
    onBack,
    onTemplateUpdate,
    onTemplateDeleted,
}: PermissionTemplateDetailsPageProps) {
    const [template, setTemplate] = useState<PermissionTemplate>(initialTemplate);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [permissionCategories, setPermissionCategories] = useState<PermissionCategory[]>([]);
    const [availablePermissions, setAvailablePermissions] = useState<Permission[]>([]);
    const [activeCategory, setActiveCategory] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadPermissions = async () => {
            try {
                setLoading(true);
                const response = await fetchAvailablePermissions();
                setPermissionCategories(response.categories || []);
                setAvailablePermissions(
                    (response.categories || []).flatMap(
                        (cat: PermissionCategory) => cat.permissions || [],
                    ),
                );

                if (response.categories && response.categories.length > 0) {
                    setActiveCategory(response.categories[0].category);
                }
            } catch (err) {
                console.error('Error loading available permissions:', err);
                toast.error('Failed to load available permissions');
            } finally {
                setLoading(false);
            }
        };

        loadPermissions();
    }, [template.template_id, template.template_name]);

    const formatDateTime = (timestamp: number) => {
        if (!timestamp) return 'N/A';
        const date = timestamp > 10000000000 ? new Date(timestamp) : new Date(timestamp * 1000);
        return (
            date.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: '2-digit',
                year: '2-digit',
            }) +
            ', ' +
            date.toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
            })
        );
    };

    const initialValues = React.useMemo(() => {
        const baseValues = {
            description: template.description || '',
            remarks: template.remarks || '',
        };

        const permissionFields = availablePermissions.reduce(
            (acc, permission) => {
                acc[`permission_${permission.key}`] =
                    template.permissions?.includes(permission.key) || false;
                return acc;
            },
            {} as Record<string, boolean>,
        );

        return { ...baseValues, ...permissionFields };
    }, [template, availablePermissions]);

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        setIsEditing(false);
    };

    const handleSubmit = async (values: FormValues) => {
        setIsSaving(true);

        try {
            const selectedPermissions = availablePermissions
                .filter((permission) => values[`permission_${permission.key}`])
                .map((permission) => permission.key);

            const updateData = {
                description: values.description,
                permissions: selectedPermissions,
                remarks: values.remarks,
            };

            await updatePermissionTemplate({
                templateId: template.template_id,
                ...updateData,
            });

            const updatedTemplate = {
                ...template,
                ...updateData,
                updated_at: Math.floor(Date.now() / 1000),
            };
            setTemplate(updatedTemplate);

            setIsEditing(false);
            toast.success(`Permission template "${template.template_name}" updated successfully!`);

            if (onTemplateUpdate) {
                onTemplateUpdate(template.template_id, updatedTemplate);
            }
        } catch (error) {
            console.error('Error saving template:', error);
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Failed to save changes. Please try again.',
            );
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteTemplate = async () => {
        setShowDeleteDialog(false);

        try {
            const force = (template.admin_count || 0) > 0;

            try {
                const fetchResponse = await fetch(
                    `${USER_API_BASE_URL}/permissions/templates/${template.template_id}`,
                );
                console.log('Template fetch response:', fetchResponse.status);
                if (fetchResponse.ok) {
                    const templateData = await fetchResponse.json();
                    console.log('Template exists:', templateData);
                } else {
                    console.log('Template does not exist in API');
                }
            } catch (fetchError) {
                console.log('Error fetching template:', fetchError);
            }

            await deletePermissionTemplate(template.template_id, force);

            toast.success(`Permission template "${template.template_name}" deleted successfully`);

            if (onTemplateDeleted) {
                onTemplateDeleted(template.template_id);
            }
            onBack();
        } catch (error) {
            console.error('Error deleting template:', error);
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Failed to delete template. Please try again.',
            );
        }
    };

    const handleDeleteClick = () => {
        setShowDeleteDialog(true);
    };

    const handleCancelDelete = () => {
        setShowDeleteDialog(false);
    };

    const handleTabChange = (category: string) => {
        setActiveCategory(category);
    };

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Loading permission details...</span>
            </div>
        );
    }

    const activeCategoryPermissions =
        permissionCategories.find((cat) => cat.category === activeCategory)?.permissions || [];

    return (
        <div className="flex h-screen flex-col bg-gray-50 px-8 py-2">
            <div className="mt-4 mb-6 flex items-center">
                <button
                    type="button"
                    onClick={onBack}
                    className="flex items-center text-gray-600 transition-colors hover:text-gray-800"
                >
                    <ArrowLeft className="mr-2 h-5 w-5" />
                    Back to Permission Templates
                </button>
            </div>

            <div className="flex flex-1 flex-col items-start rounded-2xl border border-gray-100 bg-white p-[24px]">
                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ submitForm }) => (
                        <Form className="flex h-full w-full flex-col gap-[30px]">
                            <FormikDirtyTracker onDirtyChange={() => {}} />

                            <div className="w-full">
                                <h1 className="text-2xl font-semibold text-[#222222]">
                                    {template.template_name}
                                </h1>
                            </div>

                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span>Created by: {template.created_by}</span>
                                <span>|</span>
                                <span>Created at: {formatDateTime(template.created_at)}</span>
                                <span>|</span>
                                <span>Last Update: {formatDateTime(template.updated_at)}</span>
                            </div>

                            <hr className="w-full border-gray-200" />

                            <div className="w-full space-y-[30px]">
                                <div>
                                    <h3 className="mb-3 text-lg font-medium text-gray-900">
                                        Description
                                    </h3>
                                    <TextareaFormGroup
                                        name="description"
                                        label=""
                                        placeholder="No description provided"
                                        rows={3}
                                        disabled={!isEditing}
                                    />
                                </div>

                                <div>
                                    <h3 className="mb-3 text-lg font-medium text-gray-900">
                                        Remarks
                                    </h3>
                                    <TextareaFormGroup
                                        name="remarks"
                                        label=""
                                        placeholder="No remarks provided"
                                        rows={2}
                                        disabled={!isEditing}
                                    />
                                </div>
                            </div>

                            <div className="flex w-full flex-1 flex-col">
                                <h3 className="mb-4 text-lg font-medium text-gray-900">
                                    Permissions
                                </h3>

                                {permissionCategories.length > 0 && (
                                    <div className="mb-6 inline-flex gap-1 rounded-lg bg-gray-100 p-1">
                                        {permissionCategories.map((category) => (
                                            <button
                                                key={category.category}
                                                type="button"
                                                onClick={() => handleTabChange(category.category)}
                                                className={`flex items-center justify-center rounded-md text-center text-sm font-medium capitalize transition-all ${
                                                    activeCategory === category.category
                                                        ? 'bg-[#2463eb] text-white shadow-sm'
                                                        : 'text-gray-600 hover:bg-white hover:text-gray-800'
                                                }`}
                                                style={{
                                                    width: '153px',
                                                    height: '28px',
                                                    padding: '3px 10px',
                                                }}
                                            >
                                                <span className="truncate">
                                                    {category.category}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                <div className="flex-1">
                                    {isEditing ? (
                                        <div className="grid grid-cols-3 gap-x-6 gap-y-1">
                                            {activeCategoryPermissions.map((permission) => (
                                                <CheckboxFormGroup
                                                    key={permission.key}
                                                    name={`permission_${permission.key}`}
                                                    label={permission.key}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-3 gap-x-6 gap-y-3">
                                            {activeCategoryPermissions.map((permission) => {
                                                const isSelected =
                                                    template.permissions?.includes(
                                                        permission.key,
                                                    ) || false;
                                                return (
                                                    <div
                                                        key={permission.key}
                                                        className="flex items-center space-x-3"
                                                    >
                                                        <div
                                                            className={`flex h-4 w-4 items-center justify-center rounded border-2 ${
                                                                isSelected
                                                                    ? 'border-[#2463eb] bg-[#2463eb]'
                                                                    : 'border-gray-300 bg-gray-50'
                                                            }`}
                                                        >
                                                            {isSelected && (
                                                                <svg
                                                                    className="h-2.5 w-2.5 text-white"
                                                                    fill="currentColor"
                                                                    viewBox="0 0 20 20"
                                                                >
                                                                    <path
                                                                        fillRule="evenodd"
                                                                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                                        clipRule="evenodd"
                                                                    />
                                                                </svg>
                                                            )}
                                                        </div>
                                                        <span
                                                            className={`text-sm ${
                                                                isSelected
                                                                    ? 'font-medium text-gray-900'
                                                                    : 'text-gray-500'
                                                            }`}
                                                        >
                                                            {permission.key}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {activeCategoryPermissions.length === 0 && (
                                        <div className="py-8 text-center text-gray-500">
                                            No permissions available in this category
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="mt-6 flex w-full justify-end space-x-3">
                                {!isEditing ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={handleDeleteClick}
                                            className="flex items-center rounded-md bg-[#FFE4E2] px-4 py-2 text-[#CE5347] transition-colors hover:bg-[#dc2626] hover:text-white"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Delete Template
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleEdit}
                                            className="flex items-center rounded-md bg-[#2463eb] px-4 py-2 text-white transition-colors hover:bg-[#1d4ed8]"
                                        >
                                            <Edit className="mr-2 h-4 w-4" />
                                            Edit
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            onClick={handleCancelEdit}
                                            className="rounded-md border border-gray-300 px-4 py-2 text-gray-600 transition-colors hover:bg-gray-50"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={submitForm}
                                            disabled={isSaving}
                                            className="rounded-md bg-[#2463eb] px-4 py-2 text-white transition-colors hover:bg-[#1d4ed8] disabled:opacity-50"
                                        >
                                            {isSaving ? 'Saving...' : 'Save Changes'}
                                        </button>
                                    </>
                                )}
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>

            <ConfirmDialog
                open={showDeleteDialog}
                onConfirm={handleDeleteTemplate}
                onCancel={handleCancelDelete}
                message={`Are you sure you want to delete permission template "${
                    template.template_name
                }"? ${
                    (template.admin_count || 0) > 0
                        ? `This template is used by ${template.admin_count} admin(s). They will lose all permissions until assigned a new template.`
                        : 'This action cannot be undone.'
                }`}
            />
        </div>
    );
}
