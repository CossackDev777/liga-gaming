'use client';

import React, { useState, KeyboardEvent } from 'react';
import { Label } from '@/components/ui/label';
import { Controller, useFormContext } from 'react-hook-form';

interface TagInputProps {
    name: string;
    label?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
}

const TagInputFormGroup: React.FC<TagInputProps> = ({
    name,
    label,
    placeholder,
    required,
    disabled = false,
}) => {
    const { control } = useFormContext();
    const [inputValue, setInputValue] = useState('');
    return (
        <Controller
            name={name}
            control={control}
            defaultValue={[]}
            render={({ field, fieldState: { error } }) => {
                const tags: string[] = field.value ?? [];

                const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
                    if (disabled) return;
                    if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        const newTag = inputValue.trim();

                        if (newTag && !tags.includes(newTag)) {
                            const updatedIps = [...tags, newTag];
                            field.onChange(updatedIps);
                        }

                        setInputValue('');
                    }
                };

                const handleRemove = (tag: string) => {
                    if (disabled) return;

                    const updated = tags.filter((i) => i !== tag);
                    field.onChange(updated);
                };

                return (
                    <div className="space-y-2">
                        {label && (
                            <Label className="flex gap-1 font-medium text-[#757575]">
                                {label}
                                {required && <span className="ml-1 text-red-500">*</span>}
                            </Label>
                        )}

                        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[#e0e0e0] bg-[#fafafa] px-2 py-1 text-[#212121] focus-within:border-transparent focus-within:ring-2 focus-within:ring-[#2463eb] focus-within:ring-offset-2">
                            {tags.map((tag) => (
                                <div
                                    key={tag}
                                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-1 text-white"
                                >
                                    <span>{tag}</span>
                                    <button
                                        type="button"
                                        onClick={() => handleRemove(tag)}
                                        className={`leading-none font-bold text-white hover:text-red-200 focus:outline-none ${
                                            disabled
                                                ? 'cursor-not-allowed opacity-50'
                                                : 'hover:text-red-200'
                                        }`}
                                        aria-label={`Remove ${tag}`}
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}

                            <input
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                className="min-w-[100px] flex-1 border-none bg-transparent p-1 outline-none"
                                placeholder={placeholder ?? 'Add IP...'}
                                disabled={disabled}
                            />
                        </div>

                        {error && <p className="text-sm text-red-500">{error.message}</p>}
                    </div>
                );
            }}
        />
    );
};

export default TagInputFormGroup;
