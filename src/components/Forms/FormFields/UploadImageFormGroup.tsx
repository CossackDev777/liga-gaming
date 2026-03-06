'use client';

import { useRef } from 'react';
import { useField } from 'formik';
import { Button } from '@/components/ui/button';

interface UploadCardFormGroupProps {
  name: string;
  label: string;
  placeholder: string;
  required?: boolean;
}

export const UploadImageFormGroup = ({ name, label, placeholder, required }: UploadCardFormGroupProps) => {
  const [field, , helpers] = useField<File | null>(name);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    helpers.setValue(file);
  };

  const handleRemove = () => {
    helpers.setValue(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="text-sm font-medium text-gray-600 flex">
        <h2 className="text-base font-medium text-gray-900">{label}</h2>
        {required && <span className="text-red-500 ml-1">*</span>}
      </div>
      <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />

      <div className="flex items-center gap-3 p-3">
        <div className='flex flex-col items-center gap-2 h-[200px] w-[200px] justify-center bg-gray-50 border-dashed border-gray-400 border rounded-md'>
          <img
            className="w-40"
            src={field.value ? field.value instanceof File ? URL.createObjectURL(field.value) : field.value : '/emptyIcon.svg'}
            alt={label}
          />
          <span className='text-xs text-gray-600 px-7 text-center'>Supports: PNG, JPG, GIF (Max: 2MB)</span>
        </div>
        <div className="flex flex-col items-center gap-3">
          <span className="max-w-[200px] truncate text-xs text-gray-600">
            {field.value ? field.value.name : placeholder}
          </span>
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
        </div>
      </div>

    </div>
  );
};
