'use client';

import React, { useEffect, useState, ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, ImagePlus } from 'lucide-react';
import Image from 'next/image';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';

interface PaymentModalProps {
    modalOpen: boolean;
    setModalOpen: (open: boolean) => void;
    modalMode: 'add' | 'edit';
    modalIcon: string | File | null;
    setModalIcon: (icon: string | File | null) => void;
    modalLabel: string;
    setModalLabel: (label: string) => void;
    handleModalSave: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
    modalOpen,
    setModalOpen,
    modalMode,
    modalIcon,
    setModalIcon,
    modalLabel,
    setModalLabel,
    handleModalSave,
}) => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (typeof modalIcon === 'string') setPreviewUrl(modalIcon);
        else if (modalIcon instanceof File) setPreviewUrl(URL.createObjectURL(modalIcon));
        else setPreviewUrl(null);
    }, [modalIcon]);

    const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setModalIcon(file);
    };

    const handleRemoveImage = () => setModalIcon(null);

    return (
        <Dialog open={modalOpen} onOpenChange={(open) => setModalOpen(open)}>
            <DialogContent className="w-[420px] rounded-xl p-6">
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold capitalize">
                        {modalMode === 'edit' ? 'Edit Payment Method' : 'Add Payment Method'}
                    </DialogTitle>
                </DialogHeader>

                <div className="mt-4 flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                        <div className="relative flex h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-md bg-gray-100">
                            {previewUrl ? (
                                <Image
                                    src={previewUrl}
                                    alt="Payment icon"
                                    fill
                                    className="rounded-md object-cover"
                                />
                            ) : (
                                <ImagePlus className="h-6 w-6 text-gray-500" />
                            )}
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="file"
                                id="paymentImageUpload"
                                accept="image/*"
                                className="hidden"
                                onChange={handleUpload}
                            />
                            <label
                                htmlFor="paymentImageUpload"
                                className="text-primary flex cursor-pointer items-center gap-2 rounded-md bg-blue-100 px-4 py-2 text-sm font-medium"
                            >
                                <Upload className="h-4 w-4" /> Upload
                            </label>
                            <Button
                                variant="secondary"
                                onClick={handleRemoveImage}
                                className="bg-gray-100 px-6"
                                disabled={!previewUrl}
                            >
                                Remove
                            </Button>
                        </div>
                    </div>

                    <div className="flex flex-col">
                        <label className="text-sm text-gray-700">Label</label>
                        <input
                            type="text"
                            placeholder="Enter label"
                            value={modalLabel}
                            onChange={(e) => setModalLabel(e.target.value)}
                            className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-blue-500"
                        />
                    </div>
                </div>

                <DialogFooter className="mt-4 flex justify-end gap-2">
                    <Button
                        variant="outline"
                        onClick={() => setModalOpen(false)}
                        className="border border-gray-300 bg-gray-50 px-6 text-gray-500"
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="default"
                        onClick={handleModalSave}
                        className="px-6 text-white"
                        disabled={!modalLabel || !modalIcon}
                    >
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default PaymentModal;
