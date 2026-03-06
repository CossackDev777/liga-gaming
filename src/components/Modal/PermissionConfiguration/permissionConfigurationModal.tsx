'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Formik, Form, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { TextareaFormGroup } from '@/components/Forms/FormFields/TextareaFormGroup';
import { CheckboxFormGroup } from '@/components/Forms/FormFields/CheckboxFormGroup';
import { FormikDirtyTracker } from '@/components/Forms/FormikDirtyTracker';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setMode,
} from '@/lib/store/slices/modalSlices/User/permissionModalSlice';
import {
    addTemplateOptimistic,
    updateTemplateOptimistic,
} from '@/lib/store/slices/tableSlices/User/permissionConfigurationTableSlice';
import { RootState } from '@/lib/store';
import {
    createPermissionTemplate,
    updatePermissionTemplate,
    fetchAvailablePermissions,
} from '@/data/api/User/permissionManagementTable';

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

interface FormValues {
    template_name: string;
    description: string;
    remarks: string;
    [key: string]: boolean | string;
}

const validationSchema = Yup.object({
    template_name: Yup.string()
        .min(3, 'Template name must be at least 3 characters')
        .max(100, 'Template name must be at most 100 characters')
        .required('Template name is required'),
    description: Yup.string()
        .min(10, 'Description must be at least 10 characters')
        .max(500, 'Description must be at most 500 characters')
        .required('Description is required'),
    remarks: Yup.string().max(250, 'Remarks must be at most 250 characters'),
});

export default function PermissionTemplateModal() {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    const [availablePermissions, setAvailablePermissions] = useState<Permission[]>([]);
    const [permissionsLoading, setPermissionsLoading] = useState(true);

    const { isOpen, isDirty, mode, templateData, templateId } = useSelector(
        (state: RootState) => state.permissionConfigurationModal,
    );

    const currentAdminId = `admin-1`;

    useEffect(() => {
        const loadPermissions = async () => {
            try {
                setPermissionsLoading(true);
                const response = await fetchAvailablePermissions();
                setAvailablePermissions(
                    (response.categories || []).flatMap(
                        (cat: PermissionCategory) => cat.permissions || [],
                    ),
                );
            } catch (err) {
                console.error('Error loading available permissions:', err);
                toast.error('Failed to load available permissions');
            } finally {
                setPermissionsLoading(false);
            }
        };

        if (isOpen) {
            loadPermissions();
        }
    }, [isOpen]);

    const initialValues = React.useMemo((): FormValues => {
        const baseValues = {
            template_name: templateData?.template_name || '',
            description: templateData?.description || '',
            remarks: templateData?.remarks || '',
        };

        const permissionFields = availablePermissions.reduce(
            (acc, permission) => {
                acc[`permission_${permission.key}`] =
                    templateData?.permissions?.includes(permission.key) || false;
                return acc;
            },
            {} as Record<string, boolean>,
        );

        return { ...baseValues, ...permissionFields } as FormValues;
    }, [templateData, availablePermissions]);

    const handleSubmit = async (
        values: FormValues,
        { setFieldError, resetForm, setStatus }: FormikHelpers<FormValues>,
    ) => {
        const selectedPermissions = availablePermissions
            .filter((permission) => values[`permission_${permission.key}`])
            .map((permission) => permission.key);

        if (selectedPermissions.length === 0) {
            toast.error('Please select at least one permission');
            return;
        }

        setLoading(true);
        setStatus(null);

        try {
            if (mode === 'edit' && templateId) {
                await updatePermissionTemplate({
                    templateId,
                    template_name: values.template_name,
                    description: values.description,
                    permissions: selectedPermissions,
                    remarks: values.remarks,
                });

                const updatedTemplate = {
                    template_id: templateId,
                    template_name: values.template_name,
                    description: values.description,
                    permissions: selectedPermissions,
                    created_at: templateData?.created_at || Math.floor(Date.now() / 1000),
                    updated_at: Math.floor(Date.now() / 1000),
                    created_by: templateData?.created_by || currentAdminId,
                    updated_by: currentAdminId,
                    remarks: values.remarks,
                    admin_count: templateData?.admin_count || 0,
                };

                dispatch(updateTemplateOptimistic(updatedTemplate));
                toast.success('Permission template updated successfully!');
            } else {
                const response = await createPermissionTemplate({
                    template_name: values.template_name,
                    description: values.description,
                    permissions: selectedPermissions,
                    remarks: values.remarks,
                });

                const newTemplate = {
                    template_id: response.template_id || `template-${Date.now()}`,
                    template_name: values.template_name,
                    description: values.description,
                    permissions: selectedPermissions,
                    created_at: Math.floor(Date.now() / 1000),
                    updated_at: Math.floor(Date.now() / 1000),
                    created_by: currentAdminId,
                    remarks: values.remarks,
                    admin_count: 0,
                };

                dispatch(addTemplateOptimistic(newTemplate));
                toast.success('Permission template created successfully!');
            }

            resetForm();
            dispatch(setIsDirty(false));
            dispatch(closeModal());
        } catch (err) {
            let errorMessage = 'Failed to save permission template';

            if (err instanceof Error && err.message) {
                if (err.message.includes('already exists') || err.message.includes('duplicate')) {
                    errorMessage = 'Template name already exists';
                    setFieldError('template_name', 'This template name is already taken');
                } else {
                    errorMessage = err.message;
                }
            }

            toast.error(errorMessage);
            setStatus(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('permissionConfigurationModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(setMode('add'));
            dispatch(closeModal());
        }
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleClose}
            addClass="max-w-[800px] max-h-[90vh] overflow-y-auto"
        >
            <div className="flex flex-col gap-5">
                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ isSubmitting, status }) => {
                        const isButtonDisabled = loading || isSubmitting;

                        return (
                            <Form>
                                <FormikDirtyTracker
                                    onDirtyChange={(dirty) => dispatch(setIsDirty(dirty))}
                                />

                                <div className="mb-6 flex items-center justify-between">
                                    <h2 className="text-[16px] leading-[30px] font-medium text-[#212121]">
                                        {mode === 'edit'
                                            ? 'Edit Permission Template'
                                            : 'Create Permission Template'}
                                    </h2>
                                    <button type="button" onClick={handleClose}>
                                        <X className="h-5 w-5 text-gray-500 hover:text-black" />
                                    </button>
                                </div>

                                <div className="space-y-6 overflow-visible">
                                    <InputTextFormGroup
                                        name="template_name"
                                        label="Template Name"
                                        placeholder="Enter permission template name"
                                        required
                                    />

                                    <TextareaFormGroup
                                        name="description"
                                        label="Description"
                                        placeholder="Enter description"
                                        required
                                    />

                                    {/* Permissions Section */}
                                    <div className="space-y-4">
                                        {permissionsLoading ? (
                                            <div className="p-4 text-center text-gray-500">
                                                Loading permissions...
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                                                {availablePermissions.map((permission) => (
                                                    <CheckboxFormGroup
                                                        key={permission.key}
                                                        name={`permission_${permission.key}`}
                                                        label={permission.key}
                                                    />
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <InputTextFormGroup
                                        name="remarks"
                                        label="Remark"
                                        placeholder="Remark"
                                    />
                                </div>

                                {status && <p className="mt-4 text-sm text-red-600">{status}</p>}

                                <div className="mt-6 flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={handleClose}
                                        className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm hover:bg-gray-100"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isButtonDisabled}
                                        className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-[#2463EB]"
                                    >
                                        {loading || isSubmitting
                                            ? 'Saving...'
                                            : mode === 'edit'
                                              ? 'Update'
                                              : 'Create'}
                                    </button>
                                </div>
                            </Form>
                        );
                    }}
                </Formik>
            </div>
        </ModalWrapper>
    );
}
