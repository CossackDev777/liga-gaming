import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface CreateBonusFormData {
    username: string;
    bonusAmount: number;
    currency: string;
    turnoverMultiplier: number;
    expiryDate: string;
    gameAllowed: string;
    reason?: string;
    referenceId?: string;
}

const validationSchema = Yup.object({
    username: Yup.string().required('Username is required'),
    bonusAmount: Yup.number()
        .required('Bonus Amount is required')
        .positive('Bonus Amount must be positive'),
    currency: Yup.string().required('Currency is required'),
    turnoverMultiplier: Yup.number()
        .required('Turnover Multiplier is required')
        .positive('Turnover Multiplier must be positive'),
    expiryDate: Yup.string().required('Expiry Date is required'),
    gameAllowed: Yup.string().required('Game Allowed is required'),
    reason: Yup.string(),
    referenceId: Yup.string(),
});

interface CreateBonusModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: CreateBonusFormData) => void;
}

const CreateBonusModal: React.FC<CreateBonusModalProps> = ({ isOpen, onClose, onSubmit }) => {
    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<CreateBonusFormData>({
        resolver: yupResolver(validationSchema),
    });

    const handleFormSubmit = (data: CreateBonusFormData) => {
        onSubmit(data);
        reset();
        onClose();
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Create Bonus</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Username <span className="text-red-500">*</span>
                            </label>
                            <input
                                {...register('username')}
                                type="text"
                                placeholder="Enter username"
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            />
                            {errors.username && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.username.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Bonus Amount <span className="text-red-500">*</span>
                            </label>
                            <input
                                {...register('bonusAmount')}
                                type="number"
                                step="0.01"
                                placeholder="Enter bonus amount"
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            />
                            {errors.bonusAmount && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.bonusAmount.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Currency <span className="text-red-500">*</span>
                            </label>
                            <input
                                {...register('currency')}
                                type="text"
                                placeholder="Enter currency (e.g., USD)"
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            />
                            {errors.currency && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.currency.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Turnover Multiplier <span className="text-red-500">*</span>
                            </label>
                            <input
                                {...register('turnoverMultiplier')}
                                type="number"
                                step="0.1"
                                placeholder="Enter turnover multiplier"
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            />
                            {errors.turnoverMultiplier && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.turnoverMultiplier.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Expiry Date <span className="text-red-500">*</span>
                            </label>
                            <input
                                {...register('expiryDate')}
                                type="date"
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            />
                            {errors.expiryDate && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.expiryDate.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Game Allowed <span className="text-red-500">*</span>
                            </label>
                            <input
                                {...register('gameAllowed')}
                                type="text"
                                placeholder="Enter allowed games"
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            />
                            {errors.gameAllowed && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.gameAllowed.message}
                                </p>
                            )}
                        </div>

                        <div className="col-span-2">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Reason
                            </label>
                            <textarea
                                {...register('reason')}
                                placeholder="Enter reason (optional)"
                                rows={3}
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            />
                            {errors.reason && (
                                <p className="mt-1 text-xs text-red-500">{errors.reason.message}</p>
                            )}
                        </div>

                        <div className="col-span-2">
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Reference ID
                            </label>
                            <input
                                {...register('referenceId')}
                                type="text"
                                placeholder="Enter reference ID (optional)"
                                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            />
                            {errors.referenceId && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.referenceId.message}
                                </p>
                            )}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            onClick={handleClose}
                            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            className="rounded-md bg-[#2463EB] px-4 py-2 text-sm text-white hover:bg-[#1d4ed8]"
                        >
                            Create Bonus
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default CreateBonusModal;
