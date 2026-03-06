'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, FormProvider, Controller } from 'react-hook-form';
import { toast } from 'react-toastify';
import { yupResolver } from '@hookform/resolvers/yup';
import { Button } from 'primereact/button';
import { ScrollPanel } from 'primereact/scrollpanel';
import * as Yup from 'yup';
import * as Tabs from '@radix-ui/react-tabs';
import { InputText } from 'primereact/inputtext';
import { useTranslations } from 'next-intl';

import ModalWrapper from '../ModalWrapper';
import { submitTransfer } from '@/data/api/Tenant/tenantManagementTable';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { currencyFlags } from '@/utils/flagsUtil';
import { TransferAmount } from '@/types/tenantTypes';
import { RootState } from '@/lib/store';
import { closeModal, setIsDirty } from '@/lib/store/slices/modalSlices/Tenant/balanceModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';

const BalanceModal = () => {
    const { isOpen, isDirty, balanceData } = useSelector((state: RootState) => state.balanceModal);
    const [tab, setTab] = useState<'deposit' | 'withdraw'>('deposit');
    const dispatch = useDispatch();
    const t = useTranslations('tenantManagement');

    const transactions = balanceData.recent_transactions.items.map((txn) => ({
        label: txn.type === 'deposit' ? 'Deposit' : 'Withdraw',
        value: txn.amount,
        type: txn.type,
        date: txn.created_at,
    }));

    const currencies: string[] = balanceData.balances.map((item) => item.currency);

    const validationSchema = Yup.object({
        amount: Yup.number()
            .typeError(t('inputfield.error.amountRequired'))
            .moreThan(0, t('inputfield.error.amountRequired'))
            .required(t('inputfield.error.amountRequired')),
        currency: Yup.string().required(t('inputfield.error.currencyRequired')),
    });

    const methods = useForm<TransferAmount>({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            amount: 0,
            currency: 'USD',
        },
    });

    const {
        handleSubmit,
        reset,
        control,
        formState: { isSubmitting, isDirty: dirty },
    } = methods;

    useEffect(() => {
        reset({ amount: 0, currency: 'USD' });
    }, [isOpen, reset]);

    useEffect(() => {
        dispatch(setIsDirty(dirty));
    }, [dirty, dispatch]);

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        }).format(date);
    };

    const colorByType = {
        deposit: 'text-green-600',
        withdraw: 'text-red-600',
        bonus: 'text-orange-500',
    };

    const currency = 'USD';
    const formatCurrency = (val: number) => `${currency} ${val.toFixed(2)}`;

    const onSubmit = async (values: TransferAmount) => {
        try {
            const response = await submitTransfer(tab, balanceData.tenant_id, values);

            if (response.success) {
                toast.success(
                    tab === 'deposit' ? t('toast.DepositSuccess') : t('toast.WithdrawSuccess'),
                );
                dispatch(closeModal());
                reset({ amount: 0, currency: 'USD' });
            } else {
                dispatch(closeModal());
                reset({ amount: 0, currency: 'USD' });
                toast.error(
                    tab === 'deposit' ? t('toast.DepositFailed') : t('toast.WithdrawFailed'),
                );
            }
        } catch (err: unknown) {
            if (err instanceof Error) {
                toast.error(err.message || t('toast.TransferFailed'));
            } else {
                toast.error(String(err) || t('toast.TransferFailed'));
            }
        }
    };

    const handleClose = () => {
        const amount = methods.getValues().amount;
        if (isDirty && amount) {
            dispatch(setCloseConfirmedModal('balanceModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    const handleTabChange = (v: string) => {
        if (v === 'deposit' || v === 'withdraw') setTab(v);
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleClose}
            addClass="w-[480px]"
            closeButton={true}
            modalLocationClass="items-center justify-center"
        >
            <div className="w-full">
                <div className="mb-5 flex h-[30px] w-full items-center justify-start">
                    {t('modal.balance')}
                </div>

                <Tabs.Root value={tab} onValueChange={handleTabChange}>
                    <Tabs.List className="mb-4 flex overflow-hidden rounded-md bg-gray-100">
                        {['deposit', 'withdraw'].map((key) => (
                            <Tabs.Trigger
                                key={key}
                                value={key}
                                className={`flex-1 py-2 text-center text-sm font-medium transition-all ${
                                    tab === key
                                        ? 'bg-[#2463EB] text-white'
                                        : 'text-black hover:bg-gray-200'
                                }`}
                            >
                                {key === 'deposit' ? t('modal.deposit') : t('modal.withdraw')}
                            </Tabs.Trigger>
                        ))}
                    </Tabs.List>

                    <Tabs.Content value={tab}>
                        <FormProvider {...methods}>
                            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                                <div>
                                    <p className="mb-1 text-center text-gray-600">
                                        {t('modal.enterAmount')}
                                    </p>

                                    <Controller
                                        name="amount"
                                        control={control}
                                        render={({ field }) => (
                                            <div className="mb-4 flex justify-between rounded-xl bg-[#EEE] px-5 py-[15px]">
                                                <InputText
                                                    {...field}
                                                    value={
                                                        field.value === 0
                                                            ? ''
                                                            : field.value.toString()
                                                    }
                                                    onChange={(e) => {
                                                        const val = e.target.value.trim();
                                                        if (val === '' || !isNaN(Number(val))) {
                                                            field.onChange(
                                                                val === ''
                                                                    ? ''
                                                                    : val === '00'
                                                                      ? '0'
                                                                      : val,
                                                            );
                                                        }
                                                    }}
                                                    placeholder="0.00"
                                                    className="w-full border-none p-0 outline-none"
                                                />
                                                <div className="w-[170px]">
                                                    <SelectFormGroup
                                                        name="currency"
                                                        label=""
                                                        options={currencies.map((currency) => ({
                                                            label: currency,
                                                            value: currency,
                                                        }))}
                                                        placeholder={currency}
                                                        currencyFlags={currencyFlags}
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    />

                                    <Button
                                        type="submit"
                                        label={
                                            !isSubmitting
                                                ? t('modal.confirmTransfer')
                                                : t('modal.submitting')
                                        }
                                        className="flex w-full items-center justify-center border border-[#2463EB] bg-white text-[#2463EB]"
                                        style={{
                                            marginTop: '15px',
                                            height: '45px',
                                            padding: '10px 22px',
                                            borderRadius: '10px',
                                        }}
                                    />

                                    <p
                                        style={{
                                            color: '#000',
                                            textAlign: 'left',
                                            fontSize: '16px',
                                            fontStyle: 'normal',
                                            fontWeight: 500,
                                            lineHeight: 'normal',
                                            marginTop: '20px',
                                            marginBottom: '12px',
                                        }}
                                    >
                                        Transaction History
                                    </p>

                                    <ScrollPanel style={{ height: '160px' }}>
                                        <div className="align-center space-y-4 pr-2">
                                            {transactions
                                                .filter((item) => item.type === tab)
                                                .map((item, i) => (
                                                    <div
                                                        key={i}
                                                        className="flex items-start justify-between"
                                                    >
                                                        <div className="text-left">
                                                            <div
                                                                style={{
                                                                    color: '#000',
                                                                    fontSize: '16px',
                                                                    fontStyle: 'normal',
                                                                    fontWeight: 500,
                                                                    lineHeight: 'normal',
                                                                }}
                                                            >
                                                                {item.label === 'Deposit'
                                                                    ? t('modal.diposit')
                                                                    : t('modal.withdraw')}
                                                            </div>
                                                            <div
                                                                style={{
                                                                    color: '#757575',
                                                                    fontSize: '14px',
                                                                    fontStyle: 'normal',
                                                                    fontWeight: 400,
                                                                    lineHeight: 'normal',
                                                                    textAlign: 'center',
                                                                }}
                                                            >
                                                                {formatDate(item.date)}
                                                            </div>
                                                        </div>
                                                        <div
                                                            className={`font-semibold ${
                                                                colorByType[
                                                                    item.type as keyof typeof colorByType
                                                                ]
                                                            } text-right`}
                                                        >
                                                            {item.type === 'withdraw' ? '-' : '+'}
                                                            {formatCurrency(Math.abs(item.value))}
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    </ScrollPanel>
                                </div>
                            </form>
                        </FormProvider>
                    </Tabs.Content>
                </Tabs.Root>
            </div>
        </ModalWrapper>
    );
};

export default BalanceModal;
