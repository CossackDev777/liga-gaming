'use client';

import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, SubmitHandler, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import ModalWrapper from '@/components/Modal/ModalWrapper';
import { RootState } from '@/lib/store';
import {
    closeModal,
    triggerCustomScriptTableRefresh,
} from '@/lib/store/slices/modalSlices/AnnouncementCms/customScriptModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';

import {
    customScriptValidationSchema,
    CustomScriptFormInputs,
} from '@/components/AnnouncementCms/websiteHeaderManagemnt/schema/customScriptValidationSchema';

import { updateCustomScriptConfiguration } from '@/services/headerTagServices/customScriptService';
import { LockIcon } from 'lucide-react';

export default function CustomScriptModal() {
    const dispatch = useDispatch();

    const { isOpen, customScriptId, customScriptData } = useSelector(
        (state: RootState) => state.customScriptModal,
    );

    const methods = useForm<CustomScriptFormInputs>({
        resolver: yupResolver(customScriptValidationSchema),
        mode: 'onBlur',
    });

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting, isDirty },
    } = methods;

    const handleClose = useCallback(() => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('customScriptModal'));
            dispatch(openConfirmCloseModal());
        } else {
            reset();
            dispatch(closeModal());
        }
    }, [dispatch, reset, isDirty]);

    useEffect(() => {
        if (!isOpen) return;

        if (customScriptData) {
            reset({
                domainName: customScriptData.domainName || '',
                gARoot: customScriptData.gARoot || '',
                gATenant: customScriptData.gATenant || '',
                fbPixelRoot: customScriptData.fbPixelRoot || '',
                fbPixelTenant: customScriptData.fbPixelTenant || '',
                tiktokPixelRoot: customScriptData.tiktokPixelRoot || '',
                tiktokPixelTenant: customScriptData.tiktokPixelTenant || '',
                seoClarityRoot: customScriptData.seoClarityRoot || '',
                seoClarityTenant: customScriptData.seoClarityTenant || '',
            });
        } else {
            reset();
        }
    }, [isOpen, customScriptData, reset]);

    const handleSave: SubmitHandler<CustomScriptFormInputs> = async (data) => {
        try {
            if (customScriptId) {
                await updateCustomScriptConfiguration(customScriptId, {
                    gARoot: data.gARoot,
                    gATenant: data.gATenant,
                    fbPixelRoot: data.fbPixelRoot,
                    fbPixelTenant: data.fbPixelTenant,
                    tiktokPixelRoot: data.tiktokPixelRoot,
                    tiktokPixelTenant: data.tiktokPixelTenant,
                    seoClarityRoot: data.seoClarityRoot,
                    seoClarityTenant: data.seoClarityTenant,
                });

                toast.success('Custom Script updated successfully!');
                dispatch(triggerCustomScriptTableRefresh());
                reset(data);
                dispatch(closeModal());
                return;
            }
            toast.error('Cannot save: missing Custom Script ID.');
        } catch (err) {
            console.error('Failed to save custom script configuration', err);
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            toast.error(message);
        }
    };

    if (!isOpen) return null;

    const modalTitle = 'Edit Custom Script';

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleClose}
            closeButton
            addClass="w-[700px] max-h-[90vh] overflow-y-auto p-6"
        >
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleSave)}>
                    <h2 className="mb-6 text-xl font-bold text-gray-800">{modalTitle}</h2>

                    {/* Domain Name Field */}
                    <div className="mb-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Domain Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <Input
                                placeholder="Enter Domain Name"
                                disabled
                                {...register('domainName')}
                                className={`border pr-10 ${
                                    errors.domainName
                                        ? 'border-red-500 bg-red-50'
                                        : 'border-gray-300'
                                } focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                            />
                            <LockIcon className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        </div>
                        {errors.domainName && (
                            <p className="mt-1 text-xs text-red-600">{errors.domainName.message}</p>
                        )}
                    </div>

                    {/* Google Analytics Section */}
                    <div className="mb-4">
                        <div className="flex gap-4">
                            <div className="w-1/2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    GA (Root)
                                </label>
                                <Input
                                    placeholder="Enter GA Root"
                                    {...register('gARoot')}
                                    className={`border ${
                                        errors.gARoot
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-gray-300'
                                    } focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                                />
                                {errors.gARoot && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.gARoot.message}
                                    </p>
                                )}
                            </div>

                            <div className="w-1/2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    GA (Tenant)
                                </label>
                                <Input
                                    placeholder="Enter GA Tenant"
                                    {...register('gATenant')}
                                    className={`border ${
                                        errors.gATenant
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-gray-300'
                                    } focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                                />
                                {errors.gATenant && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.gATenant.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Facebook Pixel Section */}
                    <div className="mb-4">
                        <div className="flex gap-4">
                            <div className="w-1/2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    FB Pixel (Root)
                                </label>
                                <Input
                                    placeholder="Enter FB Pixel Root"
                                    {...register('fbPixelRoot')}
                                    className={`border ${
                                        errors.fbPixelRoot
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-gray-300'
                                    } focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                                />
                                {errors.fbPixelRoot && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.fbPixelRoot.message}
                                    </p>
                                )}
                            </div>

                            <div className="w-1/2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    FB Pixel (Tenant)
                                </label>
                                <Input
                                    placeholder="Enter FB Pixel Tenant"
                                    {...register('fbPixelTenant')}
                                    className={`border ${
                                        errors.fbPixelTenant
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-gray-300'
                                    } focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                                />
                                {errors.fbPixelTenant && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.fbPixelTenant.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* TikTok Pixel Section */}
                    <div className="mb-4">
                        <div className="flex gap-4">
                            <div className="w-1/2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    TikTok Pixel (Root)
                                </label>
                                <Input
                                    placeholder="Enter TikTok Pixel Root"
                                    {...register('tiktokPixelRoot')}
                                    className={`border ${
                                        errors.tiktokPixelRoot
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-gray-300'
                                    } focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                                />
                                {errors.tiktokPixelRoot && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.tiktokPixelRoot.message}
                                    </p>
                                )}
                            </div>

                            <div className="w-1/2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    TikTok Pixel (Tenant)
                                </label>
                                <Input
                                    placeholder="Enter TikTok Pixel Tenant"
                                    {...register('tiktokPixelTenant')}
                                    className={`border ${
                                        errors.tiktokPixelTenant
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-gray-300'
                                    } focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                                />
                                {errors.tiktokPixelTenant && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.tiktokPixelTenant.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* SEO Clarity Section */}
                    <div className="mb-8">
                        <div className="flex gap-4">
                            <div className="w-1/2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    SeoClarity (Root)
                                </label>
                                <Input
                                    placeholder="Enter SEO Clarity Root"
                                    {...register('seoClarityRoot')}
                                    className={`border ${
                                        errors.seoClarityRoot
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-gray-300'
                                    } focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                                />
                                {errors.seoClarityRoot && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.seoClarityRoot.message}
                                    </p>
                                )}
                            </div>

                            <div className="w-1/2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    SeoClarity (Tenant)
                                </label>
                                <Input
                                    placeholder="Enter SEO Clarity Tenant"
                                    {...register('seoClarityTenant')}
                                    className={`border ${
                                        errors.seoClarityTenant
                                            ? 'border-red-500 bg-red-50'
                                            : 'border-gray-300'
                                    } focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                                />
                                {errors.seoClarityTenant && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.seoClarityTenant.message}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <Button
                            type="button"
                            onClick={handleClose}
                            variant="outline"
                            className="rounded-lg border border-gray-300 bg-gray-100 text-gray-500 hover:bg-gray-200"
                            disabled={isSubmitting}
                        >
                            Discard
                        </Button>

                        <Button
                            type="submit"
                            className="rounded-md bg-blue-500 px-5 py-2 text-white hover:bg-blue-600 disabled:bg-gray-400"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Saving...' : 'Save'}
                        </Button>
                    </div>
                </form>
            </FormProvider>
        </ModalWrapper>
    );
}
