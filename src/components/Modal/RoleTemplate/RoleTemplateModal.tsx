'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import * as Yup from 'yup';
import { toast } from 'react-toastify';

import ModalWrapper from '../ModalWrapper';
import { TextAreaFormGroup } from '@/components/HookForms/FormFields/TextAreaFormGroup';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';

import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setMode,
} from '@/lib/store/slices/modalSlices/User/roleTemplateModalSlice';
import {
    addTemplateOptimistic,
    updateTemplateOptimistic,
} from '@/lib/store/slices/tableSlices/User/roleTemplateTableSlice';
import { RootState } from '@/lib/store';
import {
    createRoleTemplate,
    updateRoleTemplate,
    fetchAvailablePermissions,
    fetchRoleTemplateById,
} from '@/data/api/User/roleTemplateTable';
import { Checkbox } from '@/components/ui/checkbox';
import { useForm, SubmitHandler, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { getStoredUser } from '@/utils/authStorage';

export interface Action {
    action: string;
    permission_key: string;
    action_id: string;
    is_default: boolean;
    sort_order: number;
}

export interface Feature {
    feature_id: string;
    feature_code: string;
    feature_name: string;
    feature_level: number;
    is_allow?: boolean;
    is_approvable: boolean;
    sort_order: number;
    actions: Action[];
}

export interface RoleCategory {
    category: string;
    description: string;
    features: Feature[];
}

export interface SelFeature {
    feature_id: string;
    feature_code: string;
    feature_name: string;
    is_allowed: boolean;
    permission_keys: string[];
}

export interface SelPermissionCategory {
    category: string;
    features: SelFeature[];
}

interface FormValues {
    template_name: string;
    description: string;
    permissions: string[];
    features: Record<string, boolean>;
}

interface RoleTemplateTableProps {
    availablePermissions: RoleCategory[];
    selectedPermissionCategory: SelPermissionCategory[];
    onFeatureChange: (featureId: string, isAllow: boolean) => void;
    onPermissionChagne: (feature_code: string, actionType: string, isSelected: boolean) => void;
    Category: string[];
}

export interface AvailableRolesResponse {
    categories: RoleCategory[];
    total_permissions: number;
    child_tenants: [
        {
            tenant_id: string;
            tenant_name: string;
        },
    ];
}

const actionMap: Record<string, string> = {
    view: 'view',
    add: 'create',
    edit: 'update',
    delete: 'delete',
    approve: 'approve',
};

export const PermissionTable: React.FC<RoleTemplateTableProps> = ({
    availablePermissions,
    selectedPermissionCategory,
    onFeatureChange,
    onPermissionChagne,
    Category,
}) => {
    return (
        <div className="block overflow-x-auto rounded-xl border border-gray-300 text-sm font-medium text-[#757575]">
            {/* header */}
            <div className="flex min-w-max gap-10 px-4">
                <span className="w-[200px] py-3">FEATURE</span>
                {selectedPermissionCategory.length === 0 && (
                    <span className="w-[60px] py-3 text-center">CHILD</span>
                )}
                <span className="w-[60px] py-3 text-center">ALLOW</span>
                <span className="w-[60px] py-3 text-center">VIEW</span>
                <span className="w-[60px] py-3 text-center">ADD</span>
                <span className="w-[60px] py-3 text-center">EDIT</span>
                <span className="w-[60px] py-3 text-center">DELETE</span>
                <span className="w-[60px] py-3 text-center">APPROVE</span>
            </div>

            <div className="min-w-max">
                {selectedPermissionCategory.length === 0 &&
                    availablePermissions.map((category) => (
                        <div key={category.category} className="mb-6">
                            <h3 className="bg-gray-100 px-4 py-2 font-semibold text-gray-700">
                                {category.category}
                            </h3>

                            {category.features.map((feature) => {
                                const hasAction = (act: string) =>
                                    feature.actions.some((a) => a.action === actionMap[act]);

                                const isChecked = (act: string) =>
                                    Category.includes(`${feature.feature_code}:${actionMap[act]}`);

                                return (
                                    <div
                                        key={feature.feature_id}
                                        className="flex items-center gap-10 border-b border-gray-200 px-4"
                                    >
                                        <span className="w-[200px] flex-shrink-0 py-3">
                                            {feature.feature_name}
                                        </span>

                                        <span className="w-[60px] flex-shrink-0 py-3 text-center">
                                            {feature.is_approvable ? 'Yes' : 'No'}
                                        </span>

                                        <span className="flex w-[60px] flex-shrink-0 justify-center py-3">
                                            <select
                                                name={`feature_allow_${feature.feature_id}`}
                                                className="rounded-md border border-gray-300 px-1 py-1 text-sm"
                                                onChange={(e) =>
                                                    onFeatureChange(
                                                        feature.feature_id,
                                                        e.target.value === 'yes',
                                                    )
                                                }
                                                defaultValue={feature.is_allow ? 'yes' : 'no'}
                                            >
                                                <option value="yes">Yes</option>
                                                <option value="no">No</option>
                                            </select>
                                        </span>

                                        {['view', 'add', 'edit', 'delete', 'approve'].map((act) => (
                                            <span
                                                key={act}
                                                className="flex w-[60px] justify-center py-3 text-white"
                                            >
                                                <Checkbox
                                                    className="h-4 w-4 rounded-sm border border-gray-400 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600"
                                                    checked={isChecked(act)}
                                                    disabled={!hasAction(act)}
                                                    onCheckedChange={(checked) =>
                                                        onPermissionChagne(
                                                            feature.feature_code,
                                                            act,
                                                            checked === true,
                                                        )
                                                    }
                                                />
                                            </span>
                                        ))}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                {selectedPermissionCategory.length !== 0 &&
                    selectedPermissionCategory.map((category) => (
                        <div key={category.category} className="mb-6">
                            <h3 className="bg-gray-100 px-4 py-2 font-semibold text-gray-700">
                                {category.category}
                            </h3>

                            {category.features.map((feature) => {
                                const hasAction = (act: string) =>
                                    feature.permission_keys.some((permission_key) =>
                                        permission_key.includes(actionMap[act]),
                                    );

                                const isChecked = (act: string) =>
                                    Category.includes(`${feature.feature_code}:${actionMap[act]}`);

                                return (
                                    <div
                                        key={feature.feature_id}
                                        className="flex items-center gap-10 border-b border-gray-200 px-4"
                                    >
                                        <span className="w-[200px] flex-shrink-0 py-3">
                                            {feature.feature_name}
                                        </span>

                                        <span className="flex w-[60px] flex-shrink-0 justify-center py-3">
                                            <select
                                                name={`feature_allow_${feature.feature_id}`}
                                                className="rounded-md border border-gray-300 px-1 py-1 text-sm"
                                                onChange={(e) =>
                                                    onFeatureChange(
                                                        feature.feature_id,
                                                        e.target.value === 'yes',
                                                    )
                                                }
                                                defaultValue={feature.is_allowed ? 'yes' : 'no'}
                                            >
                                                <option value="yes">Yes</option>
                                                <option value="no">No</option>
                                            </select>
                                        </span>

                                        {['view', 'add', 'edit', 'delete', 'approve'].map((act) => (
                                            <span
                                                key={act}
                                                className="flex w-[60px] justify-center py-3 text-white"
                                            >
                                                <Checkbox
                                                    className="h-4 w-4 rounded-sm border border-gray-400 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600"
                                                    checked={isChecked(act)}
                                                    disabled={!hasAction(act)}
                                                    onCheckedChange={(checked) =>
                                                        onPermissionChagne(
                                                            feature.feature_code,
                                                            act,
                                                            checked === true,
                                                        )
                                                    }
                                                />
                                            </span>
                                        ))}
                                    </div>
                                );
                            })}
                        </div>
                    ))}
            </div>
        </div>
    );
};

export default function RoleTemplateModal() {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    const [availablePermissions, setAvailablePermissions] = useState<RoleCategory[]>([]);
    const [permissionsLoading, setPermissionsLoading] = useState(true);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const { isOpen, isDirty, mode, templateData } = useSelector(
        (state: RootState) => state.roleTemplateModal,
    );

    const currentAdminId = getStoredUser()?.username || 'unknown_admin';
    const validationSchema: Yup.ObjectSchema<FormValues> = Yup.object({
        template_name: Yup.string()
            .required('Template Name is required')
            .min(3, 'Template Name must be at least 3 characters'),
        description: Yup.string()
            .min(10, 'Description must be at least 10 characters')
            .max(500, 'Description must be at most 500 characters')
            .required('Description is required'),
        permissions: Yup.array().required('At least one permission must be selected'),
        features: Yup.object(),
    });

    const [selectedPermissionCategory, setSelectedPermissionCategory] = useState<
        SelPermissionCategory[]
    >([]);

    useEffect(() => {
        const loadPermissions = async () => {
            try {
                setPermissionsLoading(true);
                const response = await fetchAvailablePermissions();
                setAvailablePermissions(response.categories);
                if (mode === 'edit') {
                    if (!templateData?.template_id)
                        throw new Error('No template data available for edit mode');
                    const selCategoryResponse = await fetchRoleTemplateById(
                        templateData?.template_id,
                    );
                    setSelectedPermissionCategory(selCategoryResponse.categories || []);
                }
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
    }, [isOpen, mode, templateData]);

    const initialValues: FormValues = React.useMemo(() => {
        const baseValues = {
            description: templateData?.description || '',
            permissions:
                mode === 'edit'
                    ? templateData?.permissions || []
                    : availablePermissions.flatMap((category) =>
                          category.features.flatMap((feature) =>
                              feature.actions
                                  .filter((action) => action.is_default)
                                  .map((action) => `${feature.feature_code}:${action.action}`),
                          ),
                      ),
            features:
                mode === 'edit'
                    ? templateData?.features || {}
                    : availablePermissions.reduce<Record<string, boolean>>((acc, category) => {
                          category.features.forEach((feature) => {
                              acc[feature.feature_id] = true;
                          });
                          return acc;
                      }, {}),
            template_name: mode === 'edit' ? templateData?.template_name || '' : '',
        };
        return baseValues;
    }, [templateData, availablePermissions, mode]);

    const methods = useForm<FormValues>({
        defaultValues: initialValues,
        resolver: yupResolver(validationSchema),
    });

    const {
        handleSubmit,
        reset,
        setValue,
        watch,
        formState: { isSubmitting, isDirty: formDirty },
    } = methods;

    useEffect(() => {
        reset(initialValues);
        setSubmitError(null);
    }, [initialValues, reset]);

    useEffect(() => {
        dispatch(setIsDirty(formDirty));
    }, [formDirty, dispatch]);
    const Category = watch('permissions') || [];

    const onSubmit: SubmitHandler<FormValues> = async (values) => {
        try {
            setLoading(true);

            if (mode === 'edit') {
                const response = await updateRoleTemplate({
                    template_id: templateData.template_id || '',
                    template_name: templateData.template_name || '',
                    description: values.description,
                    permissions: values.permissions,
                    features: values.features,
                });
                if (
                    response.success &&
                    templateData.template_id &&
                    templateData.template_name &&
                    templateData.created_at &&
                    templateData.created_by
                ) {
                    const updatingTemplate = {
                        template_id: templateData.template_id,
                        template_name: templateData.template_name,
                        description: values.description,
                        created_at: templateData.created_at,
                        updated_at: Math.floor(Date.now() / 1000),
                        created_by: templateData.created_by,
                        updated_by: currentAdminId,
                    };
                    dispatch(updateTemplateOptimistic(updatingTemplate));
                    toast.success('Permission template created successfully!');
                }
            } else {
                const response = await createRoleTemplate(values);

                const newTemplate = {
                    template_id: response.template_id,
                    template_name: response.template_name,
                    description: values.description,
                    created_at: Math.floor(Date.now() / 1000),
                    updated_at: Math.floor(Date.now() / 1000),
                    created_by: currentAdminId,
                };

                dispatch(addTemplateOptimistic(newTemplate));
                toast.success('Role template created successfully!');
            }

            reset(initialValues);
            dispatch(setIsDirty(false));
            dispatch(closeModal());
        } catch (err) {
            let errorMessage = 'Failed to save role template';

            if (err instanceof Error && err.message) {
                if (err.message.includes('already exists') || err.message.includes('duplicate')) {
                    errorMessage = 'Tenant name already exists';
                } else {
                    errorMessage = err.message;
                }
            }

            toast.error(errorMessage);
            setSubmitError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('roleTemplateModal'));
            dispatch(openConfirmCloseModal());
            reset(initialValues);
        } else {
            setAvailablePermissions([]);
            setSelectedPermissionCategory([]);
            dispatch(setMode('add'));
            dispatch(closeModal());
            reset(initialValues);
        }
    };

    // Handlers passed into PermissionTable
    const onFeatureChange = (featureId: string, isAllow: boolean) => {
        setValue(`features.${featureId}`, isAllow, { shouldDirty: true });
        dispatch(setIsDirty(true));
    };
    const onPermissionChagne = (feature_code: string, action_type: string, isSelected: boolean) => {
        const current = Category;

        const key = `${feature_code}:${actionMap[action_type]}`;

        const updated =
            isSelected && !current.includes(key)
                ? [...current, key]
                : !isSelected
                  ? current.filter((p) => p !== key)
                  : current;

        setValue('permissions', updated, { shouldDirty: true });
        dispatch(setIsDirty(true));
    };

    const isButtonDisabled = loading || isSubmitting;

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose} addClass="">
            <div className="flex max-h-[90vh] w-[656px] flex-col gap-5 overflow-x-hidden overflow-y-auto">
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-[16px] leading-[30px] font-medium text-[#212121]">
                                {mode === 'edit' ? 'Edit Role Template' : 'Create Role Template'}
                            </h2>
                            <button type="button" onClick={handleClose}>
                                <X className="h-5 w-5 text-gray-500 hover:text-black" />
                            </button>
                        </div>

                        <div className="space-y-6 overflow-visible px-1">
                            <InputTextFormGroup
                                name="template_name"
                                label="Template Name"
                                placeholder="Operator Standard Access"
                                required
                                disabled={mode === 'add' ? false : true}
                            />
                            <TextAreaFormGroup
                                name="description"
                                label="Description"
                                placeholder="Enter description"
                                required
                            />

                            <div className="space-y-4">
                                {permissionsLoading ? (
                                    <div className="p-4 text-center text-gray-500">
                                        Loading permissions...
                                    </div>
                                ) : (
                                    <PermissionTable
                                        availablePermissions={availablePermissions}
                                        selectedPermissionCategory={selectedPermissionCategory}
                                        onFeatureChange={onFeatureChange}
                                        onPermissionChagne={onPermissionChagne}
                                        Category={Category}
                                    />
                                )}
                            </div>
                        </div>

                        {submitError && <p className="mt-4 text-sm text-red-600">{submitError}</p>}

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
                    </form>
                </FormProvider>
            </div>
        </ModalWrapper>
    );
}
