'use client';

import React, { useState } from 'react';
import { useForm, FormProvider, Controller, Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { Admin, getMockPermissionTemplates } from '@/data/mock/User/adminTableData';
import { updateAdmin, deleteAdmin } from '@/data/api/User/adminManagementTable';
import { Checkbox } from 'primereact/checkbox';
import { toast } from 'react-toastify';
import DetailsPageWrapper, {
    DetailsPageEntity,
} from '@/components/Layouts/Details/DetailsPageWrapper';
import DetailsSection, { GridLayout } from '@/components/Layouts/Details/DetailsSection';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { ToggleSwitchFormGroup } from '@/components/HookForms/FormFields/ToggleSwitchFormGroup';
import { ExpandableCard, useExpandable } from '@/components/Cards/ExpandableCard';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';

// ------------------ Form Type ------------------
type AdminFormValues = {
    username: string;
    nickname: string;
    email: string;
    phone: string;
    currency: string;
    balance: number;
    status: 'ACTIVE' | 'SUSPENDED';
    is_2fa_enabled: boolean;
    is_ip_whitelist_enabled: boolean;
    whitelist_ips: string[];
    remarks: string;
    permission_template_id: string;
    permissions: string[];
};

// ------------------ Validation Schema ------------------
const validationSchema = Yup.object({
    username: Yup.string(),
    nickname: Yup.string(),
    email: Yup.string().email('Invalid email'),
    phone: Yup.string(),
    currency: Yup.string(),
    balance: Yup.number(),
    status: Yup.string().oneOf(['ACTIVE', 'SUSPENDED']),
    is_2fa_enabled: Yup.boolean(),
    is_ip_whitelist_enabled: Yup.boolean(),
    whitelist_ips: Yup.array().of(Yup.string()),
    remarks: Yup.string(),
    permission_template_id: Yup.string(),
    permissions: Yup.array().of(Yup.string()),
});

// ------------------ Permission Section ------------------
const PermissionSection: React.FC<{
    admin: Admin;
    isEditing: boolean;
    expanded: boolean;
    setExpanded: (expanded: boolean) => void;
}> = ({ admin, isEditing, expanded, setExpanded }) => {
    const { control, setValue, watch } = useForm();
    const permissions = watch('permissions') || admin.permissions || [];
    const templateId =
        watch('permission_template_id') || admin.permission_template?.template_id || '';

    const handlePermissionToggle = (permission: string, checked: boolean) => {
        const updated = checked
            ? [...permissions, permission]
            : permissions.filter((p: string) => p !== permission);
        setValue('permissions', updated);
    };

    const handleTemplateChange = (id: string) => {
        setValue('permission_template_id', id);
        const template = getMockPermissionTemplates().find((t) => t.template_id === id);
        if (template) {
            setValue('permissions', template.permissions);
        }
    };

    const currentTemplate = getMockPermissionTemplates().find((t) => t.template_id === templateId);

    return (
        <div className="relative">
            {isEditing ? (
                <div className={GridLayout.ThreeColumns + ' mb-4'}>
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Permission Template
                        </label>
                        <Controller
                            name="permission_template_id"
                            control={control}
                            render={({ field }) => (
                                <select
                                    {...field}
                                    value={field.value || ''}
                                    onChange={(e) => handleTemplateChange(e.target.value)}
                                    className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                >
                                    <option value="">Select a template</option>
                                    {getMockPermissionTemplates().map((template) => (
                                        <option
                                            key={template.template_id}
                                            value={template.template_id}
                                        >
                                            {template.template_name}
                                        </option>
                                    ))}
                                </select>
                            )}
                        />
                    </div>
                </div>
            ) : (
                <div className={GridLayout.ThreeColumns + ' mb-4'}>
                    <InputTextFormGroup
                        name="permission_template"
                        label="Permission Template"
                        disabled
                        placeholder={
                            admin.permission_template?.template_name || 'No template assigned'
                        }
                    />
                </div>
            )}

            {currentTemplate && (
                <div className={GridLayout.OneColumn}>
                    <ExpandableCard
                        title="Permission Details"
                        description={`Template ID: ${currentTemplate.template_id}`}
                        expanded={expanded}
                        onToggle={setExpanded}
                    >
                        <div className="mb-4">
                            <p className="mb-2 text-sm font-medium">Allowed Actions</p>
                            <div className="flex max-h-40 flex-col gap-2 overflow-y-auto">
                                {currentTemplate.permissions.map((perm: string) => (
                                    <div key={perm} className="flex items-center gap-2">
                                        <Controller
                                            name="permissions"
                                            control={control}
                                            render={() => (
                                                <Checkbox
                                                    inputId={perm}
                                                    checked={permissions.includes(perm)}
                                                    disabled={!isEditing}
                                                    onChange={(e) =>
                                                        isEditing &&
                                                        handlePermissionToggle(
                                                            perm,
                                                            e.checked ?? false,
                                                        )
                                                    }
                                                />
                                            )}
                                        />
                                        <label htmlFor={perm} className="text-sm">
                                            {perm}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="text-sm font-medium">Summary</p>
                            <p className="text-sm text-gray-500">
                                {permissions.length || currentTemplate.permissions.length || 0}{' '}
                                total permissions assigned
                            </p>
                        </div>
                    </ExpandableCard>
                </div>
            )}
        </div>
    );
};

// ------------------ Admin Details ------------------
interface AdminDetailsProps {
    admin: Admin;
    onAdminUpdate?: (adminId: string, updates: Partial<Admin>) => void;
    onAdminDeleted?: (adminId: string) => void;
}

export default function AdminDetails({ admin, onAdminUpdate, onAdminDeleted }: AdminDetailsProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [currentStatus, setCurrentStatus] = useState(admin.status);
    const { expanded, toggle: setExpanded } = useExpandable(false);

    const methods = useForm<AdminFormValues>({
        defaultValues: {
            username: admin.username,
            nickname: admin.nickname,
            email: admin.contact?.email || '',
            phone: admin.contact?.phone || '',
            currency: admin.currency,
            balance: admin.balance,
            status: admin.status,
            is_2fa_enabled: admin.is_2fa_enabled,
            is_ip_whitelist_enabled: admin.is_ip_whitelist_enabled,
            whitelist_ips: admin.whitelist_ips || [],
            remarks: admin.remarks || '',
            permission_template_id: admin.permission_template?.template_id || '',
            permissions: admin.permissions || [],
        },
        resolver: yupResolver(validationSchema) as Resolver<AdminFormValues>,
    });

    const { handleSubmit, watch } = methods;

    const handleStatusToggle = (isActive: boolean) => {
        setCurrentStatus(isActive ? 'ACTIVE' : 'SUSPENDED');
    };

    const handleEdit = () => setIsEditing(true);
    const handleCancelEdit = () => {
        setIsEditing(false);
        setCurrentStatus(admin.status);
    };

    const handleDeleteClick = () => setShowDeleteDialog(true);
    const handleCancelDelete = () => setShowDeleteDialog(false);

    const handleDeleteAdmin = async () => {
        setShowDeleteDialog(false);
        try {
            await deleteAdmin(admin.admin_id);
            toast.success(`Admin "${admin.username}" deleted successfully`);
            onAdminDeleted?.(admin.admin_id);
        } catch (error) {
            console.error('Error deleting admin:', error);
            toast.error(error instanceof Error ? error.message : 'Failed to delete admin.');
        }
    };

    const onSubmit = async (values: AdminFormValues) => {
        setIsSaving(true);
        try {
            const updateData = {
                nickname: values.nickname,
                contact: {
                    email: values.email,
                    phone: values.phone,
                },
                permission_template_id: values.permission_template_id,
                require_2fa: values.is_2fa_enabled,
                is_ip_whitelist_enabled: values.is_ip_whitelist_enabled,
                whitelist_ips: values.whitelist_ips,
                status: currentStatus,
                remarks: values.remarks,
            };

            await updateAdmin({ adminId: admin.admin_id, ...updateData });
            setIsEditing(false);
            toast.success(`Admin "${admin.username}" updated successfully!`);
            onAdminUpdate?.(admin.admin_id, { ...admin, ...updateData });
        } catch (error) {
            console.error('Error saving admin:', error);
            toast.error(error instanceof Error ? error.message : 'Failed to save changes.');
        } finally {
            setIsSaving(false);
        }
    };

    const formatDateTime = (timestamp: number) => {
        if (!timestamp) return 'N/A';
        const date = timestamp > 10000000000 ? new Date(timestamp) : new Date(timestamp * 1000);
        return date.toLocaleString();
    };

    const entity: DetailsPageEntity = {
        id: admin.admin_id,
        name: admin.username,
        email: admin.contact?.email || '',
        status: currentStatus,
    };

    const actions = {
        onEdit: handleEdit,
        onSave: handleSubmit(onSubmit),
        onCancel: handleCancelEdit,
        onDelete: handleDeleteClick,
        onStatusToggle: handleStatusToggle,
    };

    return (
        <>
            <FormProvider {...methods}>
                <DetailsPageWrapper
                    title="Admin Details"
                    editTitle="Edit Admin Details"
                    entity={entity}
                    isEditing={isEditing}
                    isSaving={isSaving}
                    error={null}
                    actions={actions}
                    showAvatar={false}
                    showDeleteButton={isEditing}
                    deleteButtonText="Delete Admin"
                >
                    {/* 1️⃣ Account Information */}
                    <DetailsSection title="Account Information" numbered sectionNumber={1}>
                        <div className={GridLayout.ThreeColumns + ' mb-4'}>
                            <InputTextFormGroup name="username" label="Username" disabled />
                            <InputTextFormGroup
                                name="nickname"
                                label="Nickname"
                                disabled={!isEditing}
                            />
                            <InputTextFormGroup
                                name="email"
                                label="Email Address"
                                type="email"
                                disabled={!isEditing}
                            />
                        </div>

                        <div className={GridLayout.ThreeColumns + ' mb-4'}>
                            <InputTextFormGroup
                                name="phone"
                                label="Phone Number"
                                type="tel"
                                disabled={!isEditing}
                            />
                            <InputTextFormGroup
                                name="currency_balance"
                                label="Currency and Balance"
                                disabled
                                placeholder={`${watch('currency')} ${watch('balance')?.toFixed(2)}`}
                            />
                        </div>
                    </DetailsSection>

                    {/* 2️⃣ Permissions & Security */}
                    <DetailsSection title="Permission & Security" numbered sectionNumber={2}>
                        <div className="mb-4">
                            <PermissionSection
                                admin={admin}
                                isEditing={isEditing}
                                expanded={expanded}
                                setExpanded={setExpanded}
                            />
                        </div>

                        <div className={GridLayout.ThreeColumns}>
                            <ToggleSwitchFormGroup
                                name="is_2fa_enabled"
                                label="2FA Status"
                                disabled={!isEditing}
                            />
                            <div></div>
                        </div>
                    </DetailsSection>

                    {/* 3️⃣ Login Activity */}
                    <DetailsSection title="Login Activity" numbered sectionNumber={3}>
                        <div className={GridLayout.ThreeColumns}>
                            <InputTextFormGroup
                                name="last_login_time"
                                label="Last Login Time"
                                disabled
                                placeholder={formatDateTime(admin.last_active_at)}
                            />
                            <InputTextFormGroup
                                name="last_login_ip"
                                label="Last Login IP"
                                disabled
                                placeholder={admin.last_login_ip || 'N/A'}
                            />
                        </div>
                    </DetailsSection>

                    {/* 4️⃣ Remarks */}
                    <DetailsSection title="Remarks" numbered sectionNumber={4}>
                        <div className={GridLayout.ThreeColumns}>
                            <InputTextFormGroup
                                name="remarks"
                                label="Remarks"
                                disabled={!isEditing}
                                placeholder={admin.remarks || 'No remarks'}
                            />
                            <div></div>
                            <div></div>
                        </div>
                    </DetailsSection>
                </DetailsPageWrapper>
            </FormProvider>

            <ConfirmDialog
                open={showDeleteDialog}
                onConfirm={handleDeleteAdmin}
                onCancel={handleCancelDelete}
                message="You must terminate all active sessions before this account can be deleted."
            />
        </>
    );
}
