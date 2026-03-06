'use client';

import React, { useCallback, useState, useEffect } from 'react';
import { Trash2, X, Upload, Image as ImageIcon } from 'lucide-react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import UrlInputDialog from '@/components/Dialog/URLInputDialog';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setMode,
    setLoading,
    setError,
} from '@/lib/store/slices/modalSlices/Payment/gatewayModalSlice';
import {
    addGateway,
    updateGateway,
} from '@/lib/store/slices/tableSlices/Payment/gatewayManagementTableSlice';
import { RootState } from '@/lib/store';
import {
    createGateway,
    updateGateway as updateGatewayAPI,
} from '@/data/api/Payment/gatewayManagementTable';
import {
    PaymentOption,
    PaymentGatewayDetail,
    CreateGatewayParams,
    UpdateGatewayParams,
    PaymentGatewayLimits,
} from '@/types/paymentTypes';
import { RHFTagsSelect } from '@/components/HookForms/FormFields/RHFTagsSelect';

interface GatewayFormValues {
    gateway_name: string;
    gateway_code: string;
    provider: string;
    type: 'fiat' | 'crypto';
    currency: string;
    flow_type: 'QR_PAY' | 'BANK_TRANSFER';
    adapter_class: string;
    logo_url: string;
    payment_options: PaymentOption[];
    configuration: {
        api_mode: 'production' | 'sandbox';
        webhook_enabled: boolean;
        required_fields: string[];
        optional_fields: string[];
        field_descriptions: Record<string, string>;
    };
    limits: PaymentGatewayLimits;
    status: boolean;
}

// Helper to convert arrays to comma-separated strings for API
const arrayToCommaSeparated = (arr: string[]): string => {
    return arr.join(', ');
};

// Helper to convert field descriptions object to newline-separated string
const fieldDescriptionsToString = (requiredFields: string[], optionalFields: string[]): string => {
    const fieldLabels: Record<string, string> = {
        api_key: 'API key from provider dashboard',
        secret_key: 'Secret key from provider dashboard',
        merchant_id: 'Merchant ID from provider account',
        webhook_secret: 'Webhook signing secret for verifying callbacks',
        statement_descriptor: 'Text to appear on customer bank statement',
    };

    const lines: string[] = [];
    [...requiredFields, ...optionalFields].forEach((field) => {
        const description = fieldLabels[field] || `${field.replace(/_/g, ' ')} configuration`;
        lines.push(`${field}: ${description}`);
    });

    return lines.join('\n');
};

const TypeSelectorFormGroup = ({
    value,
    onChange,
    disabled = false,
}: {
    value: 'fiat' | 'crypto';
    onChange: (value: 'fiat' | 'crypto') => void;
    disabled?: boolean;
}) => {
    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-[#757575]">
                Type <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
                <label className="flex cursor-pointer items-center gap-2">
                    <input
                        type="checkbox"
                        checked={value === 'fiat'}
                        onChange={() => !disabled && onChange('fiat')}
                        disabled={disabled}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <span className="text-sm text-gray-700">Fiat</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                    <input
                        type="checkbox"
                        checked={value === 'crypto'}
                        onChange={() => !disabled && onChange('crypto')}
                        disabled={disabled}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <span className="text-sm text-gray-700">Crypto</span>
                </label>
            </div>
        </div>
    );
};

const LogoUploadFormGroup = ({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) => {
    const [showUrlDialog, setShowUrlDialog] = useState(false);
    const [logoSize, setLogoSize] = useState<string>('');

    const handleUrlConfirm = (url: string) => {
        onChange(url);
        setLogoSize('245 KB');
        toast.success('Logo added successfully');
    };

    const handleRemove = () => {
        onChange('');
        setLogoSize('');
    };

    const getFileName = (url: string) => {
        if (!url) return '';
        const urlParts = url.split('/');
        return urlParts[urlParts.length - 1] || 'logo.png';
    };

    return (
        <>
            <div className="space-y-2">
                <label className="font-medium text-[#757575]">
                    Logo <span className="text-red-500">*</span>
                </label>

                <div className="flex w-full items-center gap-5 rounded-lg border border-[#E0E0E0] p-2">
                    <div className="flex h-[72px] w-[72px] flex-shrink-0 items-center justify-center rounded bg-[#F5F5F5]">
                        {value ? (
                            <img
                                src={value}
                                alt="Logo"
                                className="h-full w-full rounded object-cover"
                                style={{ aspectRatio: '1/1' }}
                                onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                }}
                            />
                        ) : (
                            <ImageIcon className="h-8 w-8 text-gray-400" />
                        )}
                    </div>

                    <div className="flex flex-1 flex-col gap-2">
                        <p className="font-['Work_Sans'] text-sm leading-normal font-semibold text-[#424242]">
                            {value ? getFileName(value) : 'Icon'}
                        </p>

                        <p className="font-['Work_Sans'] text-xs leading-normal font-normal text-[#757575]">
                            {logoSize || (value ? '-' : 'N/A')}
                        </p>

                        <div>
                            {value ? (
                                <button
                                    type="button"
                                    onClick={handleRemove}
                                    className="flex h-[28px] items-center justify-center gap-2 rounded bg-[#EEE] px-5 font-['Work_Sans'] text-xs leading-normal font-semibold text-[#9E9E9E]"
                                >
                                    Remove
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setShowUrlDialog(true)}
                                    className="flex h-[28px] items-center justify-center gap-2 rounded bg-[rgba(36,99,235,0.08)] px-5 text-xs font-semibold text-blue-600"
                                >
                                    <Upload className="h-4 w-4" />
                                    Upload
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <UrlInputDialog
                isOpen={showUrlDialog}
                onClose={() => setShowUrlDialog(false)}
                onConfirm={handleUrlConfirm}
                title="Add Logo Image"
                placeholder="https://example.com/logo.png"
            />
        </>
    );
};

const PaymentOptionsFormGroup = ({
    value,
    onChange,
}: {
    value: PaymentOption[];
    onChange: (value: PaymentOption[]) => void;
}) => {
    const [showUrlDialog, setShowUrlDialog] = useState(false);
    const [activeOptionIndex, setActiveOptionIndex] = useState<number | null>(null);

    const options =
        value && value.length > 0 ? value : [{ option_id: '', display_name: '', icon_url: '' }];

    const addOption = () => {
        onChange([...options, { option_id: '', display_name: '', icon_url: '' }]);
    };

    const removeOption = (index: number) => {
        if (options.length > 1) {
            onChange(options.filter((_, i) => i !== index));
        }
    };

    const updateOption = (index: number, field: string, val: string) => {
        const newOptions = [...options];
        newOptions[index] = { ...newOptions[index], [field]: val };
        onChange(newOptions);
    };

    const handleIconUpload = (index: number) => {
        setActiveOptionIndex(index);
        setShowUrlDialog(true);
    };

    const handleUrlConfirm = (url: string) => {
        if (activeOptionIndex !== null) {
            updateOption(activeOptionIndex, 'icon_url', url);
            toast.success('Icon added successfully');
        }
        setActiveOptionIndex(null);
    };

    return (
        <>
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <label className="font-medium text-[#757575]">Payment Options</label>
                    <button
                        type="button"
                        onClick={addOption}
                        className="flex items-center justify-center gap-2.5 rounded-md bg-[#2463EB] px-4 py-1.5 text-sm text-white hover:bg-[#1d4ed8]"
                    >
                        + Add More
                    </button>
                </div>

                <div className="space-y-4 rounded-lg border border-gray-200 p-4">
                    <div className="space-y-3">
                        {options.map((option: PaymentOption, index: number) => (
                            <div key={index} className="space-y-3">
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <input
                                        type="text"
                                        placeholder="Option ID"
                                        value={option.option_id}
                                        onChange={(e) =>
                                            updateOption(index, 'option_id', e.target.value)
                                        }
                                        className="rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Display Name"
                                        value={option.display_name}
                                        onChange={(e) =>
                                            updateOption(index, 'display_name', e.target.value)
                                        }
                                        className="rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Icon URL"
                                            value={option.icon_url}
                                            onChange={(e) =>
                                                updateOption(index, 'icon_url', e.target.value)
                                            }
                                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 pr-16 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            className="absolute top-1/2 right-2 -translate-y-1/2 transform text-sm text-blue-600 hover:text-blue-800"
                                            onClick={() => handleIconUpload(index)}
                                        >
                                            Browse
                                        </button>
                                    </div>
                                    <div className="flex items-end gap-2">
                                        {options.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeOption(index)}
                                                className="rounded-md border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {index < options.length - 1 && <hr className="border-gray-200" />}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <UrlInputDialog
                isOpen={showUrlDialog}
                onClose={() => {
                    setShowUrlDialog(false);
                    setActiveOptionIndex(null);
                }}
                onConfirm={handleUrlConfirm}
                title="Add Icon Image"
                placeholder="https://example.com/icon.png"
            />
        </>
    );
};

const LimitsFormGroup = ({
    value,
    onChange,
}: {
    value: PaymentGatewayLimits;
    onChange: (value: PaymentGatewayLimits) => void;
}) => {
    const limits = value || { min_amount: 0, max_amount: 0, daily_limit: 0 };

    const updateLimit = (field: keyof PaymentGatewayLimits, val: number) => {
        onChange({ ...limits, [field]: val });
    };

    return (
        <div className="space-y-4">
            <label className="font-medium text-[#757575]">
                Limits <span className="text-red-500">*</span>
            </label>

            <div className="space-y-4 rounded-lg border border-gray-200 p-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                        <label className="block text-sm text-gray-600">Min Amount</label>
                        <input
                            type="number"
                            placeholder="0"
                            value={limits.min_amount || ''}
                            onChange={(e) => updateLimit('min_amount', Number(e.target.value))}
                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm text-gray-600">Max Amount</label>
                        <input
                            type="number"
                            placeholder="0"
                            value={limits.max_amount || ''}
                            onChange={(e) => updateLimit('max_amount', Number(e.target.value))}
                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm text-gray-600">Daily Limit</label>
                        <input
                            type="number"
                            placeholder="0"
                            value={limits.daily_limit || ''}
                            onChange={(e) => updateLimit('daily_limit', Number(e.target.value))}
                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

const validationSchema: Yup.ObjectSchema<GatewayFormValues> = Yup.object({
    gateway_name: Yup.string().required('Gateway name is required'),
    gateway_code: Yup.string().required('Gateway code is required'),
    provider: Yup.string().required('Provider is required'),
    type: Yup.mixed<'fiat' | 'crypto'>().oneOf(['fiat', 'crypto']).required('Type is required'),
    currency: Yup.string().required('Currency is required'),
    flow_type: Yup.mixed<'QR_PAY' | 'BANK_TRANSFER'>()
        .oneOf(['QR_PAY', 'BANK_TRANSFER'])
        .required('Flow type is required'),
    adapter_class: Yup.string().default(''),
    logo_url: Yup.string().required('Logo is required'),
    payment_options: Yup.array()
        .of(
            Yup.object({
                option_id: Yup.string().default(''),
                display_name: Yup.string().default(''),
                icon_url: Yup.string().default(''),
            }),
        )
        .default([]),
    configuration: Yup.object({
        api_mode: Yup.mixed<'production' | 'sandbox'>()
            .oneOf(['production', 'sandbox'])
            .default('production'),
        webhook_enabled: Yup.boolean().default(false),
        required_fields: Yup.array().of(Yup.string().required()).default([]),
        optional_fields: Yup.array().of(Yup.string().required()).default([]),
        field_descriptions: Yup.object().default({}),
    }).default({
        api_mode: 'production',
        webhook_enabled: false,
        required_fields: [],
        optional_fields: [],
        field_descriptions: {},
    }),
    limits: Yup.object({
        min_amount: Yup.number().min(0, 'Must be positive').required('Required'),
        max_amount: Yup.number().min(0, 'Must be positive').required('Required'),
        daily_limit: Yup.number().min(0, 'Must be positive').required('Required'),
    }).required(),
    status: Yup.boolean().required(),
});

const currencyOptions = [
    { label: 'USD', value: 'USD' },
    { label: 'EUR', value: 'EUR' },
    { label: 'MYR', value: 'MYR' },
    { label: 'THB', value: 'THB' },
    { label: 'BTC', value: 'BTC' },
    { label: 'ETH', value: 'ETH' },
];

export default function GatewayModal() {
    const dispatch = useDispatch();
    const [showEditConfirm, setShowEditConfirm] = useState(false);
    const [pendingFormValues, setPendingFormValues] = useState<GatewayFormValues | null>(null);
    const { isOpen, isDirty, mode, gatewayData, gatewayId, loading, error } = useSelector(
        (state: RootState) => state.gatewayModal,
    );

    const getDefaultValues = useCallback((): GatewayFormValues => {
        // Handle limits - could be array or object from API
        let limitsObj: PaymentGatewayLimits = { min_amount: 0, max_amount: 0, daily_limit: 0 };
        if (gatewayData?.limits) {
            if (Array.isArray(gatewayData.limits) && gatewayData.limits.length > 0) {
                limitsObj = gatewayData.limits[0];
            } else if (typeof gatewayData.limits === 'object') {
                limitsObj = gatewayData.limits as PaymentGatewayLimits;
            }
        }

        return {
            gateway_name: gatewayData?.gateway_name || '',
            gateway_code: gatewayData?.gateway_code || '',
            provider: gatewayData?.provider || '',
            type: (gatewayData?.type?.toLowerCase() as 'fiat' | 'crypto') || 'fiat',
            currency: gatewayData?.currencies?.[0] || '',
            flow_type: (gatewayData?.flow_type as 'QR_PAY' | 'BANK_TRANSFER') || 'QR_PAY',
            adapter_class: gatewayData?.adapter_class || '',
            logo_url: gatewayData?.logo_url || '',
            payment_options:
                gatewayData?.payment_options && gatewayData.payment_options.length > 0
                    ? gatewayData.payment_options
                    : [{ option_id: '', display_name: '', icon_url: '' }],
            configuration: {
                api_mode:
                    (gatewayData?.configuration?.api_mode as 'production' | 'sandbox') ||
                    'production',
                webhook_enabled: gatewayData?.configuration?.webhook_enabled || false,
                required_fields: gatewayData?.configuration?.required_fields || [],
                optional_fields: gatewayData?.configuration?.optional_fields || [],
                field_descriptions: gatewayData?.configuration?.field_descriptions || {},
            },
            limits: limitsObj,
            status: gatewayData?.status === 'ACTIVE' || gatewayData?.status === 'active',
        };
    }, [gatewayData]);

    const {
        control,
        handleSubmit,
        formState: { errors, isDirty: formIsDirty },
        reset,
    } = useForm<GatewayFormValues>({
        resolver: yupResolver(validationSchema),
        defaultValues: getDefaultValues(),
        mode: 'onChange',
    });

    useEffect(() => {
        if (isOpen) {
            reset(getDefaultValues());
        }
    }, [isOpen, reset, getDefaultValues]);

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    const onSubmit: SubmitHandler<GatewayFormValues> = async (values) => {
        if (mode === 'edit') {
            setPendingFormValues(values);
            setShowEditConfirm(true);
            return;
        }

        await processSubmit(values);
    };

    const handleConfirmEdit = async () => {
        setShowEditConfirm(false);
        if (pendingFormValues) {
            await processSubmit(pendingFormValues);
            setPendingFormValues(null);
        }
    };

    const handleCancelEdit = () => {
        setShowEditConfirm(false);
        setPendingFormValues(null);
    };

    const processSubmit = useCallback(
        async (values: GatewayFormValues) => {
            dispatch(setLoading(true));
            dispatch(setError(null));

            try {
                if (mode === 'edit' && gatewayId) {
                    // Filter payment options to only include complete ones
                    const filteredPaymentOptions =
                        values.payment_options
                            ?.filter(
                                (option: PaymentOption) =>
                                    option.option_id?.trim() &&
                                    option.display_name?.trim() &&
                                    option.icon_url?.trim(),
                            )
                            .map((opt) => ({
                                option_id: opt.option_id,
                                display_name: opt.display_name,
                                icon_url: opt.icon_url,
                            })) || [];

                    // Build the update payload with flat fields (NO configuration object)
                    const updatePayload: UpdateGatewayParams = {
                        gateway_name: values.gateway_name,
                        status: values.status ? 'ACTIVE' : 'INACTIVE',
                        // Flat configuration fields
                        api_mode: values.configuration.api_mode,
                        webhook_enabled: values.configuration.webhook_enabled,
                        ...(values.configuration.required_fields.length > 0 && {
                            required_fields: arrayToCommaSeparated(
                                values.configuration.required_fields,
                            ),
                        }),
                        ...(values.configuration.optional_fields.length > 0 && {
                            optional_fields: arrayToCommaSeparated(
                                values.configuration.optional_fields,
                            ),
                        }),
                        ...((values.configuration.required_fields.length > 0 ||
                            values.configuration.optional_fields.length > 0) && {
                            field_descriptions: fieldDescriptionsToString(
                                values.configuration.required_fields,
                                values.configuration.optional_fields,
                            ),
                        }),
                        ...(filteredPaymentOptions.length > 0 && {
                            payment_options: filteredPaymentOptions,
                        }),
                        limits: [
                            {
                                min_amount: values.limits.min_amount,
                                max_amount: values.limits.max_amount,
                                daily_limit: values.limits.daily_limit,
                                currency: values.currency || gatewayData?.currencies?.[0] || 'USD',
                            },
                        ],
                    };

                    await updateGatewayAPI(gatewayId, updatePayload);

                    const updatedGateway: PaymentGatewayDetail = {
                        ...(gatewayData as PaymentGatewayDetail),
                        gateway_name: values.gateway_name,
                        status: values.status ? 'ACTIVE' : 'INACTIVE',
                        payment_options: values.payment_options,
                        configuration: values.configuration,
                        limits: values.limits,
                        updated_at: Math.floor(Date.now() / 1000),
                    };

                    dispatch(updateGateway(updatedGateway));
                    toast.success('Gateway updated successfully!');
                } else {
                    // CREATE mode
                    // Validation for limits
                    if (values.limits.min_amount >= values.limits.max_amount) {
                        dispatch(setError('Min amount must be less than max amount'));
                        return;
                    }
                    if (values.limits.daily_limit < values.limits.max_amount) {
                        dispatch(
                            setError('Daily limit must be greater than or equal to max amount'),
                        );
                        return;
                    }

                    const filteredPaymentOptions =
                        values.payment_options?.filter((option: PaymentOption) => {
                            return (
                                option.option_id &&
                                option.option_id.trim() &&
                                option.display_name &&
                                option.display_name.trim() &&
                                option.icon_url &&
                                option.icon_url.trim()
                            );
                        }) || [];

                    // Build the create payload with limits as array
                    const createPayload: CreateGatewayParams = {
                        gateway_name: values.gateway_name,
                        gateway_code: values.gateway_code,
                        provider: values.provider,
                        type: values.type.toLowerCase() as 'fiat' | 'crypto',
                        flow_type: values.flow_type,
                        logo_url: values.logo_url,
                        // Optional fields - only include if they have values
                        ...(values.adapter_class && { adapter_class: values.adapter_class }),
                        ...(values.configuration.api_mode && {
                            api_mode: values.configuration.api_mode,
                        }),
                        ...(values.configuration.webhook_enabled !== undefined && {
                            webhook_enabled: values.configuration.webhook_enabled,
                        }),
                        ...(values.configuration.required_fields.length > 0 && {
                            required_fields: arrayToCommaSeparated(
                                values.configuration.required_fields,
                            ),
                        }),
                        ...(values.configuration.optional_fields.length > 0 && {
                            optional_fields: arrayToCommaSeparated(
                                values.configuration.optional_fields,
                            ),
                        }),
                        ...((values.configuration.required_fields.length > 0 ||
                            values.configuration.optional_fields.length > 0) && {
                            field_descriptions: fieldDescriptionsToString(
                                values.configuration.required_fields,
                                values.configuration.optional_fields,
                            ),
                        }),
                        ...(filteredPaymentOptions.length > 0 && {
                            payment_options: filteredPaymentOptions,
                        }),
                        limits: [
                            {
                                min_amount: values.limits.min_amount,
                                max_amount: values.limits.max_amount,
                                daily_limit: values.limits.daily_limit,
                                currency: values.currency,
                            },
                        ],
                    };

                    const response = await createGateway(createPayload);

                    const newGateway: PaymentGatewayDetail = {
                        gateway_id: response.gateway_id,
                        gateway_name: values.gateway_name,
                        gateway_code: values.gateway_code,
                        provider: values.provider,
                        type: values.type.toUpperCase() as 'FIAT' | 'CRYPTO',
                        currencies: [values.currency],
                        flow_type: values.flow_type,
                        adapter_class: values.adapter_class || '',
                        logo_url: values.logo_url,
                        payment_options: filteredPaymentOptions,
                        configuration: values.configuration,
                        limits: values.limits,
                        status: values.status ? 'ACTIVE' : 'INACTIVE',
                        created_at: response.created_at || Math.floor(Date.now() / 1000),
                        updated_at: Math.floor(Date.now() / 1000),
                        usage_stats: {
                            total_transactions: 0,
                            success_rate: 0,
                            total_volume: 0,
                        },
                    };

                    dispatch(addGateway(newGateway));
                    toast.success('Gateway created successfully!');
                }

                dispatch(setIsDirty(false));
                dispatch(closeModal());
            } catch (error) {
                console.error('Gateway operation failed:', error);

                const finalErrorMessage =
                    error instanceof Error ? error.message : 'Operation failed';
                dispatch(setError(finalErrorMessage));

                toast.error('Please fix the errors and try again');
            } finally {
                dispatch(setLoading(false));
            }
        },
        [dispatch, mode, gatewayId, gatewayData],
    );

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('gatewayModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(setMode('add'));
            dispatch(closeModal());
        }
    };

    const providerOptions = [{ label: 'LNWPAY', value: 'lnwpay' }];

    const flowTypeOptions = [
        { label: 'QR Pay', value: 'QR_PAY' },
        { label: 'Bank Transfer', value: 'BANK_TRANSFER' },
    ];

    return (
        <>
            <ModalWrapper
                isOpen={isOpen}
                onClose={handleClose}
                addClass="max-w-[800px] max-h-[90vh] overflow-y-auto"
            >
                <div className="flex flex-col gap-5">
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-[16px] font-medium text-[#212121]">
                                {mode === 'edit'
                                    ? 'Edit Integrated Gateway'
                                    : 'Create Integrated Gateway'}
                            </h2>
                            <button type="button" onClick={handleClose}>
                                <X className="h-5 w-5 text-gray-500 hover:text-black" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Gateway Name and Gateway Code/Status */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="gateway_name"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Gateway Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                {...field}
                                                type="text"
                                                placeholder="Enter name"
                                                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                            />
                                            {errors.gateway_name && (
                                                <p className="text-xs text-red-500">
                                                    {errors.gateway_name.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />

                                {mode === 'add' ? (
                                    <Controller
                                        name="gateway_code"
                                        control={control}
                                        render={({ field }) => (
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-[#757575]">
                                                    Gateway Code{' '}
                                                    <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    {...field}
                                                    type="text"
                                                    placeholder="Enter code"
                                                    className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                                />
                                                {errors.gateway_code && (
                                                    <p className="text-xs text-red-500">
                                                        {errors.gateway_code.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    />
                                ) : (
                                    <Controller
                                        name="gateway_code"
                                        control={control}
                                        render={({ field }) => (
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-[#757575]">
                                                    Gateway Code
                                                </label>
                                                <input
                                                    {...field}
                                                    type="text"
                                                    readOnly
                                                    disabled
                                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                                />
                                            </div>
                                        )}
                                    />
                                )}
                            </div>

                            {/* Provider and Type */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="provider"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Provider <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                {...field}
                                                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                            >
                                                <option value="">Select Provider</option>
                                                {providerOptions.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.provider && (
                                                <p className="text-xs text-red-500">
                                                    {errors.provider.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="type"
                                    control={control}
                                    render={({ field }) => <TypeSelectorFormGroup {...field} />}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="currency"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Currency <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                {...field}
                                                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                            >
                                                <option value="">Select Currency</option>
                                                {currencyOptions.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.currency && (
                                                <p className="text-xs text-red-500">
                                                    {errors.currency.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="flow_type"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Flow Type <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                {...field}
                                                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                            >
                                                <option value="">Select flow type</option>
                                                {flowTypeOptions.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.flow_type && (
                                                <p className="text-xs text-red-500">
                                                    {errors.flow_type.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                            </div>

                            {/* Adapter Class */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="adapter_class"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Adapter Class
                                            </label>
                                            <input
                                                {...field}
                                                type="text"
                                                placeholder="Enter adapter class"
                                                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                            />
                                            {errors.adapter_class && (
                                                <p className="text-xs text-red-500">
                                                    {errors.adapter_class.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                            </div>

                            {/* Logo and Status */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="logo_url"
                                    control={control}
                                    render={({ field }) => <LogoUploadFormGroup {...field} />}
                                />

                                {mode === 'edit' && (
                                    <Controller
                                        name="status"
                                        control={control}
                                        render={({ field: { value, onChange } }) => (
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-[#757575]">
                                                    Status
                                                </label>
                                                <div className="flex items-center gap-3 pt-8">
                                                    <label className="relative inline-flex cursor-pointer items-center">
                                                        <input
                                                            type="checkbox"
                                                            checked={value}
                                                            onChange={(e) =>
                                                                onChange(e.target.checked)
                                                            }
                                                            className="peer sr-only"
                                                        />
                                                        <div className="peer h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-blue-600 peer-focus:ring-4 peer-focus:ring-blue-300 peer-focus:outline-none after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                                                    </label>
                                                    <span className="text-sm text-gray-700">
                                                        {value ? 'Active' : 'Inactive'}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    />
                                )}
                            </div>

                            {/* Payment Options */}
                            <Controller
                                name="payment_options"
                                control={control}
                                render={({ field }) => <PaymentOptionsFormGroup {...field} />}
                            />

                            {/* Configuration */}
                            <div className="space-y-4">
                                <label className="font-medium text-[#757575]">Configuration</label>
                                <div className="space-y-4 rounded-lg border border-gray-200 p-4">
                                    <Controller
                                        name="configuration.api_mode"
                                        control={control}
                                        render={({ field }) => (
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-[#757575]">
                                                    API Mode
                                                </label>
                                                <select
                                                    {...field}
                                                    className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                                >
                                                    <option value="production">Production</option>
                                                    <option value="sandbox">Sandbox</option>
                                                </select>
                                            </div>
                                        )}
                                    />

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <Controller
                                            name="configuration.required_fields"
                                            control={control}
                                            render={({ field }) => (
                                                <RHFTagsSelect
                                                    name="configuration.required_fields"
                                                    label="Required Fields"
                                                    options={[
                                                        { label: 'API Key', value: 'api_key' },
                                                        {
                                                            label: 'Secret Key',
                                                            value: 'secret_key',
                                                        },
                                                        {
                                                            label: 'Merchant ID',
                                                            value: 'merchant_id',
                                                        },
                                                    ]}
                                                    placeholder="Select required fields"
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                />
                                            )}
                                        />
                                        <Controller
                                            name="configuration.optional_fields"
                                            control={control}
                                            render={({ field }) => (
                                                <RHFTagsSelect
                                                    name="configuration.optional_fields"
                                                    label="Optional Fields"
                                                    options={[
                                                        {
                                                            label: 'Webhook Secret',
                                                            value: 'webhook_secret',
                                                        },
                                                        {
                                                            label: 'Statement Descriptor',
                                                            value: 'statement_descriptor',
                                                        },
                                                    ]}
                                                    placeholder="Select optional fields"
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    {mode === 'edit' && (
                                        <div className="pt-2">
                                            <Controller
                                                name="configuration.webhook_enabled"
                                                control={control}
                                                render={({ field: { value, onChange } }) => (
                                                    <label className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={value}
                                                            onChange={(e) =>
                                                                onChange(e.target.checked)
                                                            }
                                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                        />
                                                        <span className="text-sm text-gray-700">
                                                            Webhook
                                                        </span>
                                                    </label>
                                                )}
                                            />
                                        </div>
                                    )}

                                    {mode === 'add' && (
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-[#757575]">
                                                    Description
                                                </label>
                                                <textarea
                                                    placeholder="Enter description"
                                                    className="h-20 w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                                />
                                            </div>
                                            <div className="flex flex-col">
                                                <Controller
                                                    name="configuration.webhook_enabled"
                                                    control={control}
                                                    render={({ field: { value, onChange } }) => (
                                                        <label className="flex items-center gap-2">
                                                            <input
                                                                type="checkbox"
                                                                checked={value}
                                                                onChange={(e) =>
                                                                    onChange(e.target.checked)
                                                                }
                                                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                            />
                                                            <span className="text-sm text-gray-700">
                                                                Webhook
                                                            </span>
                                                        </label>
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <Controller
                                name="limits"
                                control={control}
                                render={({ field }) => <LimitsFormGroup {...field} />}
                            />
                        </div>

                        {error && <div className="mb-4 text-sm text-red-500">{error}</div>}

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
                                disabled={loading}
                                className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </form>
                </div>
            </ModalWrapper>

            <ConfirmDialog
                open={showEditConfirm}
                onConfirm={handleConfirmEdit}
                onCancel={handleCancelEdit}
                message="Are you sure you want to make changes to this live gateway?"
            />
        </>
    );
}
