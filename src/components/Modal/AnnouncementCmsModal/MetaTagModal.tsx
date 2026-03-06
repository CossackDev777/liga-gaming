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
    triggerMetaTagTableRefresh,
} from '@/lib/store/slices/modalSlices/AnnouncementCms/metaTagModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';

import {
    metaTagValidationSchema,
    MetaTagFormInputs,
} from '@/components/AnnouncementCms/websiteHeaderManagemnt/schema/metaTagValidationSchema';

import {
    updateMetatagConfiguration,
    createMetatagConfiguration,
} from '@/services/headerTagServices/metaTagService';

const TENANT_ID = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

export default function MetaTagEditModal() {
    const dispatch = useDispatch();

    const { isOpen, mode, metaTagId, metaTagData } = useSelector(
        (state: RootState) => state.metaTagModal,
    );

    const methods = useForm<MetaTagFormInputs>({
        resolver: yupResolver(metaTagValidationSchema),
        mode: 'onBlur',
        defaultValues: {
            name: '',
            content: '',
        },
    });

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting, isDirty },
    } = methods;

    const handleClose = useCallback(() => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('metatagModal'));
            dispatch(openConfirmCloseModal());
        } else {
            reset();
            dispatch(closeModal());
        }
    }, [dispatch, reset, isDirty]);

    useEffect(() => {
        if (!isOpen) return;

        if (mode === 'edit' && metaTagData) {
            reset({
                name: metaTagData.name,
                content: metaTagData.content,
            });
        } else {
            reset({ name: '', content: '' });
        }
    }, [isOpen, mode, metaTagData, reset]);

    const handleSave: SubmitHandler<MetaTagFormInputs> = async (data) => {
        try {
            if (mode === 'add') {
                await createMetatagConfiguration({
                    name: data.name,
                    content: data.content,
                    tenant_id: TENANT_ID,
                });

                toast.success('Meta Tag created successfully!');
                dispatch(triggerMetaTagTableRefresh());
                reset(data);
                dispatch(closeModal());
                return;
            }

            if (mode === 'edit' && metaTagId) {
                await updateMetatagConfiguration(metaTagId, {
                    name: data.name,
                    content: data.content,
                    tenant_id: TENANT_ID,
                });

                toast.success('Meta Tag updated successfully!');
                dispatch(triggerMetaTagTableRefresh());
                reset(data);
                dispatch(closeModal());
                return;
            }

            toast.error('Cannot save: missing meta tag ID.');
        } catch (err) {
            console.error('Failed to save meta tag configuration', err);
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            toast.error(message);
        }
    };

    if (!isOpen) return null;

    const modalTitle = mode === 'edit' ? 'Edit Meta Tag' : 'Add New Meta Tag';

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose} closeButton addClass="w-[480px] p-6">
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleSave)}>
                    <h2 className="mb-6 text-xl font-bold text-gray-800">{modalTitle}</h2>

                    <div className="mb-6">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                            placeholder="Enter Name"
                            {...register('name')}
                            className={`border ${
                                errors.name ? 'border-red-500 bg-red-50' : 'border-gray-300'
                            }`}
                        />
                        {errors.name && (
                            <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                        )}
                    </div>

                    <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Content <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            placeholder="Enter Content"
                            rows={4}
                            {...register('content')}
                            className={`w-full rounded-lg border p-3 text-sm focus:ring-2 focus:ring-blue-500 ${
                                errors.content ? 'border-red-500 bg-red-50' : 'border-gray-300'
                            }`}
                        />
                        {errors.content && (
                            <p className="mt-1 text-xs text-red-600">{errors.content.message}</p>
                        )}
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
