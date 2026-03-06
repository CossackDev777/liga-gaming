'use client';

import { useEffect, useCallback, useState } from 'react';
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
    triggerLinkTagTableRefresh,
} from '@/lib/store/slices/modalSlices/AnnouncementCms/linkTagModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    linkTagValidationSchema,
    LinkTagFormInputs,
} from '@/components/AnnouncementCms/websiteHeaderManagemnt/schema/linkTagValidationSchema';
import {
    updateLinkTagConfiguration,
    createLinkTagConfiguration,
    getLinkTagRelOptions,
    getLinkTagTypeOptions,
} from '@/services/headerTagServices/linktagService';
import { RelOption, RelTypeOption } from '@/types/linktagTypes';

const TENANT_ID = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

export default function LinkTagModal() {
    const dispatch = useDispatch();
    const { isOpen, mode, linkTagId, linkTagData } = useSelector(
        (state: RootState) => state.linkTagModal,
    );

    const [relOptions, setRelOptions] = useState<RelOption[]>([]);
    const [typeOptions, setTypeOptions] = useState<RelTypeOption[]>([]);

    const methods = useForm<LinkTagFormInputs>({
        resolver: yupResolver(linkTagValidationSchema),
        mode: 'onBlur',
        defaultValues: { rel: '', type: '', href: '' },
    });

    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors, isSubmitting, isDirty },
    } = methods;

    const selectedRel = watch('rel');

    const handleClose = useCallback(() => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('linkTagModal'));
            dispatch(openConfirmCloseModal());
        } else {
            reset();
            dispatch(closeModal());
        }
    }, [dispatch, reset, isDirty]);

    useEffect(() => {
        if (!isOpen) return;

        const fetchRelOptions = async () => {
            try {
                const rels = await getLinkTagRelOptions();
                setRelOptions(rels);
            } catch (error) {
                console.error('Failed to fetch rel options', error);
                toast.error('Failed to load rel options.');
            }
        };

        fetchRelOptions();
    }, [isOpen]);

    useEffect(() => {
        if (!selectedRel) {
            setTypeOptions([]);
            reset({ type: '' }, { keepValues: true });
            return;
        }

        const fetchTypeOptions = async () => {
            try {
                const types = await getLinkTagTypeOptions(selectedRel);
                setTypeOptions(types);
            } catch (error) {
                console.error('Failed to fetch type options', error);
                toast.error('Failed to load type options.');
            }
        };

        fetchTypeOptions();
    }, [selectedRel, reset]);

    useEffect(() => {
        if (mode === 'edit' && linkTagData) {
            reset({
                rel: linkTagData.rel ?? '',
                type: linkTagData.type ?? '',
                href: linkTagData.href ?? '',
            });
        } else if (mode === 'add') {
            reset({ rel: '', type: '', href: '' });
        }
    }, [mode, linkTagData, reset]);

    const handleSave: SubmitHandler<LinkTagFormInputs> = async (data) => {
        try {
            if (mode === 'add') {
                await createLinkTagConfiguration({ ...data, tenant_id: TENANT_ID });
                toast.success('Link tag created successfully!');
            } else if (mode === 'edit' && linkTagId) {
                await updateLinkTagConfiguration(linkTagId, { ...data, tenant_id: TENANT_ID });
                toast.success('Link tag updated successfully!');
            }

            dispatch(triggerLinkTagTableRefresh());
            reset(data);
            dispatch(closeModal());
        } catch (err) {
            console.error(err);
            toast.error('Failed to save link tag');
        }
    };

    if (!isOpen) return null;

    const modalTitle = mode === 'edit' ? 'Edit Link Tag' : 'Add New Link Tag';

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose} closeButton addClass="w-[580px] p-6">
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleSave)}>
                    <h2 className="mb-6 text-xl font-bold text-gray-800">{modalTitle}</h2>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Rel select */}
                        <div className="mb-4">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Rel <span className="text-red-500">*</span>
                            </label>
                            <select
                                {...register('rel')}
                                className={`w-full rounded-lg border p-3 text-sm focus:ring-2 focus:ring-blue-500 ${
                                    errors.rel ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                }`}
                            >
                                <option value="">Select Rel</option>
                                {relOptions.map((rel, idx) => (
                                    <option key={rel.ref_value + idx} value={rel.ref_value}>
                                        {rel.ref_value}
                                    </option>
                                ))}
                            </select>
                            {errors.rel && (
                                <p className="mt-1 text-xs text-red-600">{errors.rel.message}</p>
                            )}
                        </div>

                        {/* Type select */}
                        <div className="mb-4">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Type <span className="text-red-500">*</span>
                            </label>
                            <select
                                {...register('type')}
                                className={`w-full rounded-lg border p-3 text-sm focus:ring-2 focus:ring-blue-500 ${
                                    errors.type ? 'border-red-500 bg-red-50' : 'border-gray-300'
                                }`}
                                disabled={!selectedRel}
                            >
                                <option value="">Select Type</option>
                                {typeOptions.map((type, idx) => (
                                    <option key={type.subref_value + idx} value={type.subref_value}>
                                        {type.subref_value}
                                    </option>
                                ))}
                            </select>
                            {errors.type && (
                                <p className="mt-1 text-xs text-red-600">{errors.type.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Href input */}
                    <div className="mb-8">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Href <span className="text-red-500">*</span>
                        </label>
                        <Input
                            placeholder="URL of file path"
                            {...register('href')}
                            className={`border ${
                                errors.href ? 'border-red-500 bg-red-50' : 'border-gray-300'
                            }`}
                        />
                        {errors.href && (
                            <p className="mt-1 text-xs text-red-600">{errors.href.message}</p>
                        )}
                    </div>

                    {/* Buttons */}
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
