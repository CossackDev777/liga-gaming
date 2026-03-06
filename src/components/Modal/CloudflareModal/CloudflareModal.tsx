'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, FormProvider, SubmitHandler, Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import * as Yup from 'yup';
import { RootState } from '@/lib/store';
import { submitCloudflare } from '@/data/api/Tenant/cloudflareManagementTable';
import ModalWrapper from '@/components/Modal/ModalWrapper';
import { closeModal, setLoading } from '@/lib/store/slices/modalSlices/Tenant/cloudflareModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';

interface CloudflareFormData {
    apiKey: string;
}

const CloudflareModal = () => {
    const dispatch = useDispatch();
    const t = useTranslations('cloudflareManagement');

    const { isOpen, loading } = useSelector((state: RootState) => state.cloudflareModal);
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const validationSchema = Yup.object({
        apiKey: Yup.string().trim().required(t('inputfield.error')),
    });

    const methods = useForm<CloudflareFormData>({
        resolver: yupResolver(validationSchema) as Resolver<CloudflareFormData>,
        mode: 'onChange',
        defaultValues: {
            apiKey: '',
        },
    });

    const {
        handleSubmit,
        reset,
        formState: { isSubmitting, isDirty },
    } = methods;

    useEffect(() => {
        if (!isOpen) {
            reset();
        }
    }, [isOpen, reset]);

    const handleOnClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('cloudflareManagementModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    const onSubmit: SubmitHandler<CloudflareFormData> = async (values) => {
        dispatch(setLoading(true));
        try {
            const response = await submitCloudflare(tenantId, { api_token: values.apiKey });
            if (response.success) {
                toast.success(t('toast.addAPIKeySuccess'));
                dispatch(closeModal());
                reset();
            } else {
                toast.error(response.error || t('toast.failedToAddAPIKey'));
            }
        } catch (err: unknown) {
            if (err instanceof Error) {
                toast.error(err.message || t('toast.failedToAddCloudflareAccount'));
            } else {
                toast.error(String(err) || t('toast.failedToAddCloudflareAccount'));
            }
        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={() => handleOnClose()}
            closeButton
            modalLocationClass="justify-center items-center"
        >
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                    <h2 className="mb-6 text-2xl font-bold text-[#212121]">{t('modal.title')}</h2>

                    <div className="flex w-[446px] flex-col gap-2">
                        <InputTextFormGroup
                            name="apiKey"
                            label="API Key"
                            placeholder={t('inputfield.placeholder')}
                            required
                            disabled={loading || isSubmitting}
                        />
                    </div>

                    <div className="flex justify-end gap-4">
                        <button
                            type="button"
                            onClick={() => handleOnClose()}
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

export default CloudflareModal;
