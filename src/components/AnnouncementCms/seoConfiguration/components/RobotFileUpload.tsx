'use client';

import { useState, useRef, ChangeEvent } from 'react';
import { FileText, Upload, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface RobotFileUploadProps {
    isEditMode: boolean;
}

export default function RobotFileUpload({ isEditMode }: RobotFileUploadProps) {
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];

        if (selectedFile) {
            setFile(selectedFile);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewUrl(reader.result as string);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleRemove = () => {
        setFile(null);
        setPreviewUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const fileSizeMB = file ? (file.size / (1024 * 1024)).toFixed(2) : '0';

    return (
        <div className="flex w-fit flex-col gap-2 rounded-md border border-gray-200 bg-white p-4">
            <Label className="font-medium text-[#757575]">
                Robot File (size: {fileSizeMB}MB) <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-4">
                <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-md border-2 border-dashed border-gray-300 bg-gray-50">
                    {previewUrl ? (
                        <img
                            src={previewUrl}
                            alt="Robot file preview"
                            className="h-full w-full rounded-md object-cover"
                        />
                    ) : (
                        <FileText className="h-10 w-10 text-gray-400" />
                    )}
                </div>

                {isEditMode && (
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            onClick={handleUploadClick}
                            className="flex items-center gap-2 rounded-md bg-blue-500 px-4 py-2 text-sm text-white hover:bg-blue-600"
                        >
                            <Upload className="h-4 w-4" />
                            Upload
                        </Button>
                        {file && (
                            <Button
                                type="button"
                                onClick={handleRemove}
                                variant="outline"
                                className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                                <X className="h-4 w-4" />
                                Remove
                            </Button>
                        )}
                        <input
                            ref={fileInputRef}
                            type="file"
                            onChange={handleFileChange}
                            className="hidden"
                            accept="image/*,.txt"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
