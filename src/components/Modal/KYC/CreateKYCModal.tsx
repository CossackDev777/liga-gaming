'use client';

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast } from 'react-toastify';
import * as Yup from 'yup';

import ModalWrapper from '@/components/Modal/ModalWrapper';
import { Button } from '@/components/ui/button';
import { FormInput } from '@/components/HookForms/FormFields/FormInput';
import { createKycApplication } from '@/data/api/KYC/kycApi';
import { RootState } from '@/lib/store';
import {
    closeModal,
    setIsDirty,
    setShowConfirmation,
    incrementRefreshTrigger,
} from '@/lib/store/slices/modalSlices/RiskFraud/kycModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';

interface KycFormData {
    username: string;
}

const defaultValues: KycFormData = {
    username: '',
};

const validationSchema = Yup.object({
    username: Yup.string().required('Username is required'),
});

const CreateKYCModal = () => {
    const dispatch = useDispatch();
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);
    const { isOpen, isDirty, showConfirmation } = useSelector((state: RootState) => state.kycModal);

    const {
        control,
        handleSubmit,
        formState: { isSubmitting, isDirty: formIsDirty },
        reset,
    } = useForm<KycFormData>({
        resolver: yupResolver(validationSchema),
        defaultValues,
    });

    useEffect(() => {
        if (isOpen) {
            reset(defaultValues);
            dispatch(setShowConfirmation(false));
        }
    }, [isOpen, reset, dispatch]);

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    const handleClose = () => {
        if (isDirty && !showConfirmation) {
            dispatch(setCloseConfirmedModal('kycModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    const onSubmit = async (data: KycFormData) => {
        if (!tenantId) return;

        try {
            await createKycApplication({
                user_name: data.username,
            });

            dispatch(setShowConfirmation(true));
            toast.success('KYC request sent successfully');
        } catch (error) {
            console.error('Failed to create KYC application:', error);
            toast.error('Failed to create KYC application');
        }
    };

    const handleConfirmationClose = () => {
        dispatch(incrementRefreshTrigger());
        dispatch(setShowConfirmation(false));
        dispatch(closeModal());
    };

    if (showConfirmation) {
        return (
            <ModalWrapper
                isOpen={isOpen}
                onClose={handleConfirmationClose}
                closeButton
                addClass="max-w-[400px] w-full"
            >
                <div className="flex flex-col items-center gap-6 text-center">
                    <h2 className="text-2xl font-semibold">Success</h2>
                    <p className="text-gray-600">KYC request sent to user.</p>
                    <Button onClick={handleConfirmationClose} className="w-full">
                        OK
                    </Button>
                </div>
            </ModalWrapper>
        );
    }

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleClose}
            closeButton
            addClass="max-w-[500px] w-full"
        >
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <h2 className="text-2xl font-semibold">Add KYC Request</h2>

                <FormInput
                    name="username"
                    control={control}
                    label="Username"
                    placeholder="Enter username"
                    required
                />

                <div className="flex justify-end gap-3">
                    <Button
                        variant="outline"
                        onClick={handleClose}
                        disabled={isSubmitting}
                        type="button"
                        className="rounded-xl border border-[#e0e0e0] px-6 py-3 text-[#757575] hover:bg-[#fafafa] disabled:opacity-50"
                    >
                        Discard
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-xl bg-[#2463eb] px-6 py-3 text-white hover:bg-[#2463eb]/90 disabled:opacity-60"
                    >
                        {isSubmitting ? 'Adding...' : 'Add'}
                    </Button>
                </div>
            </form>
        </ModalWrapper>
    );
};

export default CreateKYCModal;
