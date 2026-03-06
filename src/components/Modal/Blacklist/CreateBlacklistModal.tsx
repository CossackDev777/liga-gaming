'use client';

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm, Controller, ControllerRenderProps } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { X } from 'lucide-react';
import * as Yup from 'yup';

import ModalWrapper from '@/components/Modal/ModalWrapper';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
    CreateBlacklistParams,
    BlacklistActionRestriction,
} from '@/types/blacklistManagementTypes';
import { ACTION_RESTRICTIONS, ACTION_RESTRICTION_LABELS } from '@/utils/constants/blacklist';
import { createBlacklist, updateBlacklist } from '@/data/api/Blacklist/blacklistApi';
import { RootState } from '@/lib/store';
import {
    closeModal,
    setIsDirty,
    incrementRefreshTrigger,
    resetModal,
} from '@/lib/store/slices/modalSlices/RiskFraud/blacklistModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';

interface BlacklistFormData {
    ipAddress?: string;
    deviceId?: string;
    browserFingerprint?: string;
    phoneNumber?: string;
    emailAddress?: string;
    bankAccountName?: string;
    bankAccountNumber?: string;
    remarks: string;
    actionRestrictions: BlacklistActionRestriction[];
}

const formFields: Array<{
    name: keyof Pick<
        BlacklistFormData,
        | 'ipAddress'
        | 'deviceId'
        | 'browserFingerprint'
        | 'phoneNumber'
        | 'emailAddress'
        | 'bankAccountName'
        | 'bankAccountNumber'
    >;
    label: string;
    placeholder: string;
    required: boolean;
    type?: string;
}> = [
    { name: 'ipAddress', label: 'IP Address', placeholder: '192.168.1.1', required: true },
    { name: 'deviceId', label: 'Device ID', placeholder: 'device-abc123', required: true },
    {
        name: 'browserFingerprint',
        label: 'Browser Fingerprint',
        placeholder: 'fp-xyz789',
        required: true,
    },
    {
        name: 'phoneNumber',
        label: 'Phone Number',
        placeholder: '+1234567890',
        required: true,
    },
    {
        name: 'emailAddress',
        label: 'Email Address',
        type: 'email',
        placeholder: 'user@example.com',
        required: true,
    },
    {
        name: 'bankAccountName',
        label: 'Bank Account Name',
        placeholder: 'Account Holder',
        required: false,
    },
    {
        name: 'bankAccountNumber',
        label: 'Bank Account Number',
        placeholder: '****1234',
        required: false,
    },
];

const validationSchema: Yup.ObjectSchema<BlacklistFormData> = Yup.object({
    ipAddress: Yup.string().notRequired(),
    deviceId: Yup.string().notRequired(),
    browserFingerprint: Yup.string().notRequired(),
    phoneNumber: Yup.string().notRequired(),
    emailAddress: Yup.string().email('Invalid email format').notRequired(),
    bankAccountName: Yup.string().notRequired(),
    bankAccountNumber: Yup.string().notRequired(),
    remarks: Yup.string().required('Remarks are required'),
    actionRestrictions: Yup.array()
        .of(Yup.string().required())
        .min(1, 'At least one action restriction is required')
        .max(4, 'Maximum 4 action restrictions allowed')
        .required('Action restrictions are required'),
}) as Yup.ObjectSchema<BlacklistFormData>;

const defaultValues: BlacklistFormData = {
    remarks: '',
    actionRestrictions: [],
};

const CreateBlacklistModal = () => {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const { isOpen, isDirty, mode, blacklistData } = useSelector(
        (state: RootState) => state.blacklistModal,
    );

    const {
        control,
        handleSubmit,
        formState: { isSubmitting, isDirty: formIsDirty },
        reset,
    } = useForm<BlacklistFormData>({
        resolver: yupResolver(validationSchema),
        defaultValues,
    });

    useEffect(() => {
        if (blacklistData && mode === 'edit') {
            reset({
                ipAddress: blacklistData.ipAddress,
                deviceId: blacklistData.deviceId,
                browserFingerprint: blacklistData.browserFingerprint,
                phoneNumber: blacklistData.phoneNumber,
                emailAddress: blacklistData.emailAddress,
                bankAccountName: blacklistData.bankAccountName,
                bankAccountNumber: blacklistData.bankAccountNumber,
                remarks: blacklistData.remarks,
                actionRestrictions: blacklistData.actionRestrictions,
            });
        } else {
            reset(defaultValues);
        }
    }, [blacklistData, mode, isOpen, reset]);

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('blacklistModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(resetModal());
            dispatch(closeModal());
        }
    };

    const onSubmit = async (data: BlacklistFormData) => {
        if (!tenantId) return;

        try {
            const payload = {
                ip_address: data.ipAddress || '',
                device_id: data.deviceId || '',
                browser_fingerprint: data.browserFingerprint || '',
                phone_number: data.phoneNumber || '',
                email_address: data.emailAddress || '',
                bank_account_name: data.bankAccountName,
                bank_account_number: data.bankAccountNumber,
                remarks: data.remarks || '',
                action_restrictions: data.actionRestrictions,
            };

            if (mode === 'edit' && blacklistData) {
                await updateBlacklist(payload, blacklistData.blacklistId);
                toast.success('Blacklist entry updated successfully');
            } else {
                await createBlacklist(payload as CreateBlacklistParams);
                toast.success('Blacklist entry created successfully');
            }

            dispatch(incrementRefreshTrigger());
            dispatch(resetModal());
            dispatch(closeModal());
        } catch (error) {
            console.error('Failed to save blacklist entry:', error);
            toast.error('Failed to save blacklist entry');
        }
    };

    const onCheckedChange = (
        checked: boolean | string,
        field: ControllerRenderProps<BlacklistFormData, 'actionRestrictions'>,
        restriction: BlacklistActionRestriction,
    ) => {
        if (checked === true) {
            field.onChange([...field.value, restriction]);
        } else {
            field.onChange(field.value.filter((r) => r !== restriction));
        }
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleClose}
            closeButton
            addClass="max-w-[800px] w-full"
        >
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <h2 className="text-2xl font-semibold">
                    {mode === 'edit' ? 'Edit Blacklist Entry' : 'Create New Blacklist Entry'}
                </h2>

                <div className="grid grid-cols-2 gap-4">
                    {formFields.map((field) => (
                        <Controller
                            key={field.name}
                            name={field.name}
                            control={control}
                            render={({ field: fieldProps, fieldState: { error } }) => (
                                <div className="space-y-2">
                                    <Label
                                        htmlFor={field.name}
                                        className="font-medium text-[#757575]"
                                    >
                                        {field.label}
                                        {field.required && (
                                            <span className="ml-1 text-red-500">*</span>
                                        )}
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            {...fieldProps}
                                            id={field.name}
                                            type={field.type || 'text'}
                                            placeholder={field.placeholder}
                                            value={fieldProps.value || ''}
                                            className="border-[#e0e0e0] bg-[#fafafa] pr-10 text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                        />
                                        {fieldProps.value && (
                                            <button
                                                type="button"
                                                onClick={() => fieldProps.onChange('')}
                                                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-600"
                                                aria-label="Clear input"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                    {error && (
                                        <div className="text-sm text-red-500">{error.message}</div>
                                    )}
                                </div>
                            )}
                        />
                    ))}
                </div>

                <div className="flex flex-col gap-2">
                    <Label>
                        Action Restrictions <span className="text-red-500">*</span>{' '}
                        <span className="text-sm text-gray-500">(Select 1-4)</span>
                    </Label>
                    <Controller
                        name="actionRestrictions"
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <>
                                <div className="grid grid-cols-2 gap-3 rounded-md border border-[#e0e0e0] bg-[#fafafa] p-3">
                                    {ACTION_RESTRICTIONS.map((restriction) => {
                                        const isChecked = field.value.includes(restriction);
                                        const isDisabled = !isChecked && field.value.length >= 4;

                                        return (
                                            <div
                                                key={restriction}
                                                className="flex items-center space-x-2 bg-white p-1.5"
                                            >
                                                <Checkbox
                                                    id={restriction}
                                                    checked={isChecked}
                                                    disabled={isDisabled}
                                                    onCheckedChange={(checked) =>
                                                        onCheckedChange(checked, field, restriction)
                                                    }
                                                    className="border-[#9E9E9E] data-[state=checked]:text-white"
                                                />
                                                <Label
                                                    htmlFor={restriction}
                                                    className="cursor-pointer font-normal"
                                                >
                                                    {ACTION_RESTRICTION_LABELS[restriction]}
                                                </Label>
                                            </div>
                                        );
                                    })}
                                </div>
                                {error && (
                                    <span className="text-sm text-red-500">{error.message}</span>
                                )}
                            </>
                        )}
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="remarks">
                        Remarks <span className="text-red-500">*</span>
                    </Label>
                    <Controller
                        name="remarks"
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <>
                                <Textarea
                                    {...field}
                                    id="remarks"
                                    placeholder="Reason for blacklisting..."
                                    rows={3}
                                    value={field.value || ''}
                                    className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                />
                                {error && (
                                    <span className="text-sm text-red-500">{error.message}</span>
                                )}
                            </>
                        )}
                    />
                </div>

                <div className="flex justify-end gap-3">
                    <Button
                        variant="outline"
                        onClick={handleClose}
                        disabled={isSubmitting}
                        type="button"
                        className="rounded-xl border border-[#e0e0e0] px-6 py-3 text-[#757575] hover:bg-[#fafafa] disabled:opacity-50"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-xl bg-[#2463eb] px-6 py-3 text-white hover:bg-[#2463eb]/90 disabled:opacity-60"
                    >
                        {isSubmitting ? 'Saving...' : mode === 'edit' ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </ModalWrapper>
    );
};

export default CreateBlacklistModal;
