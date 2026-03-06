'use client';

import { X } from 'lucide-react';
import ModalWrapper from '../ModalWrapper';

interface QrCodePreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    qrUrl: string;
    accountName?: string;
}

export default function QrCodePreviewModal({
    isOpen,
    onClose,
    qrUrl,
    accountName,
}: QrCodePreviewModalProps) {
    return (
        <ModalWrapper isOpen={isOpen} onClose={onClose} addClass="w-[426px]">
            <div className="flex flex-col gap-5">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-[16px] font-medium text-[#212121]">QR Code Preview</h2>
                    <button type="button" onClick={onClose}>
                        <X className="h-5 w-5 text-gray-500 hover:text-black" />
                    </button>
                </div>

                <div className="flex flex-col items-center gap-4">
                    <img
                        src={qrUrl}
                        alt="QR Code"
                        className="h-64 w-64 rounded-lg border border-gray-200 object-contain"
                    />
                    {accountName && <p className="text-sm text-gray-600">{accountName}</p>}
                </div>

                <div className="mt-4 flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600"
                    >
                        Close
                    </button>
                </div>
            </div>
        </ModalWrapper>
    );
}
