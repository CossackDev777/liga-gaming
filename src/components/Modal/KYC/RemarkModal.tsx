import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';

import ModalWrapper from '@/components/Modal/ModalWrapper';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { updateKycApplication } from '@/data/api/KYC/kycApi';
import { RootState } from '@/lib/store';

interface RemarkModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    kycApplicationId: string;
    currentRemark?: string;
}

interface RemarkFormData {
    remarks: string;
}

const validationSchema: Yup.ObjectSchema<RemarkFormData> = Yup.object({
    remarks: Yup.string().required('Remarks are required'),
}) as Yup.ObjectSchema<RemarkFormData>;

const RemarkModal = ({
    isOpen,
    onClose,
    onSuccess,
    kycApplicationId,
    currentRemark,
}: RemarkModalProps) => {
    const { tenantId } = useSelector((state: RootState) => state.tenantConfiguration);

    const {
        control,
        handleSubmit,
        formState: { isSubmitting },
        reset,
    } = useForm<RemarkFormData>({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            remarks: currentRemark || '',
        },
    });

    useEffect(() => {
        if (isOpen) {
            reset({
                remarks: currentRemark || '',
            });
        }
    }, [isOpen, currentRemark, reset]);

    const onSubmit = async (data: RemarkFormData) => {
        if (!tenantId) return;

        try {
            await updateKycApplication({
                kyc_application_id: kycApplicationId,
                remarks: data.remarks,
            });

            onSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to update remarks:', error);
        }
    };

    return (
        <ModalWrapper isOpen={isOpen} onClose={onClose} closeButton addClass="max-w-[500px] w-full">
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <h2 className="text-2xl font-semibold">Update Remarks</h2>

                <div className="flex flex-col gap-2">
                    <Label htmlFor="remarks">
                        Remarks <span className="text-red-500">*</span>
                    </Label>
                    <Controller
                        name="remarks"
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <>
                                <Textarea
                                    {...field}
                                    id="remarks"
                                    placeholder="Enter remarks..."
                                    rows={4}
                                    value={field.value || ''}
                                />
                                {error && (
                                    <span className="text-sm text-red-500">{error.message}</span>
                                )}
                            </>
                        )}
                    />
                </div>

                <div className="flex justify-end gap-3">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={isSubmitting}
                        type="button"
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Updating...' : 'Update'}
                    </Button>
                </div>
            </form>
        </ModalWrapper>
    );
};

export default RemarkModal;
