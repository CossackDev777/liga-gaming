'use client';

import React, { useState } from 'react';

import {
    PendingApprovalBonus,
    BonusStatusType,
    ReviewStatusOption,
} from '@/types/bonusManagementTypes';
import ModalWrapper from '@/components/Modal/ModalWrapper';
import { Button } from '@/components/ui/button';

interface ReviewBonusModalProps {
    isOpen: boolean;
    bonus: PendingApprovalBonus | null;
    onClose: () => void;
    onSave: (bonusId: string, newStatus: ReviewStatusOption, remarks: string) => void;
}

const getStatusOptions = (
    currentStatus: BonusStatusType,
): { value: ReviewStatusOption; label: string }[] => {
    if (currentStatus === 'PENDING') {
        return [
            { value: 'ACTIVE', label: 'Approved' },
            { value: 'CHECKING', label: 'Checking' },
            { value: 'REJECTED', label: 'Reject' },
        ];
    }
    if (currentStatus === 'CHECKING') {
        return [
            { value: 'ACTIVE', label: 'Approved' },
            { value: 'REJECTED', label: 'Reject' },
        ];
    }
    return [];
};

const ReviewBonusModal: React.FC<ReviewBonusModalProps> = ({ isOpen, bonus, onClose, onSave }) => {
    const [remarks, setRemarks] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<ReviewStatusOption | null>(null);

    const statusOptions = bonus ? getStatusOptions(bonus.status) : [];

    const handleSave = () => {
        if (!selectedStatus || !bonus) return;
        onSave(bonus.bonusId, selectedStatus, remarks);
        handleClose();
    };

    const handleClose = () => {
        setRemarks('');
        setSelectedStatus(null);
        onClose();
    };

    if (!bonus) return null;

    return (
        <ModalWrapper isOpen={isOpen} onClose={handleClose}>
            <div className="w-[500px]">
                <h2 className="mb-8 text-xl text-gray-900">Review Bonus</h2>

                <div className="mb-6">
                    <label className="mb-3 block text-sm font-medium text-gray-500">Status</label>
                    <div className="grid grid-cols-3 gap-4">
                        {statusOptions.map((option) => (
                            <label
                                key={option.value}
                                className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 transition-colors ${
                                    selectedStatus === option.value
                                        ? 'border-blue-500 bg-white'
                                        : 'border-gray-200 bg-white hover:border-gray-300'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="status"
                                    value={option.value}
                                    checked={selectedStatus === option.value}
                                    onChange={() => setSelectedStatus(option.value)}
                                    className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm font-medium text-gray-700">
                                    {option.label}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="mb-8">
                    <label className="mb-3 block text-sm font-medium text-gray-500">Remarks</label>
                    <textarea
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Enter Remarks"
                        className="h-32 w-full resize-none rounded-lg border-0 bg-gray-100 p-4 text-sm text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>

                <div className="flex justify-end gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        className="rounded-lg border-gray-300 px-8 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Discard
                    </Button>
                    <Button
                        type="button"
                        onClick={handleSave}
                        disabled={!selectedStatus}
                        className="rounded-lg bg-blue-600 px-8 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        Save
                    </Button>
                </div>
            </div>
        </ModalWrapper>
    );
};

export default ReviewBonusModal;
