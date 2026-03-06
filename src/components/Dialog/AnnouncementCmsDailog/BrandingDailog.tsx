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
import { toast } from 'react-toastify';

interface BrandingBackgroundDailogProps {
    modalOpen: boolean;
    setModalOpen: (open: boolean) => void;
    modalBackground: string | File | null;
    setModalBackground: (background: string | File | null) => void;
    modalLabel: string;
    setModalLabel: (label: string) => void;
    handleModalSave: () => void;
    onRemoveBackground: () => void;
}

const BrandingBackgroundDailog: React.FC<BrandingBackgroundDailogProps> = ({
    modalOpen,
    setModalOpen,
    modalBackground,
    setModalBackground,
    modalLabel,
    setModalLabel,
    onRemoveBackground,
    handleModalSave,
}) => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    useEffect(() => {
        if (typeof modalBackground === 'string') {
            setPreviewUrl(modalBackground);
        } else if (modalBackground instanceof File) {
            const url = URL.createObjectURL(modalBackground);
            setPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setPreviewUrl(null);
        }
    }, [modalBackground]);

    const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const img = document.createElement('img');
        img.src = URL.createObjectURL(file);
        img.onload = () => {
            const { width, height } = img;

            if (width !== 1029 || height !== 270) {
                toast.error(`Image must be 1029x270px. Your image is ${width}x${height}px`);
                e.target.value = '';
                URL.revokeObjectURL(img.src);
                return;
            }

            setModalBackground(file);
            URL.revokeObjectURL(img.src);

            toast.success('Image uploaded successfully!');
        };
    };

    const handleRemoveImage = () => {
        setModalBackground(null);
        onRemoveBackground();
    };

    return (
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogContent className="w-[480px] rounded-xl p-6">
                <DialogHeader>
                    <DialogTitle className="text-lg font-semibold">
                        Edit Functional Background
                    </DialogTitle>
                </DialogHeader>

                <div className="mt-4 flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                        <div className="relative flex h-[70px] w-[120px] items-center justify-center overflow-hidden rounded-md bg-gray-100">
                            {previewUrl ? (
                                <Image
                                    src={previewUrl}
                                    alt="Preview"
                                    fill
                                    className="rounded-md object-cover"
                                />
                            ) : (
                                <ImagePlus className="h-6 w-6 text-gray-500" />
                            )}
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="flex gap-2">
                                <div className="text-sm text-gray-600">Button Background</div>
                                <div className="text-sm text-gray-400">(1029x270px) </div>
                                <p className="text-red-600">*</p>
                            </div>

                            <div className="flex gap-2">
                                <input
                                    type="file"
                                    id="bgUpload"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleUpload}
                                />
                                <label
                                    htmlFor="bgUpload"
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
                        disabled={!modalLabel}
                    >
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default BrandingBackgroundDailog;
