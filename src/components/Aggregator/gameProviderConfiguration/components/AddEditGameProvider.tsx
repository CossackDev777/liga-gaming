'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useForm, FormProvider, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { Label } from '@/components/ui/label';
import {
    fetchGameProviderInit,
    fetchGameProviderById,
    createGameProvider,
    updateGameProvider,
    testProviderConnection,
    GameProviderInitResponse,
} from '@/data/api/Aggregator/gameProviderApi';
import { InitCredential } from '@/types/gameProviderTypes';
import {
    openModal as openConfirmModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    backToList,
    setIsDirty,
} from '@/lib/store/slices/modalSlices/Aggregator/gameProviderFormSlice';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Form values type
interface CurrencyCredentialFormValues {
    id: string;
    currency: string;
    base_url: string;
    api_key: string;
    secret_key: string;
}

interface AddEditGameProviderFormValues {
    aggregator_id: string;
    provider_name: string;
    is_active: boolean;
    credentials: CurrencyCredentialFormValues[];
}

interface AddEditGameProviderProps {
    mode: 'add' | 'edit';
    providerId?: string;
}

// Validation schema
const validationSchema = Yup.object({
    aggregator_id: Yup.string().required('Aggregator Name is required'),
    provider_name: Yup.string().required('Provider Name is required'),
    is_active: Yup.boolean().required(),
    credentials: Yup.array()
        .of(
            Yup.object({
                id: Yup.string().required(),
                currency: Yup.string().required(),
                base_url: Yup.string().required('Base URL is required'),
                api_key: Yup.string().required('API Key is required'),
                secret_key: Yup.string().required('Secret Key is required'),
            }),
        )
        .required(),
});

export default function AddEditGameProvider({ mode, providerId }: AddEditGameProviderProps) {
    const dispatch = useDispatch();
    const isEditMode = mode === 'edit';

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testingIndex, setTestingIndex] = useState<number | null>(null);
    const [initData, setInitData] = useState<GameProviderInitResponse | null>(null);
    const [, setFilteredCredentials] = useState<InitCredential[]>([]);

    // Track which fields have been focused in edit mode (for credential masking)
    const [focusedFields, setFocusedFields] = useState<Record<string, boolean>>({});

    const methods = useForm<AddEditGameProviderFormValues>({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            aggregator_id: '',
            provider_name: '',
            is_active: true,
            credentials: [],
        },
        mode: 'onChange',
    });

    const {
        handleSubmit,
        control,
        reset,
        watch,
        setValue,
        formState: { isDirty },
    } = methods;

    const watchedAggregatorId = watch('aggregator_id');
    const credentials = watch('credentials');

    // Filter credentials when aggregator changes
    useEffect(() => {
        if (initData && watchedAggregatorId) {
            const filtered = initData.credentials.filter(
                (cred) => cred.aggregator_id === watchedAggregatorId,
            );
            setFilteredCredentials(filtered);

            // Update form credentials
            const formCredentials = filtered.map((cred) => ({
                id: cred.id,
                currency: cred.currency,
                base_url: cred.api_endpoint || '',
                api_key: isEditMode ? '••••••••' : '',
                secret_key: isEditMode ? '••••••••' : '',
            }));
            setValue('credentials', formCredentials);
        }
    }, [watchedAggregatorId, initData, isEditMode, setValue]);

    // Sync isDirty to Redux for confirmCloseModal
    useEffect(() => {
        dispatch(setIsDirty(isDirty));
    }, [isDirty, dispatch]);

    // Load init data and existing provider (for edit mode)
    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            try {
                const init = await fetchGameProviderInit();
                setInitData(init);

                if (isEditMode && providerId) {
                    const provider = await fetchGameProviderById(providerId);

                    // Filter credentials for this provider's aggregator
                    const filtered = init.credentials.filter(
                        (cred) => cred.aggregator_id === provider.aggregator_id,
                    );
                    setFilteredCredentials(filtered);

                    // Pre-populate form with existing data
                    reset({
                        aggregator_id: provider.aggregator_id || '',
                        provider_name: provider.provider_name,
                        is_active: provider.is_active,
                        credentials: filtered.map((cred) => ({
                            id: cred.id,
                            currency: cred.currency,
                            base_url: cred.api_endpoint || '',
                            api_key: '••••••••',
                            secret_key: '••••••••',
                        })),
                    });
                }
            } catch (error) {
                console.error('Failed to load data:', error);
                toast.error('Failed to load data');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [isEditMode, providerId, reset]);

    // Handle credential field focus (for edit mode masking - AC4)
    const handleCredentialFieldFocus = (index: number, field: 'api_key' | 'secret_key') => {
        const fieldKey = `${index}-${field}`;
        if (isEditMode && !focusedFields[fieldKey]) {
            setFocusedFields((prev) => ({ ...prev, [fieldKey]: true }));
            setValue(`credentials.${index}.${field}`, '');
        }
    };

    // Test connection handler (AC5, AC6)
    const handleTestConnection = useCallback(
        async (index: number) => {
            const cred = credentials[index];
            if (!cred.base_url || !cred.api_key || !cred.secret_key) {
                toast.error('Please fill in all credential fields before testing');
                return;
            }

            // Don't test if still using masked values
            if (cred.api_key === '••••••••' || cred.secret_key === '••••••••') {
                toast.error('Please enter new credentials before testing');
                return;
            }

            setTestingIndex(index);
            try {
                const result = await testProviderConnection({
                    base_url: cred.base_url,
                    api_key: cred.api_key,
                    secret_key: cred.secret_key,
                });

                if (result.success) {
                    toast.success(`Connection successful (${result.response_time_ms}ms)`);
                } else {
                    toast.error(result.message || 'Connection failed');
                }
            } catch {
                toast.error('Connection test failed');
            } finally {
                setTestingIndex(null);
            }
        },
        [credentials],
    );

    // Save handler (AC6 for Add, AC7 for Edit)
    const onSubmit = async (values: AddEditGameProviderFormValues) => {
        // Validate credentials don't have masked values
        const hasMaskedValues = values.credentials.some(
            (cred) => cred.api_key === '••••••••' || cred.secret_key === '••••••••',
        );
        if (hasMaskedValues) {
            toast.error('Please update all credential fields');
            return;
        }

        setSaving(true);
        try {
            if (isEditMode && providerId) {
                await updateGameProvider(providerId, {
                    provider_name: values.provider_name,
                    status: values.is_active ? 'ACTIVE' : 'INACTIVE',
                    credentials: values.credentials.map((cred) => ({
                        id: cred.id,
                        currency_code: cred.currency,
                        base_url: cred.base_url,
                        api_key: cred.api_key,
                        secret_key: cred.secret_key,
                    })),
                });
                toast.success(`Provider '${values.provider_name}' has been updated successfully.`);
            } else {
                await createGameProvider({
                    provider_name: values.provider_name,
                    aggregator_id: values.aggregator_id,
                    is_active: values.is_active,
                    credentials: values.credentials.map((cred) => ({
                        id: cred.id,
                        api_key: cred.api_key,
                        secret_key: cred.secret_key,
                    })),
                });
                toast.success('Provider has been created successfully.');
            }

            dispatch(backToList());
        } catch (error) {
            console.error('Failed to save provider:', error);
            toast.error('Failed to save provider');
        } finally {
            setSaving(false);
        }
    };

    // Discard handler (AC7 for Add, AC10 for Edit)
    const handleDiscard = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('gameProviderForm'));
            dispatch(openConfirmModal());
        } else {
            dispatch(backToList());
        }
    };

    // Dropdown options
    const aggregatorOptions =
        initData?.aggregators.map((agg) => ({
            label: agg.label,
            value: agg.value,
        })) || [];

    // Filter provider options based on selected aggregator
    const providerOptions =
        initData?.game_providers
            .filter((prov) => !watchedAggregatorId || prov.aggregator_id === watchedAggregatorId)
            .map((prov) => ({
                label: prov.label,
                value: prov.value,
            })) || [];

    if (loading) {
        return (
            <div className="w-full">
                <div className="px-8 py-2">
                    <div className="flex h-64 items-center justify-center">
                        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                        <p className="ml-2 text-gray-600">Loading...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div className="px-8 py-2">
                <div className="mt-4 flex-shrink-0 space-y-4">
                    {/* Back Button */}
                    <div>
                        <Button
                            variant="ghost"
                            onClick={handleDiscard}
                            className="flex h-auto items-center gap-2 p-0 text-gray-600 hover:text-gray-900"
                        >
                            <ArrowLeft size={20} />
                            Back
                        </Button>
                    </div>

                    {/* Title */}
                    <div className="flex items-center justify-between">
                        <h1 className="text-xl font-semibold text-[#212121]">
                            {isEditMode ? 'Edit Provider' : 'Add Provider'}
                        </h1>
                    </div>

                    {/* Form Container */}
                    <FormProvider {...methods}>
                        <form onSubmit={handleSubmit(onSubmit)}>
                            <div className="flex w-full flex-col items-end gap-5 rounded-[20px] bg-white p-6 shadow-[0_2px_60px_0_rgba(0,0,0,0.04)]">
                                {/* Top Fields Row */}
                                <div className="flex w-full items-start gap-[44px]">
                                    {/* Aggregator Name */}
                                    <div className="flex-1">
                                        <SelectFormGroup
                                            name="aggregator_id"
                                            label="Aggregator Name"
                                            options={aggregatorOptions}
                                            placeholder="Select Aggregator"
                                            required
                                        />
                                    </div>

                                    {/* Provider Name */}
                                    <div className="flex-1">
                                        <SelectFormGroup
                                            name="provider_name"
                                            label="Provider Name"
                                            options={providerOptions}
                                            placeholder="Select Provider"
                                            required
                                        />
                                    </div>

                                    {/* Status Toggle */}
                                    <div className="flex-1 space-y-2">
                                        <Label className="text-sm font-medium text-[#757575]">
                                            Status
                                        </Label>
                                        <div className="pt-2">
                                            <Controller
                                                name="is_active"
                                                control={control}
                                                render={({ field: { value, onChange } }) => (
                                                    <ToggleSwitch
                                                        enabled={value}
                                                        onChange={onChange}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Divider - 12px margin + 20px gap = 32px spacing */}
                                <div className="my-3 h-px w-full bg-[#E0E0E0]" />

                                {/* Master Connection Configuration Section */}
                                <div className="w-full">
                                    <h2 className="mb-5 text-[19px] font-medium text-[#212121]">
                                        Master Connection Configuration
                                    </h2>

                                    {/* Currency Credential Cards */}
                                    <div className="flex flex-col gap-4">
                                        {credentials.map((credential, index) => (
                                            <div
                                                key={credential.id}
                                                className="flex items-center justify-between gap-4 self-stretch rounded-xl border border-[#E0E0E0] bg-white p-3"
                                            >
                                                <div className="flex flex-1 items-center gap-4">
                                                    {/* Currency Code */}
                                                    <div className="w-[120px] space-y-2">
                                                        <Label className="text-sm font-medium text-[#757575]">
                                                            Currency Code
                                                            <span className="text-red-500">*</span>
                                                        </Label>
                                                        <input
                                                            type="text"
                                                            value={credential.currency}
                                                            disabled
                                                            className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-sm text-gray-500"
                                                        />
                                                    </div>

                                                    {/* Base URL */}
                                                    <div className="flex-[2] space-y-2">
                                                        <Label className="text-sm font-medium text-[#757575]">
                                                            Base URL
                                                            <span className="text-red-500">*</span>
                                                        </Label>
                                                        <Controller
                                                            name={`credentials.${index}.base_url`}
                                                            control={control}
                                                            render={({ field, fieldState }) => (
                                                                <>
                                                                    <input
                                                                        {...field}
                                                                        type="text"
                                                                        placeholder="https://api.provider.com/v1"
                                                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-sm text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                                                    />
                                                                    {fieldState.error && (
                                                                        <p className="text-xs text-red-500">
                                                                            {
                                                                                fieldState.error
                                                                                    .message
                                                                            }
                                                                        </p>
                                                                    )}
                                                                </>
                                                            )}
                                                        />
                                                    </div>

                                                    {/* API Key */}
                                                    <div className="flex-1 space-y-2">
                                                        <Label className="text-sm font-medium text-[#757575]">
                                                            API Key
                                                            <span className="text-red-500">*</span>
                                                        </Label>
                                                        <Controller
                                                            name={`credentials.${index}.api_key`}
                                                            control={control}
                                                            render={({ field, fieldState }) => (
                                                                <>
                                                                    <input
                                                                        {...field}
                                                                        type="text"
                                                                        placeholder="Enter API Key"
                                                                        onFocus={() =>
                                                                            handleCredentialFieldFocus(
                                                                                index,
                                                                                'api_key',
                                                                            )
                                                                        }
                                                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-sm text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                                                    />
                                                                    {fieldState.error && (
                                                                        <p className="text-xs text-red-500">
                                                                            {
                                                                                fieldState.error
                                                                                    .message
                                                                            }
                                                                        </p>
                                                                    )}
                                                                </>
                                                            )}
                                                        />
                                                    </div>

                                                    {/* Secret Key */}
                                                    <div className="flex-1 space-y-2">
                                                        <Label className="text-sm font-medium text-[#757575]">
                                                            Secret Key
                                                            <span className="text-red-500">*</span>
                                                        </Label>
                                                        <Controller
                                                            name={`credentials.${index}.secret_key`}
                                                            control={control}
                                                            render={({ field, fieldState }) => (
                                                                <>
                                                                    <input
                                                                        {...field}
                                                                        type="text"
                                                                        placeholder="Enter Secret Key"
                                                                        onFocus={() =>
                                                                            handleCredentialFieldFocus(
                                                                                index,
                                                                                'secret_key',
                                                                            )
                                                                        }
                                                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-sm text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                                                    />
                                                                    {fieldState.error && (
                                                                        <p className="text-xs text-red-500">
                                                                            {
                                                                                fieldState.error
                                                                                    .message
                                                                            }
                                                                        </p>
                                                                    )}
                                                                </>
                                                            )}
                                                        />
                                                    </div>
                                                </div>

                                                {/* Test Connection Button */}
                                                <button
                                                    type="button"
                                                    onClick={() => handleTestConnection(index)}
                                                    disabled={testingIndex === index}
                                                    className="flex h-[30px] flex-shrink-0 items-center justify-center gap-[10px] rounded-[5px] bg-[#2463EB] px-[30px] text-base font-medium whitespace-nowrap text-[#FAFAFA] transition-colors hover:bg-[#1d4ed8] disabled:opacity-50"
                                                >
                                                    {testingIndex === index
                                                        ? 'Testing...'
                                                        : 'Test Connection'}
                                                </button>
                                            </div>
                                        ))}

                                        {/* Empty state when no aggregator selected */}
                                        {credentials.length === 0 && (
                                            <div className="rounded-xl border border-dashed border-[#E0E0E0] bg-gray-50 p-8 text-center">
                                                <p className="text-sm text-gray-500">
                                                    Select an Aggregator to view currency
                                                    configurations
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Footer Buttons */}
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={handleDiscard}
                                        className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm font-medium text-[#212121] hover:bg-gray-100"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm font-medium text-white hover:bg-[#1d4ed8] disabled:opacity-50"
                                    >
                                        {saving ? 'Saving...' : 'Save'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </FormProvider>
                </div>
            </div>
        </div>
    );
}
