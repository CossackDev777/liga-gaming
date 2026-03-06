'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { X, Upload } from 'lucide-react';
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
} from '@/lib/store/slices/modalSlices/Payment/bankManagementModalSlice';
import { RootState } from '@/lib/store';
import { createBank, updateBank } from '@/data/api/Payment/bankManagementTable';
import { getCountryName } from '@/utils/countryMapping';
import { RHFTagsSelect } from '@/components/HookForms/FormFields/RHFTagsSelect';

interface FormValues {
    bank_name: string;
    bank_code: string;
    country: string;
    currency: string[];
    logo_url?: string;
    logo_file?: File;
    status?: 'active' | 'inactive' | 'deleted';
}

const createValidationSchema: Yup.ObjectSchema<FormValues> = Yup.object({
    bank_name: Yup.string()
        .required('Bank name is required')
        .max(200, 'Bank name cannot exceed 200 characters'),
    bank_code: Yup.string()
        .required('Bank code is required')
        .min(3, 'Bank code must be at least 3 characters')
        .max(50, 'Bank code cannot exceed 50 characters')
        .matches(/^[A-Z0-9_]+$/, 'Bank code must be uppercase alphanumeric with underscores'),
    country: Yup.string()
        .required('Country is required')
        .matches(/^[A-Z]{2}$/, 'Country must be ISO 3166-1 alpha-2 format'),
    currency: Yup.array()
        .of(Yup.string().required())
        .min(1, 'At least one currency is required')
        .required('Currency is required'),
    logo_url: Yup.string().optional(),
    logo_file: Yup.mixed<File>().optional(),
    status: Yup.mixed<'active' | 'inactive' | 'deleted'>()
        .oneOf(['active', 'inactive', 'deleted'])
        .optional(),
});

const editValidationSchema: Yup.ObjectSchema<FormValues> = Yup.object({
    bank_name: Yup.string()
        .required('Bank name is required')
        .max(200, 'Bank name cannot exceed 200 characters'),
    bank_code: Yup.string().required(),
    country: Yup.string().required(),
    currency: Yup.array().of(Yup.string().required()).required(),
    logo_url: Yup.string().optional(),
    logo_file: Yup.mixed<File>().optional(),
    status: Yup.mixed<'active' | 'inactive' | 'deleted'>()
        .oneOf(['active', 'inactive'])
        .required('Status is required'),
});

interface BankManagementModalProps {
    onSuccess?: () => void;
}

export default function BankManagementModal({ onSuccess }: BankManagementModalProps) {
    const dispatch = useDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showEditConfirm, setShowEditConfirm] = useState(false);
    const [pendingFormValues, setPendingFormValues] = useState<FormValues | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [logoFileName, setLogoFileName] = useState<string>('');
    const [logoFileSize, setLogoFileSize] = useState<string>('');

    const { isOpen, isDirty, mode, bankData, bankId, loading, error } = useSelector(
        (state: RootState) => state.bankManagementModal,
    );

    const getDefaultValues = useCallback((): FormValues => {
        // Extract currencies from the currencies array
        const currencyList = bankData?.currencies?.map((c) => c.currency) || [];
        const countryFromCurrencies = bankData?.currencies?.[0]?.country || '';

        // Normalize status to lowercase for form
        const normalizedStatus = bankData?.status?.toLowerCase() as
            | 'active'
            | 'inactive'
            | 'deleted'
            | undefined;

        return {
            bank_name: bankData?.bank_name || '',
            bank_code: bankData?.bank_code || '',
            country: countryFromCurrencies,
            currency: currencyList.length > 0 ? currencyList : [],
            logo_url: bankData?.logo_url || '',
            status: normalizedStatus === 'deleted' ? 'inactive' : normalizedStatus || 'active',
        };
    }, [bankData]);

    const {
        control,
        handleSubmit,
        formState: { errors, isDirty: formIsDirty },
        setValue,
        reset,
    } = useForm<FormValues>({
        resolver: yupResolver(mode === 'edit' ? editValidationSchema : createValidationSchema),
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

    useEffect(() => {
        if (mode === 'edit' && bankData?.logo_url) {
            setLogoPreview(bankData.logo_url);
            const urlParts = bankData.logo_url.split('/');
            setLogoFileName(urlParts[urlParts.length - 1]);
        } else {
            setLogoPreview(null);
            setLogoFileName('');
            setLogoFileSize('');
        }
    }, [mode, bankData]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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

        const reader = new FileReader();
        reader.onloadend = () => {
            setLogoPreview(reader.result as string);
            setValue('logo_url', reader.result as string, { shouldDirty: true });
            setValue('logo_file', file, { shouldDirty: true });
        };
        reader.readAsDataURL(file);

        setLogoFileName(file.name);
        setLogoFileSize(`${(file.size / 1024).toFixed(2)} KB`);
    };

    const handleRemoveLogo = () => {
        setLogoPreview(null);
        setLogoFileName('');
        setLogoFileSize('');
        setValue('logo_url', '', { shouldDirty: true });
        setValue('logo_file', undefined, { shouldDirty: true });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const onSubmit: SubmitHandler<FormValues> = async (values) => {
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
        async (values: FormValues) => {
            dispatch(setLoading(true));
            dispatch(setError(null));

            try {
                if (mode === 'edit' && bankId) {
                    // Backend expects uppercase ACTIVE/INACTIVE
                    const apiStatus = values.status?.toUpperCase() as 'ACTIVE' | 'INACTIVE';

                    const updateData = {
                        bank_name: values.bank_name,
                        status: apiStatus,
                        logo_url: values.logo_url,
                    };

                    await updateBank(bankId, updateData);
                    toast.success('Bank updated successfully!');
                } else {
                    const createData = {
                        bank_code: values.bank_code,
                        bank_name: values.bank_name,
                        country: values.country,
                        currency: values.currency[0],
                        logo_url: values.logo_url,
                    };

                    await createBank(createData);
                    toast.success('Bank created successfully!');
                }

                dispatch(setIsDirty(false));
                dispatch(closeModal());

                if (onSuccess) {
                    onSuccess();
                }
            } catch (error) {
                console.error('Error submitting bank:', error);
                const errorMessage = error instanceof Error ? error.message : 'Failed to save bank';
                dispatch(setError(errorMessage));
                toast.error(errorMessage);
            } finally {
                dispatch(setLoading(false));
            }
        },
        [dispatch, mode, bankId, onSuccess],
    );

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('bankManagementModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    const countryOptions = [
        { label: 'Thailand (TH)', value: 'TH' },
        { label: 'Malaysia (MY)', value: 'MY' },
        { label: 'Philippines (PH)', value: 'PH' },
        { label: 'Singapore (SG)', value: 'SG' },
        { label: 'Vietnam (VN)', value: 'VN' },
        { label: 'Indonesia (ID)', value: 'ID' },
    ];

    const currencyOptions = [
        { label: 'THB', value: 'THB' },
        { label: 'MYR', value: 'MYR' },
        { label: 'PHP', value: 'PHP' },
        { label: 'SGD', value: 'SGD' },
        { label: 'USD', value: 'USD' },
        { label: 'EUR', value: 'EUR' },
    ];

    return (
        <>
            <ModalWrapper
                isOpen={isOpen}
                onClose={handleClose}
                addClass="w-[720px] max-w-[720px] max-h-[90vh] overflow-y-auto"
            >
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-[16px] font-medium text-[#212121]">
                            {mode === 'edit' ? 'Edit Bank' : 'Create Bank'}
                        </h2>
                        <button type="button" onClick={handleClose}>
                            <X className="h-5 w-5 text-gray-500 hover:text-black" />
                        </button>
                    </div>

                    {mode === 'add' ? (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="bank_name"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Bank Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                {...field}
                                                type="text"
                                                placeholder="Enter bank name"
                                                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                            />
                                            {errors.bank_name && (
                                                <p className="text-xs text-red-500">
                                                    {errors.bank_name.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="bank_code"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Bank Code <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                {...field}
                                                type="text"
                                                placeholder="Enter bank code"
                                                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                            />
                                            {errors.bank_code && (
                                                <p className="text-xs text-red-500">
                                                    {errors.bank_code.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="country"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Country <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                {...field}
                                                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                            >
                                                <option value="">Select country</option>
                                                {countryOptions.map((opt) => (
                                                    <option key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </option>
                                                ))}
                                            </select>
                                            {errors.country && (
                                                <p className="text-xs text-red-500">
                                                    {errors.country.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="currency"
                                    control={control}
                                    render={({ field }) => (
                                        <RHFTagsSelect
                                            name="currency"
                                            label="Currency"
                                            options={currencyOptions}
                                            placeholder="Select currencies"
                                            required
                                            value={field.value}
                                            onChange={field.onChange}
                                        />
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Bank Logo
                                    </label>

                                    {logoPreview ? (
                                        <>
                                            <div className="flex h-10 items-center gap-2.5 self-stretch rounded-md border border-dashed border-[#EEE] bg-[#FAFAFA] px-[13px] py-[11px]">
                                                <img
                                                    src={logoPreview}
                                                    alt="Logo Preview"
                                                    className="h-6 w-6 rounded object-cover"
                                                    style={{ aspectRatio: '1/1' }}
                                                />
                                                <div className="flex flex-1 flex-col">
                                                    <p className="text-xs font-normal text-[#757575]">
                                                        {logoFileName}
                                                    </p>
                                                    {logoFileSize && (
                                                        <p className="text-[10px] font-normal text-[#2463EB]">
                                                            {logoFileSize}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="flex h-[34px] items-center justify-center gap-2.5 rounded border border-[#E0E0E0] px-[30px] text-xs font-normal text-[#424242] hover:bg-gray-50"
                                                >
                                                    Replace
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handleRemoveLogo}
                                                    className="flex h-[34px] items-center justify-center gap-2.5 rounded border border-[#E0E0E0] px-[30px] text-xs font-normal text-[#424242] hover:bg-gray-50"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div
                                                onClick={() => fileInputRef.current?.click()}
                                                className="flex h-[100px] cursor-pointer flex-col items-center justify-center gap-2.5 self-stretch rounded-md border border-dashed border-[#EEE] bg-[#FAFAFA] px-[21px] py-[11px] hover:border-gray-400"
                                            >
                                                <Upload className="h-8 w-8 text-gray-400" />
                                                <p className="text-center text-sm text-gray-600">
                                                    Drag and drop or{' '}
                                                    <span className="text-blue-600">browse</span> to
                                                    upload
                                                </p>
                                            </div>
                                            <p className="text-left text-xs font-normal text-[#9E9E9E]">
                                                Upload Bank Logo (Max: 2MB)
                                            </p>
                                        </>
                                    )}

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="bank_name"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Bank Name <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                {...field}
                                                type="text"
                                                placeholder="Enter bank name"
                                                className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                            />
                                            {errors.bank_name && (
                                                <p className="text-xs text-red-500">
                                                    {errors.bank_name.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />

                                <Controller
                                    name="status"
                                    control={control}
                                    render={({ field: { value, onChange } }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Status
                                            </label>
                                            <div className="flex items-center gap-3">
                                                <label className="relative inline-flex cursor-pointer items-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={value === 'active'}
                                                        onChange={(e) =>
                                                            onChange(
                                                                e.target.checked
                                                                    ? 'active'
                                                                    : 'inactive',
                                                            )
                                                        }
                                                        className="peer sr-only"
                                                    />
                                                    <div className="peer h-6 w-11 rounded-full bg-gray-200 peer-checked:bg-blue-600 peer-focus:ring-4 peer-focus:ring-blue-300 peer-focus:outline-none after:absolute after:top-[2px] after:left-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                                                </label>
                                                <span className="text-sm text-gray-700">
                                                    {value === 'active' ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="bank_code"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="space-y-2">
                                            <label className="block text-sm font-medium text-[#757575]">
                                                Bank Code
                                            </label>
                                            <input
                                                type="text"
                                                value={field.value}
                                                readOnly
                                                disabled
                                                className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                            />
                                        </div>
                                    )}
                                />
                                <Controller
                                    name="country"
                                    control={control}
                                    render={() => {
                                        // Get unique countries from currencies array
                                        const countries =
                                            bankData?.currencies?.map((c) => c.country) || [];
                                        const uniqueCountries = [...new Set(countries)];
                                        const displayValue =
                                            uniqueCountries
                                                .map((c) => getCountryName(c))
                                                .join(', ') || '-';

                                        return (
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-[#757575]">
                                                    Country
                                                </label>
                                                <input
                                                    type="text"
                                                    value={displayValue}
                                                    readOnly
                                                    disabled
                                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                                />
                                            </div>
                                        );
                                    }}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <Controller
                                    name="currency"
                                    control={control}
                                    render={() => {
                                        // Get unique currencies from currencies array
                                        const currencies =
                                            bankData?.currencies?.map((c) => c.currency) || [];
                                        const uniqueCurrencies = [...new Set(currencies)];
                                        const displayValue = uniqueCurrencies.join(', ') || '-';

                                        return (
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-[#757575]">
                                                    Currency
                                                </label>
                                                <input
                                                    type="text"
                                                    value={displayValue}
                                                    readOnly
                                                    disabled
                                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-gray-500"
                                                />
                                            </div>
                                        );
                                    }}
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Bank Logo
                                    </label>

                                    {logoPreview ? (
                                        <>
                                            <div className="flex h-10 items-center gap-2.5 self-stretch rounded-md border border-dashed border-[#EEE] bg-[#FAFAFA] px-[13px] py-[11px]">
                                                <img
                                                    src={logoPreview}
                                                    alt="Logo Preview"
                                                    className="h-6 w-6 rounded object-cover"
                                                    style={{ aspectRatio: '1/1' }}
                                                />
                                                <div className="flex flex-1 flex-col">
                                                    <p className="text-xs font-normal text-[#757575]">
                                                        {logoFileName}
                                                    </p>
                                                    {logoFileSize && (
                                                        <p className="text-[10px] font-normal text-[#2463EB]">
                                                            {logoFileSize}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="flex h-[34px] items-center justify-center gap-2.5 rounded bg-[#2463EB] px-[30px] text-xs font-normal text-white hover:bg-[#1d4ed8]"
                                            >
                                                Upload New
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <div
                                                onClick={() => fileInputRef.current?.click()}
                                                className="flex h-[100px] cursor-pointer flex-col items-center justify-center gap-2.5 self-stretch rounded-md border border-dashed border-[#EEE] bg-[#FAFAFA] px-[21px] py-[11px] hover:border-gray-400"
                                            >
                                                <Upload className="h-8 w-8 text-gray-400" />
                                                <p className="text-center text-sm text-gray-600">
                                                    Drag and drop or{' '}
                                                    <span className="text-blue-600">browse</span> to
                                                    upload
                                                </p>
                                            </div>
                                            <p className="text-left text-xs font-normal text-[#9E9E9E]">
                                                Upload Bank Logo (Max: 2MB)
                                            </p>
                                        </>
                                    )}

                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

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
            </ModalWrapper>

            <ConfirmDialog
                open={showEditConfirm}
                onConfirm={handleConfirmEdit}
                onCancel={handleCancelEdit}
                message="Are you sure you want to make changes to this bank?"
            />
        </>
    );
}
