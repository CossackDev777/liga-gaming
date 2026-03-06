'use client';

import { useCallback, useState, useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import { useForm, FormProvider, SubmitHandler, Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';

import ModalWrapper from '../ModalWrapper';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { ToggleSwitchFormGroup } from '@/components/HookForms/FormFields/ToggleSwitchFormGroup';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setCurrencyDataLocal,
} from '@/lib/store/slices/modalSlices/TransactionWallet/currenciesManagementSlice';
import { RootState, AppDispatch } from '@/lib/store';
import { addCurrency, updateCurrency } from '@/data/api/TransactionWallet/currenciesManagement';
import { addCurrencyValidationSchema, editCurrencyValidationSchema } from '@/utils/validationUtil';

interface AddFormValues {
    currencyCode: string;
    currencyName: string;
    currencySymbol: string;
    decimalPlace: string;
}

interface EditFormValues {
    currencyCode: string;
    currencyName: string;
    currencySymbol: string;
    autoUpdateRate: boolean;
}

type FormValues = AddFormValues | EditFormValues;

const initialAddValues: AddFormValues = {
    currencyCode: '',
    currencyName: '',
    currencySymbol: '',
    decimalPlace: '',
};

const initialEditValues: EditFormValues = {
    currencyCode: '',
    currencyName: '',
    currencySymbol: '',
    autoUpdateRate: false,
};

const DECIMAL_PLACE_OPTIONS = [
    { label: '0', value: '0' },
    { label: '1', value: '1' },
    { label: '2', value: '2' },
    { label: '3', value: '3' },
    { label: '4', value: '4' },
    { label: '5', value: '5' },
    { label: '6', value: '6' },
    { label: '7', value: '7' },
    { label: '8', value: '8' },
    { label: '9', value: '9' },
    { label: '10', value: '10' },
];

export default function CurrenciesManagementModal() {
    const t = useTranslations('CurrenciesManagement.Modal');
    const validationT = useTranslations('Validation');

    const dispatch = useDispatch<AppDispatch>();
    const [loading, setLoading] = useState(false);

    const {
        isOpen,
        error: tableError,
        mode,
        selectedCurrency,
    } = useSelector((state: RootState) => state.currenciesManagementModal);

    const isEditMode = mode === 'edit';

    const validationSchema = useMemo(
        () =>
            isEditMode
                ? editCurrencyValidationSchema(validationT)
                : addCurrencyValidationSchema(validationT),
        [isEditMode, validationT],
    );

    const methods = useForm<FormValues>({
        defaultValues: isEditMode ? initialEditValues : initialAddValues,
        resolver: yupResolver(validationSchema) as unknown as Resolver<FormValues>,
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });

    const {
        handleSubmit,
        reset,
        formState: { errors, isDirty },
        watch,
    } = methods;

    // Watch form values for auto update rate display
    const autoUpdateRateValue = watch('autoUpdateRate');

    // Reset form when modal opens with new data or mode changes
    useEffect(() => {
        if (isOpen && selectedCurrency && isEditMode) {
            reset({
                currencyCode: selectedCurrency.currency_code,
                currencyName: selectedCurrency.currency_name,
                currencySymbol: selectedCurrency.symbol,
                autoUpdateRate: selectedCurrency.auto_update_rate || false,
            });
        } else if (isOpen && !isEditMode) {
            reset(initialAddValues);
        }
    }, [isOpen, selectedCurrency, isEditMode, reset]);

    const onSubmit: SubmitHandler<FormValues> = useCallback(
        async (values: FormValues) => {
            setLoading(true);
            try {
                if (isEditMode && selectedCurrency) {
                    const editValues = values as EditFormValues;
                    const currencyData = {
                        currency_name: editValues.currencyName,
                        symbol: editValues.currencySymbol,
                        auto_update_rate: editValues.autoUpdateRate,
                    };

                    try {
                        await updateCurrency(selectedCurrency.currency_code, currencyData);
                        toast.success('Currency updated successfully!');
                        // TODO: Temporary solution, sync currency data locally for table
                        dispatch(
                            setCurrencyDataLocal({
                                currency_code: selectedCurrency.currency_code,
                                currency_name: currencyData.currency_name,
                                symbol: currencyData.symbol,
                                auto_update_rate: currencyData.auto_update_rate,
                            }),
                        );
                    } catch (err) {
                        const errorMessage =
                            err instanceof Error ? err.message : 'Failed to update currency';
                        toast.error(errorMessage);
                    }
                } else {
                    // Condition 3: Add New Currency
                    const addValues = values as AddFormValues;
                    const data = {
                        currency_code: addValues.currencyCode,
                        currency_name: addValues.currencyName,
                        symbol: addValues.currencySymbol,
                        decimal_places: Number(addValues.decimalPlace),
                    };

                    try {
                        await addCurrency(data);
                        toast.success('Currency added successfully!');
                    } catch (err) {
                        const errorMessage =
                            err instanceof Error ? err.message : 'Failed to add currency';
                        toast.error(errorMessage);
                    }
                }

                dispatch(closeModal());
                reset();
            } finally {
                setLoading(false);
            }
        },
        [dispatch, isEditMode, selectedCurrency, reset],
    );

    const handleClose = useCallback(() => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('currenciesManagementModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    }, [isDirty, dispatch]);

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose}>
            <div className="max-h-[80vh] w-full !max-w-none overflow-y-auto p-1">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-[16px] leading-[30px] font-medium text-[#212121]">
                        {isEditMode ? t('editTitle') : t('addTitle')}
                    </h2>
                    <button onClick={handleClose}>
                        <X className="h-5 w-5 text-gray-500 hover:text-black" />
                    </button>
                </div>

                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="w-full space-y-[22px] sm:w-md">
                            {!isEditMode && (
                                <InputTextFormGroup
                                    name="currencyCode"
                                    label={t('currencyCodeLabel')}
                                    placeholder={t('currencyCodePlaceholder')}
                                    required
                                />
                            )}

                            <InputTextFormGroup
                                name="currencyName"
                                label={t('currencyNameLabel')}
                                placeholder={t('currencyNamePlaceholder')}
                                required
                            />

                            <InputTextFormGroup
                                name="currencySymbol"
                                label={t('currencySymbolLabel')}
                                placeholder={t('currencySymbolPlaceholder')}
                                required
                            />

                            {!isEditMode && (
                                <SelectFormGroup
                                    name="decimalPlace"
                                    label={t('decimalPlaceLabel')}
                                    placeholder={t('decimalPlacePlaceholder')}
                                    options={DECIMAL_PLACE_OPTIONS}
                                    required
                                />
                            )}
                        </div>

                        {Object.keys(errors).length > 0 || tableError ? (
                            <div className="mt-4">
                                {Object.keys(errors).length > 0 && (
                                    <p className="text-sm text-red-600">{t('hasErrors')}</p>
                                )}
                                {tableError && (
                                    <p className="mt-2 text-sm text-red-600">{tableError}</p>
                                )}
                            </div>
                        ) : null}

                        <div
                            className={`mt-5 flex items-center gap-3 ${
                                isEditMode ? 'justify-between' : 'justify-end'
                            }`}
                        >
                            {isEditMode && (
                                <div className="flex items-center gap-2">
                                    <div className="flex-shrink-0">
                                        <ToggleSwitchFormGroup name="autoUpdateRate" />
                                    </div>

                                    <div className="flex items-center gap-2 px-3">
                                        <div
                                            className={`size-2 rounded-full ring-4 ${
                                                autoUpdateRateValue
                                                    ? 'bg-green-500 ring-green-500/30'
                                                    : 'bg-gray-400 ring-gray-400/30'
                                            }`}
                                        />
                                        <p>
                                            {autoUpdateRateValue
                                                ? t('currencyAutoUpdateActive')
                                                : t('currencyAutoUpdateInactive')}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="border-stroke rounded-md border bg-[#FAFAFA] px-[22px] py-[10px] text-sm"
                                >
                                    {t('cancelButton')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={loading || !isDirty}
                                    className="bg-primary rounded-md px-[22px] py-[10px] text-sm text-white disabled:opacity-50"
                                >
                                    {loading
                                        ? t('savingButton')
                                        : isEditMode
                                          ? t('updateButton')
                                          : t('saveButton')}
                                </button>
                            </div>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </ModalWrapper>
    );
}
