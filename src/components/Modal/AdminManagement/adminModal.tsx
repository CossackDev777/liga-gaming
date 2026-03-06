'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
    useForm,
    FormProvider,
    SubmitHandler,
    useFormContext,
    useWatch,
    Resolver,
} from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { PasswordInputFormGroup } from '@/components/HookForms/FormFields/PasswordInputFormGroup';
import { CheckboxFormGroup } from '@/components/HookForms/FormFields/CheckboxFormGroup';
import { ToggleSwitchFormGroup } from '@/components/HookForms/FormFields/ToggleSwitchFormGroup';
import { DirtyTracker } from '@/components/HookForms/DirtyTracker';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setMode,
} from '@/lib/store/slices/modalSlices/User/adminModalSlice';
import {
    addAdminOptimistic,
    updateAdminOptimistic,
} from '@/lib/store/slices/tableSlices/User/adminManagementTableSlice';
import { RootState, AppDispatch } from '@/lib/store';
import { createAdmin, updateAdmin } from '@/data/api/User/adminManagementTable';
import { getMockPermissionTemplates, SUPPORTED_CURRENCIES } from '@/data/mock/User/adminTableData';
import { Checkbox } from 'primereact/checkbox';

interface FormValues {
    username: string;
    nickname: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
    currency: string;
    permissionTemplate: string;
    permissions: string[];
    require2FA: boolean;
    whitelistIPs: string[];
    isIpWhitelistEnabled: boolean;
    status: boolean;
    remark: string;
}

const validationSchema = Yup.object({
    username: Yup.string()
        .min(6, 'Username must be at least 6 characters')
        .max(50, 'Username must be at most 50 characters')
        .matches(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
    nickname: Yup.string().min(3).max(50).required('Nickname is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    phone: Yup.string()
        .matches(/^\+[1-9]\d{1,14}$/, 'Phone must be in E.164 format')
        .required('Phone is required'),
    password: Yup.string()
        .min(12, 'Password must be at least 12 characters')
        .matches(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
            'Password must contain upper, lower, number, and special char',
        ),
    confirmPassword: Yup.string().oneOf([Yup.ref('password')], 'Passwords must match'),
    currency: Yup.string().required('Currency is required'),
    permissionTemplate: Yup.string().required('Permission template is required'),
    whitelistIPs: Yup.array().of(
        Yup.string().matches(
            /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
            'Invalid IP address format',
        ),
    ),
    remark: Yup.string().max(500),
});

const IPWhitelistFormGroup = ({ label }: { label?: string }) => {
    const { control, setValue } = useFormContext<FormValues>();
    const whitelistIPs =
        useWatch({
            control,
            name: 'whitelistIPs',
        }) ?? [];
    const [ipInput, setIpInput] = useState('');

    const handleAddIP = (ip: string) => {
        const v = ip.trim();
        if (!v) return;
        if (whitelistIPs.includes(v)) {
            toast.error(`IP ${v} is already in the whitelist.`);
            return;
        }
        setValue('whitelistIPs', [...whitelistIPs, v], { shouldDirty: true });
        setIpInput('');
    };

    const handleRemoveIP = (index: number) => {
        setValue(
            'whitelistIPs',
            whitelistIPs.filter((_, i) => i !== index),
            { shouldDirty: true },
        );
    };

    const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddIP(ipInput);
        }
    };

    return (
        <div className="space-y-2">
            {label && <label className="block text-sm font-medium text-[#757575]">{label}</label>}
            <div className="flex flex-wrap items-center gap-1 rounded-md border border-gray-200 bg-[#fafafa] p-2">
                {whitelistIPs.map((ip, index) => (
                    <div
                        key={`${ip}-${index}`}
                        className="inline-flex items-center gap-1 rounded bg-blue-600 px-2 py-1 text-xs text-white"
                    >
                        <span>{ip}</span>
                        <X
                            className="h-3 w-3 cursor-pointer hover:text-blue-300"
                            onClick={() => handleRemoveIP(index)}
                        />
                    </div>
                ))}
                <input
                    value={ipInput}
                    onChange={(e) => setIpInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={
                        whitelistIPs.length === 0 ? 'Enter IP address and press Enter' : ''
                    }
                    className="flex-1 border-none bg-transparent text-sm outline-none"
                    style={{ color: ipInput ? '#212121' : '#bdbdbd' }}
                />
            </div>
        </div>
    );
};

const PermissionTemplateField = () => {
    const templates = getMockPermissionTemplates();

    return (
        <SelectFormGroup
            name="permissionTemplate"
            label="Permission Template"
            options={templates.map((t) => ({ label: t.template_name, value: t.template_id }))}
            placeholder="Select permission template"
            required
        />
    );
};

export default function AdminModal() {
    const dispatch = useDispatch<AppDispatch>();
    const [whitelistIP, setWhitelistIP] = useState(false);
    const [loading, setLoading] = useState(false);
    const { isOpen, mode, adminData, adminId } = useSelector(
        (state: RootState) => state.adminModal,
    );

    const methods = useForm<FormValues>({
        resolver: yupResolver(validationSchema) as unknown as Resolver<FormValues>,
        mode: 'onChange',
        defaultValues: {
            username: adminData?.username || '',
            nickname: adminData?.nickname || '',
            email: adminData?.contact?.email || '',
            phone: adminData?.contact?.phone || '',
            password: '',
            confirmPassword: '',
            currency: adminData?.currency || 'USD',
            permissionTemplate: adminData?.permission_template?.template_id || '',
            permissions: adminData?.permissions || [],
            require2FA: adminData?.is_2fa_enabled ?? true,
            whitelistIPs: adminData?.whitelist_ips || [],
            isIpWhitelistEnabled: adminData?.is_ip_whitelist_enabled || false,
            status: adminData?.status !== 'SUSPENDED',
            remark: adminData?.remarks || '',
        },
    });

    const {
        handleSubmit,
        formState: { isDirty },
        reset,
    } = methods;

    const onSubmit: SubmitHandler<FormValues> = async (values) => {
        setLoading(true);
        try {
            if (mode === 'edit' && adminId) {
                const updateData: Record<string, unknown> = {
                    nickname: values.nickname,
                    contact: { email: values.email, phone: values.phone },
                    permission_template_id: values.permissionTemplate,
                    whitelist_ips: values.whitelistIPs,
                    is_ip_whitelist_enabled: values.isIpWhitelistEnabled,
                    status: values.status ? 'ACTIVE' : 'SUSPENDED',
                    remarks: values.remark,
                    require_2fa: values.require2FA,
                };
                if (values.password) updateData.password = values.password;

                const updatedAdmin = await updateAdmin({ adminId, ...updateData });
                dispatch(updateAdminOptimistic(updatedAdmin));
                toast.success('Admin updated successfully!');
            } else {
                if (!values.email && !values.phone) {
                    toast.error('At least one contact method (email or phone) must be provided');
                    setLoading(false);
                    return;
                }

                const newAdmin = await createAdmin({
                    username: values.username,
                    nickname: values.nickname,
                    password: values.password,
                    confirm_password: values.confirmPassword,
                    contact: { email: values.email || undefined, phone: values.phone || undefined },
                    currency: values.currency,
                    permission_template_id: values.permissionTemplate,
                    whitelist_ips: values.whitelistIPs,
                    is_ip_whitelist_enabled: values.isIpWhitelistEnabled,
                    require_2fa: values.require2FA,
                    remarks: values.remark,
                });
                dispatch(addAdminOptimistic(newAdmin));
                toast.success('Admin created successfully!');
            }

            dispatch(setIsDirty(false));
            dispatch(closeModal());
            reset();
        } catch (err) {
            console.error('Admin operation error:', err);

            let errorMessage = 'Failed to save admin';

            if (err instanceof Error && err.message) {
                if (err.message.includes('USERNAME_EXISTS')) {
                    errorMessage = 'Username already exists';
                    methods.setError('username', {
                        type: 'manual',
                        message: 'This username is already taken',
                    });
                } else if (err.message.includes('EMAIL_EXISTS')) {
                    errorMessage = 'Email already exists';
                    methods.setError('email', {
                        type: 'manual',
                        message: 'This email is already registered',
                    });
                } else if (err.message.includes('PHONE_EXISTS')) {
                    errorMessage = 'Phone number already exists';
                    methods.setError('phone', {
                        type: 'manual',
                        message: 'This phone number is already registered',
                    });
                } else if (err.message.includes('PASSWORD_MISMATCH')) {
                    errorMessage = 'Passwords do not match';
                    methods.setError('confirmPassword', {
                        type: 'manual',
                        message: 'Passwords must match',
                    });
                } else if (err.message.includes('NO_CONTACT_METHOD')) {
                    errorMessage = 'At least one contact method is required';
                    methods.setError('email', {
                        type: 'manual',
                        message: 'Email or phone is required',
                    });
                    methods.setError('phone', {
                        type: 'manual',
                        message: 'Email or phone is required',
                    });
                } else if (err.message.includes('INVALID_CURRENCY')) {
                    errorMessage = 'Invalid currency selected';
                    methods.setError('currency', {
                        type: 'manual',
                        message: 'Please select a valid currency',
                    });
                } else if (err.message.includes('INVALID_TEMPLATE')) {
                    errorMessage = 'Invalid permission template';
                    methods.setError('permissionTemplate', {
                        type: 'manual',
                        message: 'Please select a valid permission template',
                    });
                } else if (err.message.includes('INVALID_PASSWORD')) {
                    errorMessage = 'Password does not meet requirements';
                    methods.setError('password', {
                        type: 'manual',
                        message: 'Password must meet complexity requirements',
                    });
                } else {
                    errorMessage = err.message;
                }
            }

            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('adminManagementModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(setMode('add'));
            dispatch(closeModal());
        }
        reset();
    };

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose}>
            <FormProvider {...methods}>
                <DirtyTracker onDirtyChange={(dirty) => dispatch(setIsDirty(dirty))} />
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-[16px] font-medium text-[#212121]">
                            {mode === 'edit' ? 'Edit Admin' : 'Create Admin'}
                        </h2>
                        <button type="button" onClick={handleClose}>
                            <X className="h-5 w-5 text-gray-500 hover:text-black" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {mode === 'add' && (
                            <InputTextFormGroup
                                name="username"
                                label="Username"
                                required
                                placeholder="Username"
                            />
                        )}
                        <InputTextFormGroup
                            name="nickname"
                            label="Nickname"
                            required
                            placeholder="Nickname"
                        />
                        <PermissionTemplateField />
                        <SelectFormGroup
                            name="currency"
                            label="Currency"
                            options={SUPPORTED_CURRENCIES.map((c) => ({ label: c, value: c }))}
                            required
                            disabled={mode === 'edit'}
                        />
                        <InputTextFormGroup
                            name="phone"
                            label="Phone"
                            required
                            placeholder="Phone"
                        />
                        <InputTextFormGroup
                            name="email"
                            label="Email"
                            required
                            placeholder="Email"
                        />
                        <PasswordInputFormGroup
                            name="password"
                            label={mode === 'edit' ? 'New Password' : 'Password'}
                            placeholder={mode === 'edit' ? 'Enter new password' : 'Password'}
                            required={mode === 'add'}
                        />
                        <PasswordInputFormGroup
                            name="confirmPassword"
                            label="Confirm Password"
                            placeholder="Confirm password"
                            required={mode === 'add'}
                        />
                        <InputTextFormGroup
                            name="remark"
                            label="Remark"
                            placeholder="Remarks (max 500 chars)"
                        />

                        <div>
                            <Checkbox
                                checked={whitelistIP}
                                onChange={() => setWhitelistIP(!whitelistIP)}
                            />
                            {whitelistIP && (
                                <div className="col-span-2">
                                    <IPWhitelistFormGroup />
                                </div>
                            )}
                        </div>

                        <ToggleSwitchFormGroup
                            name="require2FA"
                            label="Require 2FA Authentication"
                        />
                        <ToggleSwitchFormGroup
                            name="isIpWhitelistEnabled"
                            label="Enable IP Restriction"
                        />

                        {mode === 'edit' && (
                            <CheckboxFormGroup name="status" label="Account Active" />
                        )}
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-md border border-gray-300 bg-gray-50 px-[22px] py-[10px] text-sm hover:bg-gray-100"
                        >
                            Discard
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-md bg-blue-600 px-[22px] py-[10px] text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : mode === 'edit' ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </FormProvider>
        </ModalWrapper>
    );
}
