'use client';

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import { useForm, FormProvider, SubmitHandler, Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';

import ModalWrapper from '@/components/Modal/ModalWrapper';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { TextAreaFormGroup } from '@/components/HookForms/FormFields/TextAreaFormGroup';

import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setLoading,
    setIsDirty,
} from '@/lib/store/slices/modalSlices/Tenant/themeModalSlice';
import { addTheme } from '@/lib/store/slices/tableSlices/Tenant/themeManagementTableSlice';
import { submitTheme } from '@/data/api/Tenant/themeManagementTable';
import { RootState } from '@/lib/store';

type ThemeFormValues = {
    name: string;
    cloudfrontOriginDomain: string;
    cloudfrontDistributionId: string;
    description: string;
};

const ThemeModal = () => {
    const dispatch = useDispatch();
    const t = useTranslations('themeManagement');
    const { isOpen, loading, isDirty } = useSelector((state: RootState) => state.themeModal);

    const validationSchema = Yup.object({
        name: Yup.string().trim().required(t('inputfield.error.name')),
        cloudfrontOriginDomain: Yup.string()
            .trim()
            .required(t('inputfield.error.cloudfrontOriginDomain')),
        cloudfrontDistributionId: Yup.string()
            .trim()
            .required(t('inputfield.error.cloudfrontDistributionId')),
        description: Yup.string().trim().required(t('inputfield.error.description')),
    });

    const methods = useForm<ThemeFormValues>({
        resolver: yupResolver(validationSchema) as Resolver<ThemeFormValues>,
        mode: 'onChange',
        defaultValues: {
            name: '',
            cloudfrontOriginDomain: '',
            cloudfrontDistributionId: '',
            description: '',
        },
    });

    const {
        handleSubmit,
        reset,
        formState: { isDirty: formIsDirty },
    } = methods;

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    const handleOnClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('themeModal'));
            dispatch(openConfirmCloseModal());
        } else {
            reset();
            dispatch(closeModal());
        }
    };

    const onSubmit: SubmitHandler<ThemeFormValues> = async (values) => {
        dispatch(setLoading(true));
        try {
            const u_values = {
                name: values.name,
                description: values.description,
                cloudfront_distribution_id: values.cloudfrontDistributionId,
                cloudfront_origin_domain: values.cloudfrontOriginDomain,
            };
            const response = await submitTheme(u_values);
            if (response.success) {
                dispatch(
                    addTheme({
                        id: response.data!.id,
                        name: response.data!.name,
                        description: response.data!.description,
                        application_endpoint: response.data!.cloudfront_url,
                        created_at: response.data!.created_at,
                        updated_at: 0,
                    }),
                );
                toast.success(t('toast.addThemeSuccess'));
                dispatch(closeModal());
                reset();
            } else {
                toast.error(response.error || t('toast.failedToAddTheme'));
            }
        } catch (err: unknown) {
            if (err instanceof Error) {
                toast.error(err.message || t('toast.failedToAddTheme'));
            } else {
                toast.error(String(err) || t('toast.failedToAddTheme'));
            }
        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleOnClose}
            closeButton
            modalLocationClass="justify-center items-center"
        >
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                    <h2 className="mb-6 text-2xl font-bold text-[#212121]">{t('modal.title')}</h2>

                    <div className="flex justify-between gap-2">
                        <InputTextFormGroup
                            name="name"
                            label="Theme Name"
                            placeholder={t('inputfield.placeholder.name')}
                            required
                            disabled={loading}
                        />
                        <InputTextFormGroup
                            name="cloudfrontOriginDomain"
                            label="Cloudfront Domain Origin"
                            placeholder={t('inputfield.placeholder.cloudfrontOriginDomain')}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="flex justify-between gap-2">
                        <InputTextFormGroup
                            name="cloudfrontDistributionId"
                            label="Cloudfront Distribution Id"
                            placeholder={t('inputfield.placeholder.cloudfrontDistributionId')}
                            required
                            disabled={loading}
                        />
                    </div>

                    <TextAreaFormGroup
                        name="description"
                        label="Description"
                        placeholder={t('inputfield.placeholder.description')}
                        required
                        disabled={loading}
                    />

                    <div className="flex justify-end gap-4">
                        <button
                            type="button"
                            onClick={handleOnClose}
                            className="rounded-xl border border-[#e0e0e0] px-6 py-3 text-[#757575] hover:bg-[#fafafa] disabled:opacity-50"
                        >
                            {t('modal.discard_btn')}
                        </button>
                        <button
                            type="submit"
                            className="rounded-xl bg-[#2463eb] px-6 py-3 text-white hover:bg-[#2463eb]/90 disabled:opacity-60"
                            disabled={loading}
                        >
                            {loading ? t('modal.submitting') : t('modal.add_btn')}
                        </button>
                    </div>
                </form>
            </FormProvider>
        </ModalWrapper>
    );
};

export default ThemeModal;
