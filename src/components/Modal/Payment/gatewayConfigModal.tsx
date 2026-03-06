'use client';

import React, { useCallback, useState, useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setLoading,
    setError,
} from '@/lib/store/slices/modalSlices/Payment/gatewayConfigModalSlice';
import { updateGatewayConfig } from '@/lib/store/slices/tableSlices/Payment/gatewayConfigTableSlice';
import { RootState } from '@/lib/store';
import { configureGateway, fetchGatewayDetails } from '@/data/api/Payment/gatewayConfigTable';
import {
    GatewayWithConfig,
    ConfigureGatewayParams,
    PaymentGatewayDetail,
    parseCommaSeparatedFields,
    parseFieldDescriptions,
} from '@/types/paymentTypes';
import { RHFTagsSelect } from '@/components/HookForms/FormFields/RHFTagsSelect';

interface CurrencyLimit {
    currency: string;
    min_amount: number;
    max_amount: number;
}

interface ConfigModalFormValues {
    is_enabled: boolean;
    credentials: Record<string, string>;
    limits: CurrencyLimit[];
    display_order: number;
    selected_options: string[];
}

interface CredentialField {
    key: string;
    label: string;
    placeholder: string;
    required: boolean;
}

const LimitsFormGroup = ({
    value,
    onChange,
}: {
    value: CurrencyLimit[];
    onChange: (value: CurrencyLimit[]) => void;
}) => {
    const limits = value || [];

    const handleLimitChange = (
        index: number,
        field: 'min_amount' | 'max_amount',
        newValue: number,
    ) => {
        const updatedLimits = [...limits];
        updatedLimits[index] = {
            ...updatedLimits[index],
            [field]: newValue,
        };
        onChange(updatedLimits);
    };

    if (limits.length === 0) {
        return (
            <div className="space-y-4">
                <label className="block font-medium text-[#757575]">Transaction Limits</label>
                <p className="text-sm text-gray-400">No currencies configured for this gateway.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <label className="block font-medium text-[#757575]">Transaction Limits</label>

            {/* Header Row */}
            <div className="flex gap-4">
                <div className="w-[100px]">
                    <label className="block text-sm font-medium text-[#757575]">Currency</label>
                </div>
                <div className="flex-1">
                    <label className="block text-sm font-medium text-[#757575]">Min Amount</label>
                </div>
                <div className="flex-1">
                    <label className="block text-sm font-medium text-[#757575]">Max Amount</label>
                </div>
            </div>

            {/* Currency Rows */}
            {limits.map((limit, index) => (
                <div key={limit.currency} className="flex gap-4">
                    {/* Currency Box */}
                    <div className="w-[100px]">
                        <div className="flex h-[40px] items-center justify-center rounded-[6px] border border-[#EEE] bg-[#FAFAFA] px-[13px]">
                            <span className="text-sm font-medium text-gray-700">
                                {limit.currency}
                            </span>
                        </div>
                    </div>

                    {/* Min Amount Input */}
                    <div className="flex-1">
                        <input
                            type="number"
                            placeholder="Min Amount"
                            value={limit.min_amount || ''}
                            onChange={(e) =>
                                handleLimitChange(index, 'min_amount', Number(e.target.value))
                            }
                            className="h-[40px] w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                        />
                    </div>

                    {/* Max Amount Input */}
                    <div className="flex-1">
                        <input
                            type="number"
                            placeholder="Max Amount"
                            value={limit.max_amount || ''}
                            onChange={(e) =>
                                handleLimitChange(index, 'max_amount', Number(e.target.value))
                            }
                            className="h-[40px] w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                        />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default function GatewayConfigModal() {
    const dispatch = useDispatch();
    const [showConfirm, setShowConfirm] = useState(false);
    const [pendingFormValues, setPendingFormValues] = useState<ConfigModalFormValues | null>(null);
    const [gatewayDetails, setGatewayDetails] = useState<PaymentGatewayDetail | null>(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const { isOpen, isDirty, gatewayConfig, gatewayId, loading, error } = useSelector(
        (state: RootState) => state.gatewayConfigModal,
    );

    // Fetch gateway details when modal opens
    useEffect(() => {
        if (isOpen && gatewayId) {
            setDetailsLoading(true);
            fetchGatewayDetails(gatewayId)
                .then((details) => {
                    setGatewayDetails(details);
                })
                .catch((err) => {
                    console.error('Failed to fetch gateway details:', err);
                })
                .finally(() => {
                    setDetailsLoading(false);
                });
        } else {
            setGatewayDetails(null);
        }
    }, [isOpen, gatewayId]);

    const getPaymentOptions = useCallback(() => {
        if (gatewayDetails?.payment_options) {
            return gatewayDetails.payment_options.map((opt) => ({
                value: opt.option_id,
                label: opt.display_name,
            }));
        }
        return [];
    }, [gatewayDetails]);

    // Parse credential fields from gateway details or gatewayConfig
    // Backend now returns required_fields as comma-separated string directly on gateway object
    const credentialFields = useMemo((): CredentialField[] => {
        // Try to get required_fields from multiple sources
        let requiredFieldsArray: string[] = [];
        let optionalFieldsArray: string[] = [];
        let fieldDescriptionsObj: Record<string, string> = {};

        // Source 1: gatewayDetails (from GET /payment/gateways)
        if (gatewayDetails) {
            // Check if it's the new flat format (comma-separated string)
            if (typeof gatewayDetails.required_fields === 'string') {
                requiredFieldsArray = parseCommaSeparatedFields(gatewayDetails.required_fields);
            }
            // Check if it's the old nested format
            else if (gatewayDetails.configuration?.required_fields) {
                requiredFieldsArray = gatewayDetails.configuration.required_fields;
            }

            // Optional fields
            if (typeof gatewayDetails.optional_fields === 'string') {
                optionalFieldsArray = parseCommaSeparatedFields(gatewayDetails.optional_fields);
            } else if (gatewayDetails.configuration?.optional_fields) {
                optionalFieldsArray = gatewayDetails.configuration.optional_fields;
            }

            // Field descriptions
            if (typeof gatewayDetails.field_descriptions === 'string') {
                fieldDescriptionsObj = parseFieldDescriptions(gatewayDetails.field_descriptions);
            } else if (gatewayDetails.configuration?.field_descriptions) {
                fieldDescriptionsObj = gatewayDetails.configuration.field_descriptions;
            }
        }

        // Source 2: gatewayConfig (from GET /payment/gateway-configs)
        if (requiredFieldsArray.length === 0 && gatewayConfig) {
            if (typeof gatewayConfig.required_fields === 'string') {
                requiredFieldsArray = parseCommaSeparatedFields(gatewayConfig.required_fields);
            }

            if (typeof gatewayConfig.optional_fields === 'string') {
                optionalFieldsArray = parseCommaSeparatedFields(gatewayConfig.optional_fields);
            }

            if (typeof gatewayConfig.field_descriptions === 'string') {
                fieldDescriptionsObj = parseFieldDescriptions(gatewayConfig.field_descriptions);
            }
        }

        // If still no required fields and not loading, use fallback
        if (requiredFieldsArray.length === 0) {
            if (detailsLoading) return [];

            // Fallback for unknown providers
            return [
                { key: 'api_key', label: 'API Key', placeholder: 'Enter API key', required: true },
                {
                    key: 'secret_key',
                    label: 'Secret Key',
                    placeholder: 'Enter secret key',
                    required: true,
                },
            ];
        }

        const fields: CredentialField[] = [];

        const formatLabel = (key: string): string => {
            return key
                .split('_')
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        };

        requiredFieldsArray.forEach((fieldKey: string) => {
            fields.push({
                key: fieldKey,
                label: formatLabel(fieldKey),
                placeholder:
                    fieldDescriptionsObj[fieldKey] ||
                    `Enter ${formatLabel(fieldKey).toLowerCase()}`,
                required: true,
            });
        });

        optionalFieldsArray.forEach((fieldKey: string) => {
            fields.push({
                key: fieldKey,
                label: formatLabel(fieldKey),
                placeholder:
                    fieldDescriptionsObj[fieldKey] ||
                    `Enter ${formatLabel(fieldKey).toLowerCase()} (optional)`,
                required: false,
            });
        });

        return fields;
    }, [gatewayDetails, gatewayConfig, detailsLoading]);

    const isExistingConfig = !!gatewayConfig?.tenant_config;

    const validationSchema: Yup.ObjectSchema<ConfigModalFormValues> = Yup.object({
        is_enabled: Yup.boolean().required(),
        credentials: Yup.lazy(() => {
            if (isExistingConfig) {
                return Yup.object().test(
                    'credentials-if-changed',
                    'All credential fields must be filled if updating credentials',
                    function (credentials: Record<string, string>) {
                        if (!credentials) return true;

                        const hasChanges = Object.values(credentials).some(
                            (value: string) =>
                                value && value !== '••••••••••••' && value.trim().length > 0,
                        );

                        if (hasChanges) {
                            return credentialFields.every((field: CredentialField) => {
                                const value = credentials[field.key];
                                return value && value !== '••••••••••••' && value.trim().length > 0;
                            });
                        }

                        return true;
                    },
                );
            } else {
                return Yup.object().test(
                    'all-credentials-required',
                    'All credential fields are required for new configurations',
                    function (credentials: Record<string, string>) {
                        if (!credentials) return false;

                        return credentialFields.every((field: CredentialField) => {
                            const value = credentials[field.key];
                            return value && value.trim().length > 0;
                        });
                    },
                );
            }
        }),
        limits: Yup.array()
            .of(
                Yup.object({
                    currency: Yup.string().required(),
                    min_amount: Yup.number()
                        .min(0, 'Must be positive')
                        .required('Min amount is required'),
                    max_amount: Yup.number()
                        .min(0, 'Must be positive')
                        .test('is-greater', 'Max must be greater than min', function (value) {
                            const { min_amount } = this.parent;
                            return !min_amount || !value || value > min_amount;
                        })
                        .required('Max amount is required'),
                }),
            )
            .required(),
        display_order: Yup.number()
            .min(0, 'Display order must be non-negative')
            .required('Display order is required'),
        selected_options: Yup.array().of(Yup.string().required()).required(),
    });

    const defaultValues = useMemo((): ConfigModalFormValues => {
        // Get limits from gateway_limits (from gatewayDetails or gatewayConfig)
        const gatewayLimits = gatewayDetails?.gateway_limits || gatewayConfig?.gateway_limits || [];
        const currencies = gatewayConfig?.currencies || [];

        // Build limits array from existing gateway_limits or create defaults for each currency
        let limitsArray: CurrencyLimit[] = [];

        if (gatewayLimits.length > 0) {
            limitsArray = gatewayLimits.map((limit) => ({
                currency: limit.currency || 'USD',
                min_amount: limit.min_amount || 0,
                max_amount: limit.max_amount || 0,
            }));
        } else if (currencies.length > 0) {
            limitsArray = currencies.map((currency) => ({
                currency,
                min_amount: 0,
                max_amount: 0,
            }));
        } else {
            limitsArray = [{ currency: 'USD', min_amount: 0, max_amount: 0 }];
        }

        return {
            is_enabled: gatewayConfig?.tenant_config?.is_enabled || false,
            credentials: credentialFields.reduce(
                (acc, field) => {
                    acc[field.key] = gatewayConfig?.tenant_config?.credentials_configured
                        ? '••••••••••••'
                        : '';
                    return acc;
                },
                {} as Record<string, string>,
            ),
            limits: limitsArray,
            display_order: gatewayConfig?.tenant_config?.display_order || 1,
            selected_options: [],
        };
    }, [gatewayConfig, gatewayDetails, credentialFields]);

    const {
        control,
        handleSubmit,
        formState: { errors, isDirty: formIsDirty },
        reset,
    } = useForm<ConfigModalFormValues>({
        resolver: yupResolver(validationSchema),
        defaultValues,
        mode: 'onChange',
    });

    // Reset form when defaultValues change (after gateway details load)
    useEffect(() => {
        if (isOpen) {
            reset(defaultValues);
        }
    }, [isOpen, reset, defaultValues]);

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    const onSubmit: SubmitHandler<ConfigModalFormValues> = async (values) => {
        setPendingFormValues(values);
        setShowConfirm(true);
    };

    const handleConfirmSubmit = async () => {
        setShowConfirm(false);
        if (pendingFormValues) {
            await processSubmit(pendingFormValues);
            setPendingFormValues(null);
        }
    };

    const handleCancelSubmit = () => {
        setShowConfirm(false);
        setPendingFormValues(null);
    };

    const processSubmit = useCallback(
        async (values: ConfigModalFormValues) => {
            if (!gatewayId || !gatewayConfig) {
                dispatch(setError('Missing required data'));
                return;
            }

            dispatch(setLoading(true));
            dispatch(setError(null));

            try {
                // Validate each currency's limits
                for (const limit of values.limits) {
                    if (limit.min_amount >= limit.max_amount) {
                        dispatch(
                            setError(
                                `Min amount must be less than max amount for ${limit.currency}`,
                            ),
                        );
                        return;
                    }
                }

                // Get required field keys only (not optional)
                const requiredFieldKeys = credentialFields
                    .filter((field) => field.required)
                    .map((field) => field.key);

                // Filter credentials: only required fields that were changed
                const filteredCredentials: Record<string, string> = {};
                Object.entries(values.credentials).forEach(([key, value]) => {
                    // Only include credentials that were actually changed AND are required
                    if (
                        value &&
                        value !== '••••••••••••' &&
                        value.trim().length > 0 &&
                        requiredFieldKeys.includes(key)
                    ) {
                        filteredCredentials[key] = value;
                    }
                });

                // For new configs, credentials are required
                // For existing configs, only send if changed
                const isNewConfig = !gatewayConfig.tenant_config;

                if (isNewConfig && Object.keys(filteredCredentials).length === 0) {
                    dispatch(setError('Credentials are required for new configurations'));
                    return;
                }

                // Build limits array from form values
                const limitsArray = values.limits.map((limit) => ({
                    currency: limit.currency,
                    min_amount: Number(limit.min_amount),
                    max_amount: Number(limit.max_amount),
                }));

                // Build payload with flat credentials (not nested in credentials object)
                const configPayload: ConfigureGatewayParams = {
                    is_enabled: values.is_enabled,
                    // Spread credentials as top-level properties
                    ...filteredCredentials,
                    limits: limitsArray,
                    display_order: Number(values.display_order),
                    ...(values.selected_options.length > 0 && {
                        selected_options: values.selected_options,
                    }),
                };

                await configureGateway(gatewayId, configPayload);

                const updatedConfig: GatewayWithConfig = {
                    ...gatewayConfig,
                    tenant_config: {
                        config_id: gatewayConfig.tenant_config?.config_id || `cfg-${Date.now()}`,
                        is_enabled: values.is_enabled,
                        credentials_configured: true,
                        limits: limitsArray[0]
                            ? {
                                  min_amount: limitsArray[0].min_amount,
                                  max_amount: limitsArray[0].max_amount,
                              }
                            : undefined,
                        display_order: Number(values.display_order),
                        last_updated: Math.floor(Date.now() / 1000),
                    },
                };

                dispatch(updateGatewayConfig(updatedConfig));
                toast.success('Gateway configured successfully!');

                dispatch(setIsDirty(false));
                dispatch(closeModal());
            } catch (error) {
                console.error('Gateway configuration failed:', error);
                const errorMessage =
                    error instanceof Error ? error.message : 'Failed to configure gateway';
                dispatch(setError(errorMessage));
                toast.error(errorMessage);
            } finally {
                dispatch(setLoading(false));
            }
        },
        [dispatch, gatewayId, gatewayConfig, credentialFields],
    );

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('gatewayConfigModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    if (!gatewayConfig) {
        return null;
    }

    const paymentOptions = getPaymentOptions();

    return (
        <>
            <ModalWrapper
                isOpen={isOpen}
                onClose={handleClose}
                addClass="max-w-[800px] max-h-[90vh] overflow-y-auto"
                closeButton={false}
            >
                <div className="flex flex-col gap-5">
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-[16px] font-medium text-[#212121]">
                                {gatewayConfig?.tenant_config
                                    ? 'Edit Configured Gateway'
                                    : 'Configure Gateway'}
                            </h2>
                            <button type="button" onClick={handleClose}>
                                <X className="h-5 w-5 text-gray-500 hover:text-black" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Gateway Info - Read Only */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="font-medium text-[#757575]">
                                        Gateway Name
                                    </label>
                                    <input
                                        type="text"
                                        value={gatewayConfig.gateway_name}
                                        readOnly
                                        disabled
                                        className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="font-medium text-[#757575]">
                                        Gateway Code
                                    </label>
                                    <input
                                        type="text"
                                        value={gatewayConfig.gateway_code}
                                        readOnly
                                        disabled
                                        className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="font-medium text-[#757575]">Provider</label>
                                    <input
                                        type="text"
                                        value={
                                            gatewayConfig.provider.charAt(0).toUpperCase() +
                                            gatewayConfig.provider.slice(1)
                                        }
                                        readOnly
                                        disabled
                                        className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="font-medium text-[#757575]">Type</label>
                                    <input
                                        type="text"
                                        value={
                                            gatewayConfig.type.charAt(0).toUpperCase() +
                                            gatewayConfig.type.slice(1)
                                        }
                                        readOnly
                                        disabled
                                        className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="font-medium text-[#757575]">Flow Type</label>
                                    <input
                                        type="text"
                                        value={gatewayConfig.flow_type || '-'}
                                        readOnly
                                        disabled
                                        className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                    />
                                </div>
                                <div></div>
                            </div>

                            <hr className="border-gray-200" />

                            {/* Credentials Section */}
                            <div>
                                <label className="mb-[10px] block font-medium text-[#757575]">
                                    Credentials
                                </label>
                                {detailsLoading ? (
                                    <div className="flex items-center gap-2 text-gray-500">
                                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
                                        <span>Loading credential fields...</span>
                                    </div>
                                ) : credentialFields.length === 0 ? (
                                    <div className="text-gray-500">
                                        No credential fields available for this gateway.
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        {credentialFields.map((field) => (
                                            <Controller
                                                key={field.key}
                                                name={`credentials.${field.key}`}
                                                control={control}
                                                render={({ field: fieldProps, fieldState }) => (
                                                    <div className="space-y-2">
                                                        <label className="block text-sm font-medium text-[#757575]">
                                                            {field.label}
                                                            {field.required && (
                                                                <span className="text-red-500">
                                                                    {' '}
                                                                    *
                                                                </span>
                                                            )}
                                                        </label>
                                                        <input
                                                            value={
                                                                (fieldProps.value as string) || ''
                                                            }
                                                            onChange={fieldProps.onChange}
                                                            onBlur={fieldProps.onBlur}
                                                            name={fieldProps.name}
                                                            ref={fieldProps.ref}
                                                            type={
                                                                field.key.includes('secret') ||
                                                                field.key.includes('key')
                                                                    ? 'password'
                                                                    : 'text'
                                                            }
                                                            placeholder={field.placeholder}
                                                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                                        />
                                                        {fieldState.error && (
                                                            <p className="text-xs text-red-500">
                                                                {fieldState.error.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            />
                                        ))}
                                    </div>
                                )}
                                {errors.credentials &&
                                    typeof errors.credentials.message === 'string' && (
                                        <p className="mt-2 text-xs text-red-500">
                                            {errors.credentials.message}
                                        </p>
                                    )}
                            </div>

                            <hr className="border-gray-200" />

                            {/* Limits Section */}
                            <Controller
                                name="limits"
                                control={control}
                                render={({ field }) => <LimitsFormGroup {...field} />}
                            />
                            {errors.limits && typeof errors.limits.message === 'string' && (
                                <p className="text-xs text-red-500">{errors.limits.message}</p>
                            )}

                            <hr className="border-gray-200" />

                            {/* Operation Settings Section */}
                            <div>
                                <label className="mb-[10px] block font-medium text-[#757575]">
                                    Operation Settings
                                </label>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <Controller
                                        name="is_enabled"
                                        control={control}
                                        render={({ field: { value, onChange } }) => (
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-[#757575]">
                                                    Enable Gateway
                                                </label>
                                                <div className="pt-1">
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
                                                </div>
                                            </div>
                                        )}
                                    />

                                    <Controller
                                        name="display_order"
                                        control={control}
                                        render={({ field }) => (
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-[#757575]">
                                                    Display Order
                                                </label>
                                                <input
                                                    {...field}
                                                    type="number"
                                                    placeholder="Enter display order"
                                                    className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                                />
                                                {errors.display_order && (
                                                    <p className="text-xs text-red-500">
                                                        {errors.display_order.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    />

                                    {paymentOptions.length > 0 && (
                                        <Controller
                                            name="selected_options"
                                            control={control}
                                            render={({ field }) => (
                                                <div className="space-y-2">
                                                    <label className="block text-sm font-medium text-[#757575]">
                                                        Select Options
                                                    </label>
                                                    <RHFTagsSelect
                                                        name="selected_options"
                                                        label=""
                                                        options={paymentOptions}
                                                        placeholder="Select payment options..."
                                                        value={field.value}
                                                        onChange={field.onChange}
                                                    />
                                                </div>
                                            )}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        {error && <div className="mt-4 text-sm text-red-500">{error}</div>}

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
                                disabled={loading || detailsLoading}
                                className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </form>
                </div>
            </ModalWrapper>

            <ConfirmDialog
                open={showConfirm}
                onConfirm={handleConfirmSubmit}
                onCancel={handleCancelSubmit}
                message="Are you sure you want to configure this gateway?"
            />
        </>
    );
}
