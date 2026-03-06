'use client';

import React, { useCallback } from 'react';
import { X } from 'lucide-react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import { FormikDirtyTracker } from '@/components/Forms/FormikDirtyTracker';
import { TextAreaFormGroup } from '@/components/Forms/FormFields/TextAreaFormField';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setLoading,
    setError,
} from '@/lib/store/slices/modalSlices/Payment/paymentLogsModalSlice';
import { updateLogRemark } from '@/lib/store/slices/tableSlices/Payment/paymentLogsTableSlice';
import { RootState } from '@/lib/store';
import { updateAuditRemark } from '@/data/api/Payment/paymentLogsTable';

const validationSchema = Yup.object({
    admin_remark: Yup.string()
        .max(1000, 'Remark must be 1000 characters or less')
        .required('Remark is required'),
});

export default function RemarkModal() {
    const dispatch = useDispatch();
    const { isOpen, isDirty, mode, logId, currentRemark, tenantId, loading, error } = useSelector(
        (state: RootState) => state.paymentLogsModal,
    );

    const initialValues = {
        admin_remark: currentRemark || '',
    };

    const handleSubmit = useCallback(
        async (values: { admin_remark: string }) => {
            if (!tenantId || !logId) {
                dispatch(setError('Missing required information'));
                return;
            }

            dispatch(setLoading(true));
            dispatch(setError(null));

            try {
                console.log('[Remark Modal] Updating remark for audit:', logId);
                console.log('[Remark Modal] New remark:', values.admin_remark);

                const response = await updateAuditRemark(tenantId, logId, {
                    admin_remark: values.admin_remark,
                });

                console.log('[Remark Modal] Update response:', response);

                // Update the local state with the new remark
                dispatch(
                    updateLogRemark({
                        auditId: logId,
                        remark: values.admin_remark,
                    }),
                );

                toast.success(`Remark ${mode === 'edit' ? 'updated' : 'added'} successfully!`);
                dispatch(setIsDirty(false));
                dispatch(closeModal());
            } catch (error) {
                console.error('[Remark Modal] Failed to update remark:', error);
                const errorMessage =
                    error instanceof Error ? error.message : 'Failed to update remark';
                dispatch(setError(errorMessage));
                toast.error(errorMessage);
            } finally {
                dispatch(setLoading(false));
            }
        },
        [dispatch, mode, logId, tenantId],
    );

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('paymentLogsModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose} addClass="w-[426px]">
            <div className="flex flex-col gap-5">
                <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ isSubmitting, values }) => (
                        <Form>
                            <FormikDirtyTracker
                                onDirtyChange={(dirty) => dispatch(setIsDirty(dirty))}
                            />

                            <div className="mb-6 flex items-center justify-between">
                                <h2 className="text-[16px] font-medium text-[#212121]">
                                    {mode === 'edit' ? 'Edit Remark' : 'Add Remark'}
                                </h2>
                                <button type="button" onClick={handleClose}>
                                    <X className="h-5 w-5 text-gray-500 hover:text-black" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <TextAreaFormGroup
                                    name="admin_remark"
                                    placeholder="Enter your remark here..."
                                    rows={5}
                                />

                                <div className="flex justify-end text-xs text-gray-500">
                                    <span>{values.admin_remark?.length || 0}/1000</span>
                                </div>
                            </div>

                            {error && <div className="mb-4 text-sm text-red-500">{error}</div>}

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
                                    {loading || isSubmitting ? 'Saving...' : 'Save'}
                                </button>
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </ModalWrapper>
    );
}
