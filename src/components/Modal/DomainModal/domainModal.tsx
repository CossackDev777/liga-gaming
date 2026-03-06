'use client';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, FormProvider, SubmitHandler, Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import * as Yup from 'yup';

import ModalWrapper from '@/components/Modal/ModalWrapper';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { MultiSelectFormField } from '@/components/HookForms/FormFields/MultiSelectFormGroup';

import {
    closeModal,
    setIsDirty,
    setMode,
} from '@/lib/store/slices/modalSlices/Tenant/domainModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import { RootState } from '@/lib/store';
import { DomainDataType, DomainTabledata } from '@/types/domainTypes';
import { flags } from '@/utils/flagsUtil';
import {
    fetchDomainTypes,
    submitDomain,
    isDomainPostResponse,
} from '@/data/api/Tenant/domainManagementTable';
import { fetchAllCloudflareAccounts } from '@/data/api/Tenant/cloudflareManagementTable';
import { addDomain } from '@/lib/store/slices/tableSlices/Tenant/domainManagementTableSlice';

const countries = [
    { label: 'Malaysia', value: 'MY' },
    { label: 'Thailand', value: 'TH' },
    { label: 'Philippines', value: 'PH' },
    { label: 'United States', value: 'US' },
    { label: 'Canada', value: 'CA' },
    { label: 'United Kingdom', value: 'GB' },
    { label: 'China', value: 'ZH' },
];

const DomainModal = () => {
    const dispatch = useDispatch();
    const t = useTranslations('domainManagement');
    const [typeOptions, setTypeOptions] = useState<string[]>([]);
    const [cloudflareAccountsOption, setCloudflareAccountsOption] = useState<
        Record<string, string>[]
    >([]);
    const { isOpen, isDirty, mode, domainData } = useSelector(
        (state: RootState) => state.domainModal,
    );
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const validationSchema = Yup.object({
        domain: Yup.string().trim().required(t('inputfield.error.domainNameRequired')),
        type: Yup.string()
            .oneOf(['primary', 'affiliate'], t('inputfield.error.domainTypeRequired'))
            .required(t('inputfield.error.domainTypeRequired')),
        cloudflare_account_id: Yup.string().required(t('inputfield.error.cloudflareRequired')),
        default_affiliate_code: Yup.string().trim().notRequired(),
        redirect_url: Yup.string().url(t('inputfield.error.invalidURL')).notRequired(),
        allowed_countries: Yup.array().notRequired(),
    });

    const methods = useForm<DomainDataType>({
        resolver: yupResolver(validationSchema) as Resolver<DomainDataType>,
        mode: 'onChange',
    });
    useEffect(() => {
        const defaultValues =
            mode === 'add'
                ? {
                      domain: '',
                      type: undefined,
                      cloudflare_account_id: '',
                      default_affiliate_code: '',
                      redirect_url: '',
                      allowed_countries: [],
                  }
                : {
                      domain_id: domainData.domain_id,
                      domain: domainData.domain,
                      type: domainData.type,
                      cloudflare_account_id: domainData.cloudflare_account?.id,
                      default_affiliate_code: domainData.default_affiliate_code,
                      redirect_url: domainData.redirect_url,
                      allowed_countries: domainData.allowed_countries,
                  };

        methods.reset(defaultValues);
    }, [mode, domainData, methods]);

    const {
        handleSubmit,
        reset,
        formState: { isSubmitting, isDirty: formIsDirty },
    } = methods;

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    useEffect(() => {
        if (!tenantId) return;
        const fetchData = async () => {
            try {
                const accounts = await fetchAllCloudflareAccounts();
                setCloudflareAccountsOption(accounts);
                const types = await fetchDomainTypes(tenantId);

                setTypeOptions(types);
                setTypeOptions(
                    (types || []).filter(
                        (type): type is string => typeof type === 'string' && type.length > 0,
                    ),
                );
            } catch (error) {
                console.error('Error loading data:', error);
            }
        };
        fetchData();
    }, [tenantId]);

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('domainManagementModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(setMode('add'));
            dispatch(closeModal());
        }
        reset();
    };

    const onSubmit: SubmitHandler<DomainDataType> = async (values) => {
        try {
            const response = await submitDomain(mode, tenantId, values);
            if (response.success) {
                if (mode === 'add') {
                    const newDomain: DomainTabledata = {
                        domain_id: isDomainPostResponse(response.data)
                            ? response.data.domain_id
                            : '',
                        domain: values.domain || '',
                        type: values.type || '',
                        code: values.default_affiliate_code || '-',
                        redirect: values.redirect_url || '-',
                        countries:
                            Array.isArray(values.allowed_countries) &&
                            values.allowed_countries.length > 0
                                ? values.allowed_countries
                                : [],
                        ns1: isDomainPostResponse(response.data)
                            ? response.data.dns_status.nameservers?.[0]
                            : '',
                        ns2: isDomainPostResponse(response.data)
                            ? response.data.dns_status.nameservers?.[1]
                            : '',
                        status: isDomainPostResponse(response.data)
                            ? response.data.status
                            : 'pending',
                    };
                    dispatch(addDomain(newDomain));
                }
                toast.success(
                    mode === 'edit' ? t('toast.domainEditSuccess') : t('toast.domainAddSuccess'),
                );
                dispatch(closeModal());
                reset();
            } else {
                toast.error(response.error || t('toast.domainSubmitFailed'));
            }
        } catch (err: unknown) {
            if (err instanceof Error) {
                toast.error(err.message || t('toast.domainSubmitFailed'));
            } else {
                toast.error(String(err) || t('toast.domainSubmitFailed'));
            }
        }
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleClose}
            closeButton
            modalLocationClass="items-center justify-center"
        >
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                    <h2 className="mb-4 text-2xl font-bold text-[#212121]">
                        {mode !== 'add' ? t('modal.editTitle') : t('modal.addTitle')}
                    </h2>

                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <InputTextFormGroup
                                name="domain"
                                label={t('inputfield.title.domainName')}
                                placeholder={t('inputfield.placeholder.domainName')}
                                required
                                disabled={mode === 'edit'}
                            />

                            <SelectFormGroup
                                name="type"
                                label={t('inputfield.title.domainType')}
                                options={typeOptions.map((type) => ({
                                    label: t(`inputfield.typeOptions.${type}`),
                                    value: type,
                                }))}
                                placeholder={t('inputfield.placeholder.domainType')}
                                required
                            />

                            <InputTextFormGroup
                                name="redirect_url"
                                label={t('inputfield.title.redirectURL')}
                                placeholder="https://example.com"
                                showToggle
                            />
                        </div>

                        <div className="space-y-4">
                            <SelectFormGroup
                                name="cloudflare_account_id"
                                label={t('inputfield.title.cloudflareAccount')}
                                options={cloudflareAccountsOption.map((account) => ({
                                    label: account.email,
                                    value: account.id,
                                }))}
                                placeholder={t('inputfield.placeholder.cloudflare')}
                                required
                            />

                            <InputTextFormGroup
                                name="default_affiliate_code"
                                label={t('inputfield.title.defaultAffiliateCode')}
                                placeholder={t('inputfield.placeholder.defaultAffiliateCode')}
                            />

                            <MultiSelectFormField
                                name="allowed_countries"
                                label="Country Accessibility"
                                required
                                options={countries}
                                placeholder="Select country"
                                flags={flags}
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
                            {isSubmitting
                                ? t('modal.submitting')
                                : mode === 'add'
                                  ? t('modal.add_btn')
                                  : t('modal.save_btn')}
                        </button>
                    </div>
                </form>
            </FormProvider>
        </ModalWrapper>
    );
};

export default DomainModal;
