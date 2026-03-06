'use client';

import React from 'react';
import { X } from 'lucide-react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';
import { TextareaFormGroup } from '@/components/Forms/FormFields/TextareaFormGroup';
import { FormikDirtyTracker } from '@/components/Forms/FormikDirtyTracker';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setLoading,
    setError,
} from '@/lib/store/slices/modalSlices/Payment/editDepositModalSlice';
import { updateDeposit as updateDepositInStore } from '@/lib/store/slices/tableSlices/Payment/depositReportsTableSlice';
import { RootState } from '@/lib/store';
import { updateDeposit } from '@/data/api/Payment/depositTable';
import { UpdateDepositParams } from '@/types/paymentTypes';

interface EditDepositFormValues {
    status: string;
    remark: string;
}

const validationSchema = Yup.object({
    status: Yup.string().required('Transaction status is required'),
    remark: Yup.string().max(500, 'Remark must be 500 characters or less'),
});

export default function EditDepositModal() {
    const dispatch = useDispatch();
    const { isOpen, isDirty, loading, error, depositId, currentStatus, currentRemark } =
        useSelector((state: RootState) => state.editDepositModal);

    const currentDeposit = useSelector((state: RootState) =>
        state.depositReports.deposits.find((d) => d.deposit_id === depositId),
    );

    const initialValues: EditDepositFormValues = {
        status: currentStatus || '',
        remark: currentRemark || '',
    };

    const handleSubmit = async (values: EditDepositFormValues) => {
        if (!depositId || !currentDeposit) {
            toast.error('No deposit selected');
            return;
        }

        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            const updatePayload: UpdateDepositParams = {};

            if (values.remark && values.remark.trim()) {
                updatePayload.remark = values.remark;
            }

            if (values.status !== currentStatus) {
                updatePayload.status = values.status as 'approved' | 'rejected';

                if (values.status === 'rejected') {
                    if (!values.remark || !values.remark.trim()) {
                        toast.error('Rejection reason is required when rejecting a deposit');
                        dispatch(setLoading(false));
                        return;
                    }
                    updatePayload.rejection_reason = values.remark;
                }
            }

            await updateDeposit(depositId, updatePayload);

            dispatch(
                updateDepositInStore({
                    ...currentDeposit,
                    status: values.status as
                        | 'pending'
                        | 'approved'
                        | 'rejected'
                        | 'processing'
                        | 'completed'
                        | 'failed',
                }),
            );

            toast.success('Deposit updated successfully!');
            dispatch(setIsDirty(false));
            dispatch(closeModal());
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to update deposit';
            toast.error(errorMessage);
            dispatch(setError(errorMessage));
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('editDepositModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    const statusOptions = [
        { label: 'Pending', value: 'pending' },
        { label: 'Processing', value: 'processing' },
        { label: 'Approved', value: 'approved' },
        { label: 'Completed', value: 'completed' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Failed', value: 'failed' },
    ];

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose} addClass="w-[486px]">
            <div className="flex flex-col items-end justify-center gap-[22px] px-5 pt-[14px] pb-6">
                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ isSubmitting, values }) => (
                        <Form className="w-full">
                            <FormikDirtyTracker
                                onDirtyChange={(dirty) => dispatch(setIsDirty(dirty))}
                            />

                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-[16px] font-medium text-[#212121]">
                                    Edit Transaction
                                </h2>
                                <button type="button" onClick={handleClose}>
                                    <X className="h-5 w-5 text-gray-500 hover:text-black" />
                                </button>
                            </div>

                            <div className="space-y-6">
                                <SelectFormGroup
                                    name="status"
                                    label="Transaction Status"
                                    options={statusOptions}
                                    placeholder="Select status"
                                    required
                                />

                                <TextareaFormGroup
                                    name="remark"
                                    label="Remark"
                                    placeholder="Enter remark"
                                    required={values.status === 'rejected'}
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
                                    disabled={loading || isSubmitting}
                                    className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                                >
                                    {loading || isSubmitting ? 'Updating...' : 'Update'}
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </ModalWrapper>
    );
}
