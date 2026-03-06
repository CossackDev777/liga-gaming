'use client';

import { useRef } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface UploadCardFormGroupProps {
    name: string;
    label: string;
    placeholder: string;
    required?: boolean;
}

export const UploadCardFormGroup = ({
    name,
    label,
    placeholder,
    required = false,
}: UploadCardFormGroupProps) => {
    const { control } = useFormContext();
    const {
        field,
        fieldState: { error },
    } = useController({ name, control });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        field.onChange(file);
    };

    const handleRemove = () => {
        field.onChange(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <Label htmlFor={name} className="font-medium text-[#757575]">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </Label>
            <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />

            <div className="flex w-[300px] items-center gap-3 rounded-md border border-dashed border-gray-400 bg-gray-50 p-3">
                <img
                    className="h-8 w-8"
                    src={field.value ? URL.createObjectURL(field.value as File) : '/emptyIcon.svg'}
                    alt={label}
                />
                <div className="flex flex-col">
                    <span className="max-w-[200px] truncate text-xs text-gray-600">
                        {field.value ? (field.value as File).name : placeholder}
                    </span>
                </div>
            </div>

            <div className="flex gap-3">
                <Button
                    variant="secondary"
                    type="button"
                    className="flex h-9 cursor-pointer items-center justify-center rounded bg-blue-50 px-8 text-xs font-semibold text-blue-600"
                    onClick={handleUploadClick}
                >
                    Upload
                </Button>
                <Button
                    variant="secondary"
                    type="button"
                    onClick={handleRemove}
                    className="flex h-9 cursor-pointer items-center justify-center rounded bg-gray-100 px-8 text-xs text-gray-800"
                >
                    Remove
                </Button>
            </div>

            {error && <p className="text-sm text-red-500">{error.message}</p>}
        </div>
    );
};
