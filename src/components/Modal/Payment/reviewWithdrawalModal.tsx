'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '@/components/Modal/ModalWrapper';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setLoading,
    setError,
} from '@/lib/store/slices/modalSlices/Payment/reviewWithdrawalModalSlice';
import { RootState } from '@/lib/store';
import { updateWithdrawal } from '@/data/api/Payment/withdrawalTable';
import { UpdateWithdrawalParams } from '@/types/paymentTypes';

interface ReviewWithdrawalFormValues {
    status: string;
    remarks: string;
}

const validationSchema: Yup.ObjectSchema<ReviewWithdrawalFormValues> = Yup.object({
    status: Yup.string().required('Status is required'),
    remarks: Yup.string().max(500, 'Remarks must be 500 characters or less').default(''),
}) as Yup.ObjectSchema<ReviewWithdrawalFormValues>;

const getStatusOptions = (currentStatus: string) => {
    const normalizedStatus = currentStatus.toLowerCase();

    if (normalizedStatus === 'pending') {
        return [
            { label: 'Checking', value: 'checking' },
            { label: 'Approved', value: 'approved' },
            { label: 'Rejected', value: 'rejected' },
        ];
    }

    if (normalizedStatus === 'checking') {
        return [
            { label: 'Approved', value: 'approved' },
            { label: 'Rejected', value: 'rejected' },
        ];
    }

    return [];
};

export default function ReviewWithdrawalModal() {
    const dispatch = useDispatch();
    const { isOpen, isDirty, loading, error, withdrawalId, currentStatus, currentRemark } =
        useSelector((state: RootState) => state.reviewWithdrawalModal);

    const {
        control,
        handleSubmit,
        formState: { errors, isDirty: formIsDirty },
        reset,
        watch,
    } = useForm<ReviewWithdrawalFormValues>({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            status: '',
            remarks: currentRemark || '',
        },
        mode: 'onChange',
    });

    const statusValue = watch('status');

    useEffect(() => {
        if (isOpen) {
            reset({
                status: '',
                remarks: currentRemark || '',
            });
        }
    }, [isOpen, currentRemark, reset]);

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    const onSubmit: SubmitHandler<ReviewWithdrawalFormValues> = async (values) => {
        if (!withdrawalId) {
            toast.error('No withdrawal selected');
            return;
        }

        if (!values.status) {
            toast.error('Please select a status');
            return;
        }

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const updatePayload: UpdateWithdrawalParams = {};

            if (values.remarks && values.remarks.trim()) {
                updatePayload.remark = values.remarks;
            }

            if (values.status === 'checking') {
                updatePayload.checking = true;
            } else if (values.status === 'approved' || values.status === 'rejected') {
                updatePayload.status = values.status as 'approved' | 'rejected';

                if (values.status === 'rejected') {
                    if (!values.remarks || !values.remarks.trim()) {
                        toast.error('Remarks are required when rejecting a withdrawal');
                        dispatch(setLoading(false));
                        return;
                    }
                    updatePayload.rejection_reason = values.remarks;
                }
            }

            await updateWithdrawal(withdrawalId, updatePayload);

            toast.success('Withdrawal reviewed successfully!');
            dispatch(setIsDirty(false));
            dispatch(closeModal());

            window.location.reload();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to review withdrawal';
            toast.error(errorMessage);
            dispatch(setError(errorMessage));
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('reviewWithdrawalModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    const statusOptions = getStatusOptions(currentStatus);

    if (statusOptions.length === 0) {
        return null;
    }

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose} addClass="w-[486px]">
            <div className="flex flex-col items-end justify-center gap-[22px]">
                <form onSubmit={handleSubmit(onSubmit)} className="w-full">
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-[16px] font-medium text-[#212121]">
                            Review Withdrawal Request
                        </h2>
                        <button type="button" onClick={handleClose}>
                            <X className="h-5 w-5 text-gray-500 hover:text-black" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        <Controller
                            name="status"
                            control={control}
                            render={({ field }) => (
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Status
                                        <span className="ml-1 text-red-500">*</span>
                                    </label>
                                    <div className="flex gap-2">
                                        {statusOptions.map(({ label, value }) => {
                                            const isSelected = field.value === value;
                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    onClick={() => field.onChange(value)}
                                                    className="flex h-10 flex-1 items-center gap-2 rounded border border-gray-200 bg-[#fafafa] px-3 py-2 text-sm text-gray-700 transition-colors hover:border-gray-300"
                                                >
                                                    <div
                                                        className={`flex h-3 w-3 flex-shrink-0 items-center justify-center rounded-full ${
                                                            isSelected
                                                                ? 'border-[0.5px] border-blue-600'
                                                                : 'border-1 border-gray-300'
                                                        }`}
                                                    >
                                                        {isSelected && (
                                                            <div className="flex h-2.5 w-2.5 items-center justify-center rounded-full border-[0.5px] border-white">
                                                                <div className="h-2 w-2 rounded-full bg-blue-600"></div>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className="truncate text-left">
                                                        {label}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {errors.status && (
                                        <div className="text-sm text-red-500">
                                            {errors.status.message}
                                        </div>
                                    )}
                                </div>
                            )}
                        />
                        <Controller
                            name="remarks"
                            control={control}
                            render={({ field }) => (
                                <div className="space-y-2">
                                    <label
                                        htmlFor="remarks"
                                        className="block text-sm font-medium text-[#757575]"
                                    >
                                        Remarks
                                        {statusValue === 'rejected' && (
                                            <span className="ml-1 text-red-500">*</span>
                                        )}
                                    </label>
                                    <textarea
                                        {...field}
                                        id="remarks"
                                        placeholder="Enter remarks"
                                        rows={3}
                                        value={field.value || ''}
                                        className="w-full resize-none rounded-md border border-[#e0e0e0] bg-[#fafafa] p-3 text-[#212121] focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                    />
                                    {errors.remarks && (
                                        <div className="text-sm text-red-500">
                                            {errors.remarks.message}
                                        </div>
                                    )}
                                </div>
                            )}
                        />
                    </div>

                    {error && <div className="mt-4 text-sm text-red-500">{error}</div>}

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm hover:bg-gray-100"
                        >
                            Discard
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </ModalWrapper>
    );
}
