'use client';

import React, { useState } from 'react';
import {
    useForm,
    FormProvider,
    SubmitHandler,
    useFormContext,
    Controller,
    Resolver,
} from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';

import { User } from '@/data/mock/User/userTableData';
import {
    updateUser,
    deleteUser,
} from '@/lib/store/slices/tableSlices/User/userManagementTableSlice';
import {
    updateUser as updateUserAPI,
    deleteUser as deleteUserAPI,
} from '@/data/api/User/userManagementTable';
import { AppDispatch } from '@/lib/store';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import DetailsPageWrapper, {
    DetailsPageEntity,
} from '@/components/Layouts/Settings/DetailsPageWrapper';
import DetailsSection, { GridLayout } from '@/components/Layouts/Settings/DetailsSection';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { DirtyTracker } from '@/components/HookForms/DirtyTracker';
import { BonusClaimHistoryTable } from '@/components/Tables/User/BonusClaimHistoryTable';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import TagInputFormGroup from '@/components/HookForms/FormFields/TagInputFormGroup';
import { InputField } from '@/components/ui/inputField';

const RHToggleField = ({
    name,
    label,
    disabled = false,
}: {
    name: string;
    label: string;
    disabled?: boolean;
}) => {
    const { control } = useFormContext();
    return (
        <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">{label}</label>
            <Controller
                name={name}
                control={control}
                render={({ field }) => (
                    <ToggleSwitch
                        enabled={field.value}
                        onChange={(val: boolean) => field.onChange(val)}
                        disabled={disabled}
                        label={label}
                    />
                )}
            />
        </div>
    );
};

const validationSchema = Yup.object({
    username: Yup.string().required('Username is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    phone: Yup.string(),
    address: Yup.string(),
    vip_level: Yup.string().required('VIP Level is required'),
    status: Yup.string().required('Status is required'),
    tags: Yup.array(),
    remarks: Yup.string(),
    risk_info: Yup.string().required('Risk Level and Score are required'),
    kyc_status: Yup.string().required('KYC Status is required'),
    currency: Yup.string(),
    bank_account_name: Yup.string(),
    bank_name: Yup.string(),
    bank_account_number: Yup.string(),
    two_factor_enabled: Yup.boolean(),
    login_alerts_enabled: Yup.boolean(),
});

interface UserDetailsProps {
    user: User;
    onUserUpdate?: (userId: string, updates: Partial<User>) => void;
    onUserDeleted?: (userId: string) => void;
    onBack?: () => void;
}

export default function UserDetails({
    user,
    onUserUpdate,
    onUserDeleted,
    onBack,
}: UserDetailsProps) {
    const dispatch = useDispatch<AppDispatch>();

    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentStatus, setCurrentStatus] = useState(user.status);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    interface UserDetailsFormValues {
        username: string;
        email: string;
        phone: string;
        address: string;
        vip_level: User['vip_level'];
        status: User['status'];
        remarks: string;
        tags: string[];
        risk_info: string;
        kyc_status: User['kyc_status'];
        currency: string;

        bank_account_name: string;
        bank_name: string;
        bank_account_number: string;

        two_factor_enabled: boolean;
        login_alerts_enabled: boolean;
    }

    const methods = useForm<UserDetailsFormValues>({
        resolver: yupResolver(validationSchema) as Resolver<UserDetailsFormValues>,
        defaultValues: {
            username: user.username,
            email: user.email,
            phone: user.phone,
            address: user.address,
            vip_level: user.vip_level,
            status: user.status,
            remarks: user.remarks,
            tags: user.tags.map((tag) => tag.tag_name),
            risk_info: `${user.risk_level} | ${user.risk_score}`,
            kyc_status: user.kyc_status,
            currency: user.currency,
            bank_account_name: user.bank_info.bank_account_name,
            bank_name: user.bank_info.bank_name,
            bank_account_number: user.bank_info.bank_account_number,
            two_factor_enabled: user.security_settings.two_factor_enabled,
            login_alerts_enabled: user.security_settings.login_alerts_enabled,
        },
    });

    const { handleSubmit, reset, watch } = methods;

    const onSubmit: SubmitHandler<UserDetailsFormValues> = async (values) => {
        setIsSaving(true);
        setError(null);

        try {
            const [risk_level] = values.risk_info.split('|').map((part: string) => part.trim());

            const updateData = {
                status: currentStatus,
                tags: values.tags,
                tags_operation: 'replace',
                remarks: values.remarks,
                affiliate_code: user.affiliate.affiliate_code,
                vip_level: values.vip_level,
                phone: values.phone,
                email: values.email,
                currency: values.currency,
                address: values.address,
                bank_info: {
                    bank_name: values.bank_name,
                    bank_account_name: values.bank_account_name,
                    bank_account_number: values.bank_account_number,
                },
                risk_level,
                two_factor_enabled: values.two_factor_enabled,
                kyc_status: values.kyc_status,
            };

            const updatedUser = await updateUserAPI(user.user_id, updateData);
            dispatch(updateUser(updatedUser));
            onUserUpdate?.(user.user_id, updatedUser);

            toast.success(`User "${user.username}" has been successfully updated!`);
            setIsEditing(false);
        } catch (err) {
            console.error(err);
            const msg =
                err instanceof Error ? err.message : 'Failed to save changes. Please try again.';
            setError(msg);
            toast.error(msg, {
                position: 'top-right',
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
            });
        } finally {
            setIsSaving(false);
        }
    };

    const confirmDeleteUser = async () => {
        setShowDeleteConfirm(false);

        try {
            await deleteUserAPI(user.user_id);
            dispatch(deleteUser(user.user_id));
            toast.success(`User "${user.username}" deleted successfully.`);
            onUserDeleted?.(user.user_id);
            onBack?.();
        } catch (err) {
            const msg =
                err instanceof Error ? err.message : 'Failed to delete user. Please try again.';
            setError(msg);
            toast.error(msg);
        }
    };

    const formatDateTime = (timestamp: number) => new Date(timestamp).toLocaleString();

    const entity: DetailsPageEntity = {
        id: user.user_id,
        name: watch('username'),
        email: watch('email'),
        status: currentStatus,
        avatarUrl: undefined,
    };

    return (
        <>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DirtyTracker onDirtyChange={() => {}} />

                    <DetailsPageWrapper
                        title="User Details"
                        editTitle="Edit User Details"
                        entity={entity}
                        isEditing={isEditing}
                        isSaving={isSaving}
                        error={error}
                        actions={{
                            onEdit: () => setIsEditing(true),
                            onSave: handleSubmit(onSubmit),
                            onCancel: () => {
                                reset();
                                setIsEditing(false);
                            },
                            onDelete: () => setShowDeleteConfirm(true),
                            onStatusToggle: (isActive: boolean) =>
                                setCurrentStatus(isActive ? 'ACTIVE' : 'INACTIVE'),
                        }}
                        showAvatar
                        showDeleteButton
                        deleteButtonText="Delete User"
                    >
                        {/* SECTION 1 */}
                        <DetailsSection title="Account Information" numbered sectionNumber={1}>
                            <div className={GridLayout.ThreeColumns + ' mb-4'}>
                                <InputTextFormGroup
                                    name="username"
                                    label="Username"
                                    disabled={!isEditing}
                                />
                                <InputTextFormGroup
                                    name="email"
                                    label="Email Address"
                                    disabled={!isEditing}
                                />
                                <InputTextFormGroup
                                    name="phone"
                                    label="Phone Number"
                                    disabled={!isEditing}
                                />
                            </div>

                            <div className={GridLayout.ThreeColumns + ' mb-4'}>
                                <InputTextFormGroup
                                    name="registration_time"
                                    label="Registration Time"
                                    disabled
                                    placeholder={formatDateTime(user.registration_time)}
                                />
                                <InputTextFormGroup
                                    name="last_login_time"
                                    label="Last Login Time"
                                    disabled
                                    placeholder={formatDateTime(user.last_login_time)}
                                />
                                <InputTextFormGroup
                                    name="referral"
                                    label="Referral"
                                    disabled
                                    placeholder={user.affiliate.affiliate_code}
                                />
                            </div>

                            <div className={GridLayout.ThreeColumns}>
                                <SelectFormGroup
                                    name="kyc_status"
                                    label="KYC Status"
                                    disabled
                                    options={[
                                        { value: 'PENDING', label: 'Pending' },
                                        { value: 'VERIFIED', label: 'Verified' },
                                        { value: 'REJECTED', label: 'Rejected' },
                                    ]}
                                />
                                <RHToggleField
                                    name="two_factor_enabled"
                                    label="2FA Enabled"
                                    disabled
                                />
                            </div>
                        </DetailsSection>

                        {/* SECTION 2 */}
                        <DetailsSection title="User Classification" numbered sectionNumber={2}>
                            <div className={GridLayout.ThreeColumns + ' mb-4'}>
                                <SelectFormGroup
                                    name="vip_level"
                                    label="VIP Level"
                                    disabled={!isEditing}
                                    options={[
                                        { value: 'A', label: 'A' },
                                        { value: 'B', label: 'B' },
                                        { value: 'C', label: 'C' },
                                        { value: 'D', label: 'D' },
                                        { value: 'E', label: 'E' },
                                    ]}
                                />
                                <SelectFormGroup
                                    name="risk_info"
                                    label="Risk Level & Score"
                                    disabled={!isEditing}
                                    options={[
                                        { value: 'LOW | 10', label: 'LOW | 10' },
                                        { value: 'LOW | 15', label: 'LOW | 15' },
                                        { value: 'LOW | 20', label: 'LOW | 20' },
                                        { value: 'MEDIUM | 25', label: 'MEDIUM | 25' },
                                        { value: 'MEDIUM | 35', label: 'MEDIUM | 35' },
                                        { value: 'MEDIUM | 45', label: 'MEDIUM | 45' },
                                        { value: 'HIGH | 55', label: 'HIGH | 55' },
                                        { value: 'HIGH | 65', label: 'HIGH | 65' },
                                        { value: 'HIGH | 75', label: 'HIGH | 75' },
                                        { value: 'CRITICAL | 85', label: 'CRITICAL | 85' },
                                        { value: 'CRITICAL | 90', label: 'CRITICAL | 90' },
                                        { value: 'CRITICAL | 95', label: 'CRITICAL | 95' },
                                    ]}
                                />
                                <TagInputFormGroup name="tags" label="Tags" disabled={!isEditing} />
                            </div>
                            <div className={GridLayout.ThreeColumns}>
                                <InputTextFormGroup
                                    name="remarks"
                                    label="Remarks"
                                    disabled={!isEditing}
                                />
                            </div>
                        </DetailsSection>

                        {/* SECTION 3 */}
                        <DetailsSection title="Financial Overview" numbered sectionNumber={3}>
                            <div className={GridLayout.ThreeColumns + ' mb-4'}>
                                <InputField
                                    label="Balance & Currency"
                                    value={`${user.currency} ${user.wallet_balance.toFixed(2)}`}
                                    disabled
                                />
                                <InputField
                                    label="Total Deposit"
                                    value={`+${user.currency} ${user.total_deposits.toFixed(2)}`}
                                    disabled
                                />
                                <InputField
                                    label="Total Withdrawal"
                                    value={`-${user.currency} ${user.total_withdrawals.toFixed(2)}`}
                                    disabled
                                />
                            </div>

                            <div className={GridLayout.ThreeColumns}>
                                <InputField label="Bonus" value={`N/A`} disabled />
                                <InputField
                                    label="Win/Loss Up-to-date"
                                    value={`${user.total_winloss >= 0 ? '+' : ''}${user.currency} ${user.total_winloss.toFixed(2)}`}
                                    disabled
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Bank Info
                                    </label>
                                    {!isEditing ? (
                                        <div className="rounded-md border border-[#F9F9F9] bg-[#F9F9F9] px-3 py-3.5">
                                            <div className="space-y-1 text-sm text-gray-300">
                                                <div>{watch('bank_name') || 'No bank name'}</div>
                                                <div>
                                                    {watch('bank_account_name') ||
                                                        'No account name'}
                                                </div>
                                                <div>
                                                    {watch('bank_account_number') ||
                                                        'No account number'}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-0">
                                            <InputTextFormGroup
                                                name="bank_name"
                                                label=""
                                                disabled={!isEditing}
                                            />
                                            <InputTextFormGroup
                                                name="bank_account_name"
                                                label=""
                                                disabled={!isEditing}
                                            />
                                            <InputTextFormGroup
                                                name="bank_account_number"
                                                label=""
                                                disabled={!isEditing}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </DetailsSection>

                        {/* SECTION 4 */}
                        <DetailsSection
                            title="Location & Technical Info"
                            numbered
                            sectionNumber={4}
                        >
                            <div className="space-y-8">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        IP Info
                                    </label>
                                    <div className="rounded-lg border border-gray-300 bg-white p-4">
                                        <div className={GridLayout.TwoColumns}>
                                            <InputField
                                                label="Last Login IP"
                                                value={user.last_login_ip}
                                                disabled
                                            />
                                            <InputField
                                                label="Last Login Date"
                                                value={
                                                    user.last_login_time
                                                        ? formatDateTime(user.last_login_time)
                                                        : 'N/A'
                                                }
                                                disabled
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </DetailsSection>

                        {/* SECTION 5 */}
                        {!isEditing && (
                            <DetailsSection title="Bonus Claim History" numbered sectionNumber={5}>
                                <BonusClaimHistoryTable userId={user.user_id} />
                            </DetailsSection>
                        )}
                    </DetailsPageWrapper>
                </form>
            </FormProvider>

            <ConfirmDialog
                open={showDeleteConfirm}
                onConfirm={confirmDeleteUser}
                onCancel={() => setShowDeleteConfirm(false)}
                message={`Are you sure you want to delete user "${user.username}"? This action cannot be undone.`}
            />
        </>
    );
}
