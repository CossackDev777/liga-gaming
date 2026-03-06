import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import { Upload, Trash2, ImageIcon } from 'lucide-react';
import { toast } from 'react-toastify';

interface FileUploadProps {
    label: string;
    sizeHint: string;
    name: string;
    onChange?: (file: File | null) => void;
    onRemove?: () => void;
    currentFile: File | string | null;
    readOnly?: boolean;
}

const BE_ALLOWED_EXTENSIONS: Record<string, string[]> = {
    lightThemeLogo: ['png', 'jpg', 'jpeg', 'svg'],
    darkThemeLogo: ['png', 'jpg', 'jpeg', 'svg'],
    mobileLogo: ['png', 'jpg', 'jpeg', 'svg'],
    textLogo: ['png', 'jpg', 'jpeg', 'svg'],

    faviconIcon: ['ico'],
    faviconSvg: ['svg'],
    faviconPng: ['png'],
};

const MAX_IMAGE_SIZE = 500;

const FileUpload: React.FC<FileUploadProps> = ({
    label,
    sizeHint,
    onChange,
    onRemove,
    currentFile,
    readOnly,
    name,
}) => {
    const isViewMode = readOnly || !onChange;
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        if (currentFile instanceof File) {
            const url = URL.createObjectURL(currentFile);
            setPreview(url);
            return () => URL.revokeObjectURL(url);
        }

        if (typeof currentFile === 'string') {
            setPreview(currentFile);
            return;
        }

        setPreview(null);
    }, [currentFile]);

    const allowedExtensions = BE_ALLOWED_EXTENSIONS[name] ?? [];

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const ext = file.name.split('.').pop()?.toLowerCase();

        if (!ext || !allowedExtensions.includes(ext)) {
            toast.error(
                `Invalid file type.\nAllowed: ${allowedExtensions.map((e) => `.${e}`).join(', ')}`,
            );
            e.target.value = '';
            return;
        }

        if (ext === 'ico') {
            onChange?.(file);
            return;
        }

        const img = new window.Image();
        const objectUrl = URL.createObjectURL(file);

        img.onload = () => {
            if (img.width > MAX_IMAGE_SIZE || img.height > MAX_IMAGE_SIZE) {
                toast.error(
                    `Invalid image size.\nMaximum allowed: ${MAX_IMAGE_SIZE}px x ${MAX_IMAGE_SIZE}px\nYour image: ${img.width}px x ${img.height}px`,
                );
                URL.revokeObjectURL(objectUrl);
                e.target.value = '';
                return;
            }

            URL.revokeObjectURL(objectUrl);
            onChange?.(file);
        };

        img.onerror = () => {
            toast.error('Invalid image file.');
            URL.revokeObjectURL(objectUrl);
            e.target.value = '';
        };

        img.src = objectUrl;
    };

    const handleRemove = () => {
        console.log('Remove button clicked for:', label, currentFile);

        setPreview(null);

        if (onRemove) {
            console.log('Calling onRemove callback...');
            onRemove();
        } else {
            console.log('Setting field to null using onChange');
            onChange?.(null);
        }

        if (inputRef.current) {
            inputRef.current.value = '';
            console.log('Input ref reset');
        }
    };

    return (
        <div className="flex w-full items-center gap-4 rounded-xl border border-gray-300 p-4">
            <div className="relative h-20 w-20 overflow-hidden rounded-lg bg-gray-100">
                {preview ? (
                    <Image src={preview} alt="preview" fill style={{ objectFit: 'cover' }} />
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-400">
                        <ImageIcon size={40} strokeWidth={1.5} />
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col">
                <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-700">{label}</p>
                    <p className="text-xs text-gray-500">{sizeHint}</p>
                </div>

                {isViewMode ? (
                    currentFile instanceof File ? (
                        <p className="mt-2 truncate text-xs text-blue-600">{currentFile.name}</p>
                    ) : null
                ) : (
                    <div className="justity-between mt-3 flex gap-3">
                        <input
                            ref={inputRef}
                            type="file"
                            accept={allowedExtensions.map((e) => `.${e}`).join(',')}
                            className="hidden"
                            onChange={handleFileSelect}
                        />

                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="flex items-center gap-1 rounded-md bg-blue-50 px-3 py-1 text-sm font-medium text-blue-600"
                        >
                            <Upload size={16} />
                            Upload
                        </button>

                        {currentFile && !isViewMode && (
                            <button
                                type="button"
                                onClick={handleRemove}
                                className="flex items-center gap-1 rounded-md bg-gray-100 px-3 py-1 text-sm text-gray-700"
                            >
                                <Trash2 size={16} />
                                Remove
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FileUpload;
