'use client';

import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { RootState } from '@/lib/store';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { toast } from 'react-toastify';
import { useTranslations } from 'next-intl';
import * as Yup from 'yup';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    setIsDirty,
    setIsOnBack,
} from '@/lib/store/slices/modalSlices/Tenant/themeConfigurationSlice';
import { ThemeFullInfoType } from '@/types/themeTypes';
import { FaTrashCan } from 'react-icons/fa6';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { TextAreaFormGroup } from '@/components/HookForms/FormFields/TextAreaFormGroup';
import { editTheme, deleteTheme } from '@/data/api/Tenant/themeManagementTable';
import {
    deleteTheme as deleteThemeStore,
    editTheme as editThemeStore,
} from '@/lib/store/slices/tableSlices/Tenant/themeManagementTableSlice';
import { FormProvider, useForm, SubmitHandler, Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import DeleteConfirmationDialog from '@/components/Dialog/DeleteConfirmationDialog';
export interface SettingsTab {
    key: string;
    label: string;
    content: React.ReactNode;
}

interface ThemeSettingsPageProps {
    theme: ThemeFullInfoType;
    onBack: () => void;
}

export default function ThemeEditPage({ theme, onBack }: ThemeSettingsPageProps) {
    const [error, setError] = useState<string | null>(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const dispatch = useDispatch();
    const t = useTranslations('themeManagement');
    const { isDirty, isOnBack } = useSelector((state: RootState) => state.themeConfiguration);

    const validationSchema = Yup.object({
        id: Yup.string().required(),
        name: Yup.string().required(),
        description: Yup.string().trim().required(),
        status: Yup.mixed<'active' | 'inactive'>().oneOf(['active', 'inactive']).required(),
        version: Yup.string().required(),
        cloudfront_origin_domain: Yup.string().trim().required(),
        cloudfront_distribution_id: Yup.string().notRequired(),
        created_at: Yup.number().required(),
        updated_at: Yup.number().required(),
    });

    const methods = useForm<ThemeFullInfoType>({
        resolver: yupResolver(validationSchema) as Resolver<ThemeFullInfoType>,
        mode: 'onChange',
        defaultValues: theme,
    });

    const {
        formState: { isDirty: formIsDirty },
        reset,
    } = methods;

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    useEffect(() => {
        if (isOnBack) {
            onBack();
            dispatch(setIsOnBack(false));
        }
    }, [isOnBack, onBack, dispatch]);

    useEffect(() => {
        reset(theme);
    }, [theme, reset]);

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('themeConfiguration'));
            dispatch(openConfirmCloseModal());
        } else {
            onBack();
        }
    };

    const handleSubmit: SubmitHandler<ThemeFullInfoType> = async (values) => {
        const updated_values = {
            description: values.description,
            cloudfront_origin_domain: values.cloudfront_origin_domain,
        };
        const response = await editTheme(theme.id, updated_values);
        if (response.success) {
            toast.success(t('toast.updateThemeSuccess'));
            dispatch(
                editThemeStore({
                    ...values,
                    application_endpoint: values.cloudfront_origin_domain,
                }),
            );
            onBack();
        } else {
            toast.error(t('toast.updateThemeFailed'));
            setError('error');
        }
    };

    const deleteSubmit = async () => {
        const response = await deleteTheme(theme.id);
        if (response) {
            dispatch(deleteThemeStore(theme.id));
            onBack();
        } else {
            toast.error(t('toast.deleteThemeFailed'));
            setError('error');
        }
    };

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Theme</h3>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full rounded-2xl bg-white p-6 shadow-[0px_0px_10px_rgba(0,0,0,0.05)]">
            <div className="mb-6">
                <Button
                    variant="ghost"
                    onClick={handleClose}
                    className="flex h-auto cursor-pointer items-center gap-2 p-0 text-gray-600 hover:text-gray-900"
                >
                    <ArrowLeft size={20} />
                    Back to User Management
                </Button>
            </div>

            <div className="w-full bg-white">
                <FormProvider {...methods}>
                    <form
                        onSubmit={methods.handleSubmit(handleSubmit)}
                        className="flex flex-col gap-6"
                    >
                        <div className="mb-[30px] flex justify-between">
                            <div>
                                <div className="text-lg font-semibold">{theme.name}</div>
                                <div className="flex text-gray-500">
                                    <span>
                                        Created At:{' '}
                                        {new Date(theme.created_at * 1000).toLocaleString('en-GB', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: '2-digit',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: false,
                                        })}
                                    </span>
                                    <span className="mx-4">|</span>
                                    <span>
                                        Updated At:{' '}
                                        {new Date(theme.updated_at * 1000).toLocaleString('en-GB', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: '2-digit',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: false,
                                        })}
                                    </span>
                                </div>
                            </div>
                            <Button
                                type="button"
                                onClick={() => setShowDeleteDialog(true)}
                                className="flex cursor-pointer items-center gap-2 rounded-lg border border-pink-500 bg-white px-6 py-3 text-pink-500 hover:bg-pink-50 disabled:opacity-60"
                            >
                                <FaTrashCan />
                                <span className="text-sm">Delete</span>
                            </Button>
                        </div>

                        <div className="text-md mb-[30px] flex w-full items-center text-gray-500">
                            <span>Details</span>
                            <div className="ml-[10px] flex-grow pl-4">
                                <hr className="w-full" />
                            </div>
                        </div>

                        <div className="mb-5">
                            <p className="text-lg font-semibold">
                                {t('edit.cloudfrontOriginDomain')}
                            </p>
                            <InputTextFormGroup name="cloudfront_origin_domain" label="" />
                        </div>

                        <div className="mb-[30px]">
                            <p className="text-lg font-semibold">{t('edit.description')}</p>
                            <TextAreaFormGroup name="description" label="" />
                        </div>

                        <div className="flex justify-end gap-4">
                            <Button
                                type="button"
                                className="cursor-pointer rounded-lg border border-[#e0e0e0] bg-[#fafafa] px-6 py-3 text-[#757575] disabled:opacity-50"
                                onClick={handleClose}
                            >
                                {t('edit.discard_btn')}
                            </Button>
                            <Button
                                type="submit"
                                disabled={!isDirty}
                                className="cursor-pointer rounded-lg bg-[#2463eb] px-6 py-3 text-white hover:bg-[#2463eb]/90 disabled:opacity-60"
                            >
                                {t('edit.save_btn')}
                            </Button>
                        </div>
                    </form>
                </FormProvider>
            </div>
            <DeleteConfirmationDialog
                open={showDeleteDialog}
                onConfirm={() => {
                    deleteSubmit();
                    setShowDeleteDialog(false);
                }}
                onCancel={() => setShowDeleteDialog(false)}
            />
        </div>
    );
}
