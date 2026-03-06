'use client';

import { useRef } from 'react';
import { useField } from 'formik';
import { Button } from '@/components/ui/button';

interface UploadCardFormGroupProps {
  name: string;
  label: string;
  placeholder: string;
}

export const UploadCardFormGroup = ({ name, label, placeholder }: UploadCardFormGroupProps) => {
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
      <div className="text-sm font-medium text-gray-600">{label}</div>
      <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />

      <div className="flex w-[300px] items-center gap-3 rounded-md border border-dashed border-gray-400 bg-gray-50 p-3">
        <img
          className="h-8 w-8"
          src={field.value ? URL.createObjectURL(field.value) : '/emptyIcon.svg'}
          alt={label}
        />
        <div className="flex flex-col">
          <span className="max-w-[200px] truncate text-xs text-gray-600">
            {field.value ? field.value.name : placeholder}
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
    </div>
  );
};
