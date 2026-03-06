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
    triggerStructureDataTableRefresh,
} from '@/lib/store/slices/modalSlices/AnnouncementCms/structureDataModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';

import {
    structureDataValidationSchema,
    StructureDataFormInputs,
} from '@/components/AnnouncementCms/websiteHeaderManagemnt/schema/structureDataValidationSchema';

import {
    updateStructureDataConfiguration,
    createStructureDataConfiguration,
} from '@/services/headerTagServices/structuredataService';

const TENANT_ID = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

export default function StructureDataEditModal() {
    const dispatch = useDispatch();

    const { isOpen, mode, structureDataId, structureData } = useSelector(
        (state: RootState) => state.structureDataModal,
    );

    const methods = useForm<StructureDataFormInputs>({
        resolver: yupResolver(structureDataValidationSchema),
        mode: 'onBlur',
        defaultValues: {
            context: '',
            type: '',
            name: '',
            url: '',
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
            dispatch(setCloseConfirmedModal('structureDataModal'));
            dispatch(openConfirmCloseModal());
        } else {
            reset();
            dispatch(closeModal());
        }
    }, [dispatch, reset, isDirty]);

    useEffect(() => {
        if (!isOpen) return;

        if (mode === 'edit' && structureData) {
            reset({
                context: structureData.context || '',
                type: structureData.type || '',
                name: structureData.name || '',
                url: structureData.url || '',
            });
        } else {
            reset({ context: '', type: '', name: '', url: '' });
        }
    }, [isOpen, mode, structureData, reset]);

    const handleSave: SubmitHandler<StructureDataFormInputs> = async (data) => {
        try {
            if (mode === 'add') {
                await createStructureDataConfiguration({
                    context: data.context,
                    type: data.type,
                    name: data.name,
                    url: data.url,
                    tenantId: TENANT_ID,
                });

                toast.success('Structure Data created successfully!');
                dispatch(triggerStructureDataTableRefresh());
                reset(data);
                dispatch(closeModal());
                return;
            }

            if (mode === 'edit' && structureDataId) {
                await updateStructureDataConfiguration(structureDataId, {
                    context: data.context,
                    type: data.type,
                    name: data.name,
                    url: data.url,
                });

                toast.success('Structure Data updated successfully!');
                dispatch(triggerStructureDataTableRefresh());
                reset(data);
                dispatch(closeModal());
                return;
            }

            toast.error('Cannot save: missing Structure Data ID.');
        } catch (err) {
            console.error('Failed to save structure data configuration', err);
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            toast.error(message);
        }
    };

    if (!isOpen) return null;

    const modalTitle = mode === 'edit' ? 'Edit Structure Data' : 'Add New Structure Data';

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose} closeButton addClass="w-[580px] p-6">
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleSave)}>
                    <h2 className="mb-6 text-xl font-bold text-gray-800">{modalTitle}</h2>

                    {/* @Context Field */}
                    <div className="mb-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            @Context <span className="text-red-500">*</span>
                        </label>
                        <Input
                            placeholder="Enter Context"
                            {...register('context')}
                            className={`border ${
                                errors.context ? 'border-red-500 bg-red-50' : 'border-gray-300'
                            }focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                        />
                        {errors.context && (
                            <p className="mt-1 text-xs text-red-600">{errors.context.message}</p>
                        )}
                    </div>

                    <div className="mb-4 flex gap-4">
                        {/* @Type Field */}
                        <div className="w-1/2">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                @Type <span className="text-red-500">*</span>
                            </label>
                            <Input
                                placeholder="Write @Type"
                                {...register('type')}
                                className={`border ${
                                    errors.type ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                }focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                            />
                            {errors.type && (
                                <p className="mt-1 text-xs text-red-600">{errors.type.message}</p>
                            )}
                        </div>

                        {/* Name Field */}
                        <div className="w-1/2">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Name <span className="text-red-500">*</span>
                            </label>
                            <Input
                                placeholder="Enter Name"
                                {...register('name')}
                                className={`border ${
                                    errors.name ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                }focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                            />
                            {errors.name && (
                                <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                            )}
                        </div>
                    </div>

                    {/* URL Field */}
                    <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            URL <span className="text-red-500">*</span>
                        </label>
                        <Input
                            placeholder="Enter URL"
                            {...register('url')}
                            className={`border ${
                                errors.url ? 'border-red-500 bg-red-50' : 'border-gray-300'
                            }focus:border-primary focus:ring-primary focus:ring-1 focus:outline-none`}
                        />
                        {errors.url && (
                            <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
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
