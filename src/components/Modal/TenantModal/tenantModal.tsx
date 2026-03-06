'use client';

import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import { FormProvider, useForm, SubmitHandler, Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import ModalWrapper from '@/components/Modal/ModalWrapper';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { MultiSelectFormField } from '@/components/HookForms/FormFields/MultiSelectFormGroup';
import { IpListInputTextFormGroup } from '@/components/HookForms/FormFields/IpListInputTextFormGroup';

import {
    closeModal,
    setIsDirty,
    setMode,
} from '@/lib/store/slices/modalSlices/Tenant/tenantModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    openModal as openStatusModal,
    setMode as setStatusMode,
    setUsername,
    setPassword,
} from '@/lib/store/slices/modalSlices/Tenant/addTenantStatusModalSlice';
import { addTenant } from '@/lib/store/slices/tableSlices/Tenant/tenantManagementTableSlice';
import { RootState } from '@/lib/store';
import { TenantAddDataType } from '@/types/tenantTypes';
import { PtManagementTableDataType } from '@/types/ptTypes';
import {
    submitAddTenant,
    fetchTimezoneOptions,
    fetchCurrencyOptions,
    fetchLanguageOptions,
    fetchPtTemplate,
} from '@/data/api/Tenant/tenantManagementTable';

const TenantModal = () => {
    const dispatch = useDispatch();
    const t = useTranslations('tenantManagement');

    const [timezoneOptions, setTimezoneOptions] = useState<string[]>([]);
    const [ptOptions, setPtOptions] = useState<PtManagementTableDataType[]>([]);
    const [currencyOptions, setCurrencyOptions] = useState<string[]>([]);
    const [languageOptions, setLanguageOptions] = useState<string[]>([]);

    const { isOpen, isDirty, mode, tenantData } = useSelector(
        (state: RootState) => state.tenantModal,
    );
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const tenants = useSelector((state: RootState) => state.tenantManagementTable.tenants);

    const ipRegex = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;

    const validationSchema = Yup.object({
        root_admin_username: Yup.string().trim().required(t('inputfield.error.usernameRequired')),
        root_admin_password: Yup.string().required(t('inputfield.error.passwordRequired')),
        nickname: Yup.string().trim().required(t('inputfield.error.nicknameRequired')),
        timezone: Yup.string().required(t('inputfield.error.countryTimezoneRequired')),
        accepted_currencies: Yup.array().notRequired(),
        language: Yup.array().required(),
        ptTemplate: Yup.string().required(t('inputfield.error.ptTemplateRequired')),
        whitelistIp: Yup.array()
            .of(
                Yup.string()
                    .transform((val) => {
                        if (val && typeof val === 'object' && 'value' in val) {
                            return String(val.value).replace(/"/g, '');
                        }
                        return val;
                    })
                    .matches(ipRegex, 'Invalid IP address')
                    .required('IP address is required'),
            )
            .notRequired(),
    });

    const methods = useForm<TenantAddDataType>({
        resolver: yupResolver(validationSchema) as unknown as Resolver<TenantAddDataType>,
        mode: 'onChange',
        defaultValues: tenantData,
    });

    const {
        formState: { isDirty: formIsDirty, isSubmitting },
        reset,
        handleSubmit,
    } = methods;

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    useEffect(() => {
        if (!tenantId) return;
        let cancelled = false;

        (async () => {
            try {
                const [ptTemplates, timezones, currencies] = await Promise.all([
                    fetchPtTemplate(),
                    fetchTimezoneOptions(),
                    fetchCurrencyOptions(),
                    fetchLanguageOptions(),
                ]);
                if (cancelled) return;
                setPtOptions(ptTemplates);
                setTimezoneOptions(timezones);
                setCurrencyOptions(currencies);
                setLanguageOptions(languages);
            } catch (err) {
                console.error('Error loading data:', err);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [tenantId]);

    useEffect(() => {
        if (isOpen && tenantData) reset(tenantData);
    }, [isOpen, tenantData, reset]);

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('tenantManagementModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(setMode('add'));
            dispatch(closeModal());
        }
    };

    const onSubmit: SubmitHandler<TenantAddDataType> = async (values) => {
        const exists = tenants.some((t) => t.code === values.tenantCode);
        if (exists) {
            methods.setError('tenantCode', {
                type: 'manual',
                message: 'Tenant Code already exists',
            });
            return;
        }

        try {
            const response = await submitAddTenant(values);

            if (response.success && response.data) {
                toast.success(t('toast.tenantAddSuccess'));

                dispatch(setStatusMode('success'));
                dispatch(setUsername(values.root_admin_username));
                dispatch(setPassword(values.root_admin_password));

                if (mode === 'add') {
                    dispatch(
                        addTenant({
                            id: response.data.id,
                            code: response.data.code,
                            name: response.data.name,
                            type: response.data.type,
                            status: response.data.status,
                            parent_name: response.data.parent_name,
                            pt_template_id: response.data.pt_template_id,
                            pt_template_name: response.data.pt_template_name,
                            balance_usd: response.data.balance_usd,
                            created_at: response.data.created_at,
                            updated_at: response.data.updated_at,
                        }),
                    );
                }

                dispatch(closeModal());
                dispatch(openStatusModal());
                reset();
            } else {
                dispatch(setStatusMode('failed'));
                toast.error(response.error || (mode === 'edit' && t('toast.tenantSubmitFailed')));
                dispatch(closeModal());
                dispatch(openStatusModal());
                reset();
            }
        } catch (err: unknown) {
            if (err instanceof Error) toast.error(err.message || t('toast.tenantSubmitFailed'));
            else toast.error(String(err) || t('toast.tenantSubmitFailed'));
        }
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleClose}
            closeButton
            addClass="w-[720px]"
            modalLocationClass="items-center justify-center"
        >
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                    <h2 className="mb-4 text-2xl font-bold text-[#212121]">
                        {mode === 'edit' ? t('modal.editTitle') : t('modal.addTitle')}
                    </h2>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-5">
                            <InputTextFormGroup
                                name="root_admin_username"
                                label={t('inputfield.title.UserName')}
                                placeholder={t('inputfield.placeholder.UserName')}
                                required
                            />
                            <InputTextFormGroup
                                name="nickname"
                                label={t('inputfield.title.AccountNickname')}
                                placeholder={t('inputfield.placeholder.AccountNickname')}
                                required
                            />
                            <SelectFormGroup
                                name="timezone"
                                label={t('inputfield.title.CountryTimezone')}
                                options={timezoneOptions.map((tz) => ({ label: tz, value: tz }))}
                                placeholder={t('inputfield.placeholder.CountryTimezone')}
                                required
                            />
                            <MultiSelectFormField
                                name="accepted_currencies"
                                label={t('inputfield.title.Currency')}
                                required
                                options={currencyOptions.map((c) => ({ label: c, value: c }))}
                                placeholder="Add currency"
                            />
                        </div>

                        <div className="space-y-5">
                            <InputTextFormGroup
                                name="root_admin_password"
                                type="password"
                                label={t('inputfield.title.Password')}
                                placeholder={t('inputfield.placeholder.Password')}
                                required
                            />
                            <MultiSelectFormField
                                name="language"
                                label={t('inputfield.title.language')}
                                options={languageOptions.map((l) => ({ label: l, value: l }))}
                                placeholder={t('inputfield.placeholder.language')}
                                required
                            />
                            <SelectFormGroup
                                name="ptTemplate"
                                label={t('inputfield.title.PT%Template')}
                                options={ptOptions.map((pt) => ({ label: pt.name, value: pt.id }))}
                                placeholder={t('inputfield.placeholder.PTTemplate')}
                                required
                            />
                            <IpListInputTextFormGroup
                                name="whitelistIp"
                                label="White Listed IP"
                                required
                                showToggle
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-4 pt-4">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-xl border border-[#e0e0e0] px-6 py-3 text-[#757575] hover:bg-[#fafafa] disabled:opacity-50"
                        >
                            {t('modal.discard_btn')}
                        </button>
                        <button
                            type="submit"
                            className="rounded-xl bg-[#2463eb] px-6 py-3 text-white hover:bg-[#2463eb]/90 disabled:opacity-60"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? t('modal.submitting') : t('modal.add_btn')}
                        </button>
                    </div>
                </form>
            </FormProvider>
        </ModalWrapper>
    );
};

export default TenantModal;
