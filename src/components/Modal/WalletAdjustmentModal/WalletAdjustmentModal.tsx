'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useForm, FormProvider, SubmitHandler, Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import ModalWrapper from '../ModalWrapper';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import { closeModal } from '@/lib/store/slices/modalSlices/TransactionWallet/walletAdjustmentSlice';
import { RootState, AppDispatch } from '@/lib/store';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { TextAreaFormGroup } from '@/components/HookForms/FormFields/TextAreaFormGroup';
import { SearchableSelectFormGroup } from '@/components/HookForms/FormFields/SearchableSelectFormGroup';
import { fetchUsers, createWalletAdjustment } from '@/data/api/TransactionWallet/walletAdjustments';
import { useTranslations } from 'next-intl';
import { walletAdjustmentValidationSchema } from '@/utils/validationUtil';

interface WalletAdjustmentFormData {
    userId: string;
    type: string;
    amount: number;
    currencyName: string;
    walletType: string;
    reason: string;
    reference?: string;
}

export default function WalletAdjustmentModal() {
    const t = useTranslations('WalletAdjustment.AddModal');
    const wordT = useTranslations('WalletAdjustment.SpecialWords');
    const validationT = useTranslations('Validation');

    const dispatch = useDispatch<AppDispatch>();
    const [isMembersLoading, setIsMembersLoading] = useState(false);
    const [userOptions, setUserOptions] = useState<{ label: string; value: string }[]>([]);

    const DROPDOWN_OPTIONS = useMemo(
        () => ({
            TYPE: [
                { label: wordT('Type.deposit'), value: 'DEPOSIT' },
                { label: wordT('Type.withdrawal'), value: 'WITHDRAWAL' },
            ],
            CURRENCY_NAME: [
                { label: 'MYR', value: 'MYR' },
                { label: 'USD', value: 'USD' },
                { label: 'EUR', value: 'EUR' },
            ],
            WALLET_TYPE: [
                { label: wordT('WalletType.main'), value: 'MAIN' },
                { label: wordT('WalletType.bonus'), value: 'BONUS' },
            ],
        }),
        [wordT],
    );

    const { isOpen, error: tableError } = useSelector(
        (state: RootState) => state.walletAdjustmentModal,
    );

    const methods = useForm<WalletAdjustmentFormData>({
        resolver: yupResolver(
            walletAdjustmentValidationSchema(validationT),
        ) as Resolver<WalletAdjustmentFormData>,
        mode: 'onChange',
        defaultValues: {
            userId: '',
            type: 'DEPOSIT',
            amount: '' as unknown as number,
            currencyName: 'MYR',
            walletType: 'MAIN',
            reason: '',
            reference: '',
        },
    });

    const {
        handleSubmit,
        reset,
        formState: { isSubmitting, isDirty },
    } = methods;

    useEffect(() => {
        if (isOpen) {
            setUserOptions([]);
            reset();
        }
    }, [isOpen, reset]);

    const handleFetchUsers = useCallback(async (query: string) => {
        if (!query) {
            setUserOptions([]);
            return;
        }

        try {
            setIsMembersLoading(true);
            const options = await fetchUsers(query);
            setUserOptions(options);
        } catch (err) {
            console.error(err);
            setUserOptions([]);
        } finally {
            setIsMembersLoading(false);
        }
    }, []);

    const onSubmit: SubmitHandler<WalletAdjustmentFormData> = useCallback(
        async (values) => {
            try {
                const data = {
                    user_id: values.userId,
                    type: values.type,
                    amount: values.amount,
                    currency: values.currencyName,
                    wallet_type: values.walletType,
                    reason: values.reason,
                    reference: values.reference,
                };

                await createWalletAdjustment(data);
                toast.success('Adjustment created successfully!');

                reset();
                setUserOptions([]);
                dispatch(closeModal());
            } catch (err) {
                const errorMessage =
                    err instanceof Error ? err.message : 'Unexpected error occurred';
                toast.error(errorMessage);
            }
        },
        [dispatch, reset],
    );

    const handleClose = useCallback(() => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('walletAdjustmentModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    }, [dispatch, isDirty]);

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose}>
            <div className="max-h-[80vh] w-full !max-w-none overflow-y-auto p-1">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-[16px] leading-[30px] font-medium text-[#212121]">
                        {t('title')}
                    </h2>
                    <button onClick={handleClose}>
                        <X className="size-5 text-gray-500 hover:text-black" />
                    </button>
                </div>

                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="space-y-[22px]">
                            {/* Username */}
                            <div>
                                <SearchableSelectFormGroup
                                    name="userId"
                                    label={t('usernameLabel')}
                                    options={userOptions}
                                    onSearch={handleFetchUsers}
                                    loading={isMembersLoading}
                                    placeholder={t('usernamePlaceholder')}
                                    required
                                />
                            </div>

                            {/* Type and Amount */}
                            <div className="grid grid-cols-2 gap-4">
                                <SelectFormGroup
                                    name="type"
                                    label={t('typeLabel')}
                                    options={DROPDOWN_OPTIONS.TYPE}
                                    required
                                />
                                <InputTextFormGroup
                                    name="amount"
                                    label={t('amountLabel')}
                                    placeholder={t('amountPlaceholder')}
                                    required
                                />
                            </div>

                            {/* Currency and Wallet Type */}
                            <div className="grid grid-cols-2 gap-4">
                                <SelectFormGroup
                                    name="currencyName"
                                    label={t('currencyNameLabel')}
                                    options={DROPDOWN_OPTIONS.CURRENCY_NAME}
                                    required
                                />
                                <SelectFormGroup
                                    name="walletType"
                                    label={t('walletTypeLabel')}
                                    options={DROPDOWN_OPTIONS.WALLET_TYPE}
                                    required
                                />
                            </div>

                            {/* Reason */}
                            <div>
                                <TextAreaFormGroup
                                    name="reason"
                                    label={t('reasonLabel')}
                                    required
                                    disabled={isSubmitting}
                                />
                            </div>

                            {/* Reference */}
                            <div>
                                <TextAreaFormGroup
                                    name="reference"
                                    label={t('referenceLabel')}
                                    disabled={isSubmitting}
                                />
                            </div>
                        </div>

                        {(Object.keys(methods.formState.errors).length > 0 &&
                            Object.keys(methods.formState.touchedFields).length > 0) ||
                        tableError ? (
                            <div className="mt-4">
                                {Object.keys(methods.formState.errors).length > 0 &&
                                    Object.keys(methods.formState.touchedFields).length > 0 && (
                                        <p className="text-sm text-red-600">{t('hasErrors')}</p>
                                    )}
                                {tableError && (
                                    <p className="mt-2 text-sm text-red-600">{tableError}</p>
                                )}
                            </div>
                        ) : null}

                        <div className="mt-5 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="border-stroke rounded-md border bg-[#FAFAFA] px-[22px] py-[10px] text-sm"
                            >
                                {t('cancelButton')}
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-primary rounded-md px-[22px] py-[10px] text-sm text-white disabled:opacity-50"
                            >
                                {isSubmitting ? t('savingButton') : t('saveButton')}
                            </button>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </ModalWrapper>
    );
}
