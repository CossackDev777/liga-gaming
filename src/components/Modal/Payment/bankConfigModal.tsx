'use client';

import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { X, Upload } from 'lucide-react';
import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import UrlInputDialog from '@/components/Dialog/URLInputDialog';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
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
} from '@/lib/store/slices/modalSlices/Payment/bankConfigModalSlice';
import { RootState } from '@/lib/store';
import {
    createMerchantAccount,
    updateMerchantAccount,
    uploadMerchantQrImage,
} from '@/data/api/Payment/bankConfigTable';
import { fetchBanks } from '@/data/api/Payment/bankManagementTable';
import {
    CreateMerchantAccountParams,
    UpdateMerchantAccountParams,
    Bank,
} from '@/types/paymentTypes';

interface CurrencyLimit {
    currency: string;
    daily_limit: number;
    monthly_limit: number;
}

interface FormValues {
    bank_id: string;
    bank_code: string;
    account_number: string;
    account_name: string;
    type: 'deposit' | 'withdrawal';
    currencies: string[];
    currency_limits: CurrencyLimit[];
    status: 'active' | 'closed' | 'capped';
    qr_enabled: boolean;
    qr_image_url?: string;
}

interface BankOption {
    label: string;
    value: string;
    code: string;
    currencies: string[];
}

const validationSchema: Yup.ObjectSchema<FormValues> = Yup.object({
    bank_id: Yup.string().required('Bank name is required'),
    bank_code: Yup.string().required('Bank code is required'),
    account_number: Yup.string()
        .required('Account number is required')
        .max(50, 'Account number cannot exceed 50 characters'),
    account_name: Yup.string()
        .required('Account name is required')
        .max(200, 'Account name cannot exceed 200 characters'),
    type: Yup.mixed<'deposit' | 'withdrawal'>()
        .oneOf(['deposit', 'withdrawal'])
        .required('Type is required'),
    currencies: Yup.array().of(Yup.string().required()).min(1).required(),
    currency_limits: Yup.array()
        .of(
            Yup.object({
                currency: Yup.string().required(),
                daily_limit: Yup.number()
                    .required('Daily limit is required')
                    .positive('Daily limit must be greater than 0'),
                monthly_limit: Yup.number()
                    .required('Monthly limit is required')
                    .positive('Monthly limit must be greater than 0')
                    .test(
                        'greater-than-daily',
                        'Monthly limit must be greater than daily limit',
                        function (value) {
                            return value > this.parent.daily_limit;
                        },
                    ),
            }).required(),
        )
        .min(1)
        .required(),
    status: Yup.mixed<'active' | 'closed' | 'capped'>()
        .oneOf(['active', 'closed', 'capped'])
        .required(),
    qr_enabled: Yup.boolean().required(),
    qr_image_url: Yup.string().when('qr_enabled', {
        is: true,
        then: (schema) => schema.required('QR image is required when QR is enabled'),
        otherwise: (schema) => schema.optional(),
    }),
});

interface BankConfigModalProps {
    onSuccess?: () => void;
}

export default function BankConfigModal({ onSuccess }: BankConfigModalProps) {
    const dispatch = useDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showEditConfirm, setShowEditConfirm] = useState(false);
    const [showQrUrlDialog, setShowQrUrlDialog] = useState(false);
    const [qrPreview, setQrPreview] = useState<string | null>(null);
    const [qrFileName, setQrFileName] = useState<string>('');
    const [qrFileSize, setQrFileSize] = useState<string>('');
    const [uploadingQr, setUploadingQr] = useState(false);

    // Bank options state
    const [bankOptions, setBankOptions] = useState<BankOption[]>([]);
    const [banksLoading, setBanksLoading] = useState(false);

    const { isOpen, isDirty, mode, accountData, accountId, tenantId, loading, error } = useSelector(
        (state: RootState) => state.bankConfigModal,
    );

    // Fetch banks when modal opens
    useEffect(() => {
        if (!isOpen) return;

        const loadBanks = async () => {
            setBanksLoading(true);
            try {
                // Fetch all active banks
                const response = await fetchBanks({
                    page: 1,
                    page_size: 100,
                    status: 'ACTIVE',
                });

                // Transform Bank[] to BankOption[]
                const options: BankOption[] = response.banks.map((bank: Bank) => ({
                    label: bank.bank_name,
                    value: bank.bank_id,
                    code: bank.bank_code,
                    currencies:
                        bank.currencies
                            ?.filter((c) => c.status === 'active' || c.status === 'ACTIVE')
                            .map((c) => c.currency) || [],
                }));

                setBankOptions(options);
            } catch (err) {
                console.error('Failed to fetch banks:', err);
                toast.error('Failed to load banks');
            } finally {
                setBanksLoading(false);
            }
        };

        loadBanks();
    }, [isOpen]);

    const defaultValues = useMemo<FormValues>(
        () => ({
            bank_id: '',
            bank_code: '',
            account_number: '',
            account_name: '',
            type: 'deposit',
            currencies: [],
            currency_limits: [],
            status: 'active',
            qr_enabled: false,
            qr_image_url: '',
        }),
        [],
    );

    const methods = useForm<FormValues>({
        resolver: yupResolver(validationSchema),
        defaultValues,
        mode: 'onChange',
    });

    const { handleSubmit, watch, setValue, reset, formState } = methods;

    const watchBankId = watch('bank_id');
    const watchQrEnabled = watch('qr_enabled');
    const watchCurrencies = watch('currencies');
    const watchBankCode = watch('bank_code');
    const watchCurrencyLimits = watch('currency_limits');

    const bankLookupMap = useMemo(() => {
        return new Map(bankOptions.map((bank) => [bank.value, bank]));
    }, [bankOptions]);

    const selectedBank = useMemo(() => {
        return watchBankId ? bankLookupMap.get(watchBankId) : null;
    }, [watchBankId, bankLookupMap]);

    useEffect(() => {
        if (!isOpen) return;

        if (accountData && Object.keys(accountData).length > 0) {
            // Normalize type and status to lowercase (API may return uppercase)
            const normalizedType = (accountData.type?.toLowerCase() || 'deposit') as
                | 'deposit'
                | 'withdrawal';
            const normalizedStatus = (accountData.status?.toLowerCase() || 'active') as
                | 'active'
                | 'closed'
                | 'capped';

            // Try to get currencies from bank if accountData.currency is empty
            let currencies: string[] = accountData.currency ? [accountData.currency] : [];
            let currencyLimits: CurrencyLimit[] = [];

            // If currency is empty, try to look up from bank options
            if (!accountData.currency && accountData.bank_id && bankOptions.length > 0) {
                const bank = bankOptions.find((b) => b.value === accountData.bank_id);
                if (bank && bank.currencies.length > 0) {
                    currencies = bank.currencies;
                    currencyLimits = bank.currencies.map((currency) => ({
                        currency,
                        daily_limit: accountData.daily_limit || 0,
                        monthly_limit: accountData.monthly_limit || 0,
                    }));
                }
            } else if (accountData.currency) {
                currencyLimits = [
                    {
                        currency: accountData.currency,
                        daily_limit: accountData.daily_limit || 0,
                        monthly_limit: accountData.monthly_limit || 0,
                    },
                ];
            }

            reset({
                bank_id: accountData.bank_id || '',
                bank_code: accountData.bank_code || '',
                account_number: accountData.account_number || '',
                account_name: accountData.account_name || '',
                type: normalizedType,
                currencies,
                currency_limits: currencyLimits,
                status: normalizedStatus,
                qr_enabled: accountData.qr_code?.enabled || false,
                qr_image_url: accountData.qr_code?.qr_url || '',
            });

            if (mode === 'edit' && accountData.qr_code?.qr_url) {
                setQrPreview(accountData.qr_code.qr_url);
                const urlParts = accountData.qr_code.qr_url.split('/');
                setQrFileName(urlParts[urlParts.length - 1]);
            }
        } else {
            reset(defaultValues);
            setQrPreview(null);
            setQrFileName('');
            setQrFileSize('');
        }
    }, [isOpen, accountData, mode, reset, defaultValues, bankOptions]);

    // Populate currencies from bank data when editing (since API returns empty currency)
    // This handles the case when bankOptions loads AFTER accountData
    useEffect(() => {
        if (!isOpen || mode !== 'edit' || !accountData?.bank_id || bankOptions.length === 0) return;

        // Only run if currencies are empty (API didn't provide them)
        const currentCurrencies = methods.getValues('currencies');
        if (currentCurrencies && currentCurrencies.length > 0) return;

        // Look up bank to get currencies
        const bank = bankOptions.find((b) => b.value === accountData.bank_id);
        if (!bank || bank.currencies.length === 0) return;

        // Set currencies and limits from bank
        setValue('currencies', bank.currencies, { shouldDirty: false });
        setValue(
            'currency_limits',
            bank.currencies.map((currency) => ({
                currency,
                daily_limit: accountData.daily_limit || 0,
                monthly_limit: accountData.monthly_limit || 0,
            })),
            { shouldDirty: false },
        );
        setValue('bank_code', bank.code, { shouldDirty: false });
    }, [isOpen, mode, accountData, bankOptions, methods, setValue]);

    useEffect(() => {
        dispatch(setIsDirty(formState.isDirty));
    }, [formState.isDirty, dispatch]);

    useEffect(() => {
        if (!selectedBank) return;

        if (watchBankCode !== selectedBank.code) {
            setValue('bank_code', selectedBank.code, { shouldDirty: true });
        }

        const currentCurrenciesStr = JSON.stringify(watchCurrencies);
        const newCurrenciesStr = JSON.stringify(selectedBank.currencies);

        if (currentCurrenciesStr !== newCurrenciesStr) {
            setValue('currencies', selectedBank.currencies, { shouldDirty: true });

            const newLimits = selectedBank.currencies.map((currency) => {
                const existingLimit = watchCurrencyLimits?.find((l) => l.currency === currency);
                return (
                    existingLimit || {
                        currency,
                        daily_limit: 0,
                        monthly_limit: 0,
                    }
                );
            });
            setValue('currency_limits', newLimits, { shouldDirty: true });
        }
    }, [selectedBank, setValue, watchBankCode, watchCurrencies, watchCurrencyLimits]);

    useEffect(() => {
        if (!watchQrEnabled && qrPreview) {
            handleRemoveImage();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [qrPreview, watchQrEnabled]);

    const handleFileChange = useCallback(
        async (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            if (!file) return;

            if (file.size > 2 * 1024 * 1024) {
                toast.error('File size must be less than 2MB');
                return;
            }

            if (!file.type.startsWith('image/')) {
                toast.error('Please upload an image file');
                return;
            }

            // For edit mode, upload to S3 and get URL
            if (mode === 'edit' && accountId) {
                setUploadingQr(true);
                try {
                    const response = await uploadMerchantQrImage(file, accountId);
                    setValue('qr_image_url', response.url, { shouldDirty: true });
                    setQrPreview(response.url);
                    setQrFileName(response.original_name || file.name);
                    setQrFileSize(`${(response.size / 1024).toFixed(2)} KB`);
                    toast.success('QR image uploaded successfully');
                } catch (error) {
                    console.error('Failed to upload QR image:', error);
                    toast.error(
                        error instanceof Error ? error.message : 'Failed to upload QR image',
                    );
                } finally {
                    setUploadingQr(false);
                }
            } else {
                // For create mode, show error - need to use URL input
                toast.error(
                    'Please use URL input for new accounts. File upload is only available when editing.',
                );
            }

            // Clear the input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        },
        [setValue, mode, accountId],
    );

    const handleRemoveImage = useCallback(() => {
        setQrPreview(null);
        setQrFileName('');
        setQrFileSize('');
        setValue('qr_image_url', '', { shouldDirty: true });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [setValue]);

    const handleQrUrlConfirm = useCallback(
        (url: string) => {
            setValue('qr_image_url', url, { shouldDirty: true });
            setQrPreview(url);
            const urlParts = url.split('/');
            setQrFileName(urlParts[urlParts.length - 1] || 'qr-code.png');
            setQrFileSize('');
            toast.success('QR image added successfully');
        },
        [setValue],
    );

    const getQrFileName = (url: string) => {
        if (!url) return '';
        const urlParts = url.split('/');
        return urlParts[urlParts.length - 1] || 'qr-code.png';
    };

    const processSubmit = useCallback(
        async (values: FormValues) => {
            dispatch(setLoading(true));
            dispatch(setError(null));

            try {
                if (mode === 'edit' && accountId) {
                    // Build update payload - only include changed fields
                    const updatePayload: UpdateMerchantAccountParams = {};

                    // Always include these if they have values
                    if (values.account_name) updatePayload.account_name = values.account_name;
                    if (values.account_number) updatePayload.account_number = values.account_number;
                    if (values.bank_id) updatePayload.bank_id = values.bank_id;

                    // Type and Status must be UPPERCASE for API
                    if (values.type)
                        updatePayload.type = values.type.toUpperCase() as 'DEPOSIT' | 'WITHDRAWAL';
                    if (values.status)
                        updatePayload.status = values.status.toUpperCase() as
                            | 'ACTIVE'
                            | 'CLOSED'
                            | 'CAPPED';

                    // Limits
                    if (values.currency_limits[0]?.daily_limit) {
                        updatePayload.daily_limit = values.currency_limits[0].daily_limit;
                    }
                    if (values.currency_limits[0]?.monthly_limit) {
                        updatePayload.monthly_limit = values.currency_limits[0].monthly_limit;
                    }

                    // QR configuration
                    updatePayload.qr_enabled = values.qr_enabled;
                    if (values.qr_enabled && values.qr_image_url) {
                        updatePayload.qr_image_url = values.qr_image_url;
                    }

                    await updateMerchantAccount(tenantId, accountId, updatePayload);
                    toast.success('Bank account updated successfully!');
                } else {
                    // Build create payload
                    const createPayload: CreateMerchantAccountParams = {
                        bank_id: values.bank_id,
                        account_number: values.account_number,
                        account_name: values.account_name,
                        type: values.type.toUpperCase() as 'DEPOSIT' | 'WITHDRAWAL',
                        daily_limit: values.currency_limits[0]?.daily_limit || 0,
                        monthly_limit: values.currency_limits[0]?.monthly_limit || 0,
                        qr_enabled: values.qr_enabled,
                    };

                    if (values.qr_enabled && values.qr_image_url) {
                        createPayload.qr_image_url = values.qr_image_url;
                    }

                    await createMerchantAccount(tenantId, createPayload);
                    toast.success('Bank account created successfully!');
                }

                dispatch(setIsDirty(false));
                dispatch(closeModal());

                if (onSuccess) {
                    onSuccess();
                }
            } catch (error) {
                console.error('Error submitting bank account:', error);
                const errorMessage =
                    error instanceof Error ? error.message : 'Failed to save bank account';
                dispatch(setError(errorMessage));
                toast.error(errorMessage);
            } finally {
                dispatch(setLoading(false));
            }
        },
        [dispatch, mode, accountId, tenantId, onSuccess],
    );

    const onSubmit = useCallback(
        async (values: FormValues) => {
            if (mode === 'edit') {
                setShowEditConfirm(true);
                return;
            }

            await processSubmit(values);
        },
        [mode, processSubmit],
    );

    const handleConfirmEdit = useCallback(async () => {
        setShowEditConfirm(false);
        const values = methods.getValues();
        await processSubmit(values);
    }, [methods, processSubmit]);

    const handleClose = useCallback(() => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('bankConfigModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    }, [isDirty, dispatch]);

    const handleCancelEditConfirm = useCallback(() => {
        setShowEditConfirm(false);
    }, []);

    const handleDailyLimitChange = useCallback(
        (index: number, value: string) => {
            const newLimits = [...watchCurrencyLimits];
            newLimits[index] = {
                ...newLimits[index],
                daily_limit: Number(value),
            };
            setValue('currency_limits', newLimits, { shouldDirty: true });
        },
        [watchCurrencyLimits, setValue],
    );

    const handleMonthlyLimitChange = useCallback(
        (index: number, value: string) => {
            const newLimits = [...watchCurrencyLimits];
            newLimits[index] = {
                ...newLimits[index],
                monthly_limit: Number(value),
            };
            setValue('currency_limits', newLimits, { shouldDirty: true });
        },
        [watchCurrencyLimits, setValue],
    );

    const handleTypeChange = useCallback(
        (type: 'deposit' | 'withdrawal') => {
            setValue('type', type, { shouldDirty: true });
        },
        [setValue],
    );

    const handleStatusChange = useCallback(
        (status: 'active' | 'closed' | 'capped') => {
            setValue('status', status, { shouldDirty: true });
        },
        [setValue],
    );

    const handleQrEnabledChange = useCallback(
        (checked: boolean) => {
            setValue('qr_enabled', checked, { shouldDirty: true });
        },
        [setValue],
    );

    const statusOptions = useMemo(() => ['active', 'closed', 'capped'] as const, []);

    return (
        <>
            <ModalWrapper
                isOpen={isOpen}
                onClose={handleClose}
                addClass="w-[720px] max-w-[720px] max-h-[90vh] overflow-y-auto"
            >
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-[16px] font-medium text-[#212121]">
                                {mode === 'edit' ? 'Edit Bank Account' : 'Add Bank Account'}
                            </h2>
                            <button type="button" onClick={handleClose}>
                                <X className="h-5 w-5 text-gray-500 hover:text-black" />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Row 1: Bank Name and Bank Code */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <SelectFormGroup
                                    name="bank_id"
                                    label="Bank Name"
                                    options={bankOptions}
                                    placeholder={
                                        banksLoading ? 'Loading banks...' : 'Select bank name'
                                    }
                                    required
                                    disabled={mode === 'edit' || banksLoading}
                                />
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Bank Code <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex h-[42px] items-center rounded-md border border-[#E0E0E0] bg-[#F5F5F5] px-[13px] py-[11px]">
                                        <span className="text-sm text-gray-500">
                                            {watchBankCode || 'Select a bank first'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Row 2: Pre-defined Currencies */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Pre-defined Currencies{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex min-h-[42px] flex-wrap items-center gap-2 rounded-md border border-[#E0E0E0] bg-[#F5F5F5] px-[13px] py-[11px]">
                                        {watchCurrencies && watchCurrencies.length > 0 ? (
                                            watchCurrencies.map((currency) => (
                                                <span
                                                    key={currency}
                                                    className="inline-flex items-center rounded bg-[#2463EB] px-2 py-0.5 text-xs font-medium text-white"
                                                >
                                                    {currency}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-sm text-gray-400">
                                                Select a bank first
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <hr className="border-gray-200" />

                            {/* Row 3: Account Name and Account Number */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <InputTextFormGroup
                                    name="account_name"
                                    label="Account Name"
                                    placeholder="Enter account name"
                                    required
                                />
                                <InputTextFormGroup
                                    name="account_number"
                                    label="Account Number"
                                    placeholder="Enter account number"
                                    required
                                />
                            </div>

                            {/* Row 4: Type and Status */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Type <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <label
                                            className={`flex h-10 flex-1 items-center gap-2.5 rounded border border-[#EEE] bg-[#FAFAFA] px-2.5 py-2.5 transition-colors ${mode === 'edit' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-gray-100'}`}
                                        >
                                            <input
                                                type="radio"
                                                value="deposit"
                                                checked={watch('type') === 'deposit'}
                                                onChange={() => handleTypeChange('deposit')}
                                                disabled={mode === 'edit'}
                                                className="h-4 w-4 cursor-pointer text-blue-600 disabled:cursor-not-allowed"
                                            />
                                            <span className="text-sm text-gray-700">Deposit</span>
                                        </label>
                                        <label
                                            className={`flex h-10 flex-1 items-center gap-2.5 rounded border border-[#EEE] bg-[#FAFAFA] px-2.5 py-2.5 transition-colors ${mode === 'edit' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:bg-gray-100'}`}
                                        >
                                            <input
                                                type="radio"
                                                value="withdrawal"
                                                checked={watch('type') === 'withdrawal'}
                                                onChange={() => handleTypeChange('withdrawal')}
                                                disabled={mode === 'edit'}
                                                className="h-4 w-4 cursor-pointer text-blue-600 disabled:cursor-not-allowed"
                                            />
                                            <span className="text-sm text-gray-700">
                                                Withdrawal
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                {mode === 'edit' && (
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-[#757575]">
                                            Status <span className="text-red-500">*</span>
                                        </label>
                                        <div className="flex gap-2">
                                            {statusOptions.map((status) => (
                                                <label
                                                    key={status}
                                                    className="flex h-10 flex-1 cursor-pointer items-center gap-2.5 rounded border border-[#EEE] bg-[#FAFAFA] px-2.5 py-2.5 transition-colors hover:bg-gray-100"
                                                >
                                                    <input
                                                        type="radio"
                                                        value={status}
                                                        checked={watch('status') === status}
                                                        onChange={() => handleStatusChange(status)}
                                                        className="h-4 w-4 cursor-pointer text-blue-600"
                                                    />
                                                    <span className="text-sm text-gray-700">
                                                        {status.charAt(0).toUpperCase() +
                                                            status.slice(1)}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <hr className="border-gray-200" />

                            {/* Currency Limits Section */}
                            <div className="space-y-3">
                                <div className="grid grid-cols-3 gap-4">
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Currency <span className="text-red-500">*</span>
                                    </label>
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Daily Limit <span className="text-red-500">*</span>
                                    </label>
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Monthly Limit <span className="text-red-500">*</span>
                                    </label>
                                </div>

                                {watchCurrencyLimits?.map((limit, index) => (
                                    <div key={limit.currency} className="grid grid-cols-3 gap-4">
                                        <input
                                            type="text"
                                            value={limit.currency}
                                            readOnly
                                            disabled
                                            className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                        />
                                        <input
                                            type="number"
                                            placeholder="Enter daily limit"
                                            value={limit.daily_limit || ''}
                                            onChange={(e) =>
                                                handleDailyLimitChange(index, e.target.value)
                                            }
                                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                        />
                                        <input
                                            type="number"
                                            placeholder="Enter monthly limit"
                                            value={limit.monthly_limit || ''}
                                            onChange={(e) =>
                                                handleMonthlyLimitChange(index, e.target.value)
                                            }
                                            className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                        />
                                    </div>
                                ))}
                            </div>

                            <hr className="border-gray-200" />

                            {/* QR Code Section */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="block text-sm font-medium text-[#757575]">
                                            QR Code
                                        </label>
                                        <label className="relative inline-flex cursor-pointer items-center">
                                            <input
                                                type="checkbox"
                                                checked={watchQrEnabled}
                                                onChange={(e) =>
                                                    handleQrEnabledChange(e.target.checked)
                                                }
                                                className="peer sr-only"
                                            />
                                            <div className="peer h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-blue-600 peer-focus:ring-4 peer-focus:ring-blue-300 peer-focus:outline-none after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                                        </label>
                                    </div>

                                    {watchQrEnabled && (
                                        <>
                                            {qrPreview ? (
                                                /* Show uploaded image */
                                                <div className="flex w-full items-center gap-5 rounded-lg border border-[#E0E0E0] p-2">
                                                    <div className="flex h-[72px] w-[72px] flex-shrink-0 items-center justify-center rounded bg-[#F5F5F5]">
                                                        <img
                                                            src={qrPreview}
                                                            alt="QR Code"
                                                            className="h-full w-full rounded object-cover"
                                                            style={{ aspectRatio: '1/1' }}
                                                            onError={(e) => {
                                                                e.currentTarget.style.display =
                                                                    'none';
                                                            }}
                                                        />
                                                    </div>

                                                    <div className="flex flex-1 flex-col gap-2">
                                                        <p className="font-['Work_Sans'] text-sm leading-normal font-semibold text-[#424242]">
                                                            {qrFileName || getQrFileName(qrPreview)}
                                                        </p>
                                                        <p className="font-['Work_Sans'] text-xs leading-normal font-normal text-[#757575]">
                                                            {qrFileSize || 'Image URL'}
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={handleRemoveImage}
                                                            className="flex h-[28px] w-fit items-center justify-center gap-2 rounded bg-[#EEE] px-5 font-['Work_Sans'] text-xs leading-normal font-semibold text-[#9E9E9E]"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                /* Show upload options */
                                                <div className="space-y-3">
                                                    {/* URL Input Button */}
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowQrUrlDialog(true)}
                                                        className="flex h-[28px] items-center justify-center gap-2 rounded bg-[rgba(36,99,235,0.08)] px-5 text-xs font-semibold text-blue-600"
                                                    >
                                                        <Upload className="h-4 w-4" />
                                                        Add Image URL
                                                    </button>

                                                    {/* File Upload - only in edit mode */}
                                                    {mode === 'edit' && accountId && (
                                                        <>
                                                            <div className="flex items-center gap-2">
                                                                <div className="h-px flex-1 bg-gray-200"></div>
                                                                <span className="text-xs text-gray-400">
                                                                    or upload file
                                                                </span>
                                                                <div className="h-px flex-1 bg-gray-200"></div>
                                                            </div>

                                                            <div
                                                                onClick={() =>
                                                                    !uploadingQr &&
                                                                    fileInputRef.current?.click()
                                                                }
                                                                className={`flex h-[80px] cursor-pointer flex-col items-center justify-center gap-2.5 self-stretch rounded-md border border-dashed border-[#EEE] bg-[#FAFAFA] px-[21px] py-[11px] hover:border-gray-400 ${uploadingQr ? 'cursor-not-allowed opacity-50' : ''}`}
                                                            >
                                                                {uploadingQr ? (
                                                                    <>
                                                                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
                                                                        <p className="text-center text-sm text-gray-600">
                                                                            Uploading...
                                                                        </p>
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <Upload className="h-6 w-6 text-gray-400" />
                                                                        <p className="text-center text-sm text-gray-600">
                                                                            Drag and drop or{' '}
                                                                            <span className="text-blue-600">
                                                                                browse
                                                                            </span>{' '}
                                                                            to upload
                                                                        </p>
                                                                    </>
                                                                )}
                                                            </div>
                                                            <p className="text-left text-xs font-normal text-[#9E9E9E]">
                                                                Upload QR Image (Max: 2MB)
                                                            </p>
                                                            <input
                                                                ref={fileInputRef}
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={handleFileChange}
                                                                className="hidden"
                                                            />
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </>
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
                                disabled={loading}
                                className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                            >
                                {loading ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </form>
                </FormProvider>
            </ModalWrapper>

            <ConfirmDialog
                open={showEditConfirm}
                onConfirm={handleConfirmEdit}
                onCancel={handleCancelEditConfirm}
                message="Are you sure you want to make changes to this bank account?"
            />

            <UrlInputDialog
                isOpen={showQrUrlDialog}
                onClose={() => setShowQrUrlDialog(false)}
                onConfirm={handleQrUrlConfirm}
                title="Add QR Code Image"
                placeholder="https://example.com/qr-code.png"
            />
        </>
    );
}
