'use client';

import { useState, KeyboardEvent } from 'react';
import { X } from 'lucide-react';

interface HashtagInputProps {
    value: string[];
    onChange: (tags: string[]) => void;
    disabled?: boolean;
    placeholder?: string;
}

export default function HashtagInput({
    value = [],
    onChange,
    disabled = false,
    placeholder = 'Enter keywords',
}: HashtagInputProps) {
    const [inputValue, setInputValue] = useState('');

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const trimmedValue = inputValue.trim();
            if (trimmedValue && !value.includes(trimmedValue)) {
                onChange([...value, trimmedValue]);
                setInputValue('');
            }
        }
    };

    const removeTag = (tagToRemove: string) => {
        onChange(value.filter((tag) => tag !== tagToRemove));
    };

    if (disabled) {
        return (
            <div className="flex flex-wrap gap-2">
                {value.map((tag) => (
                    <div
                        key={tag}
                        className="flex items-center gap-1 rounded bg-blue-500 px-2 py-0.5 text-xs text-white"
                    >
                        <span>{tag}</span>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="flex h-10 items-center gap-1.5 overflow-x-auto rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-1 focus-within:ring-2 focus-within:ring-[#2463eb]">
            {value.map((tag) => (
                <div
                    key={tag}
                    className="flex flex-shrink-0 items-center gap-1 rounded bg-blue-500 px-2 py-0.5 text-xs text-white"
                >
                    <span>{tag}</span>
                    <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="hover:opacity-75"
                    >
                        <X className="h-3 w-3" />
                    </button>
                </div>
            ))}
            <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={value.length === 0 ? placeholder : ''}
                className="min-w-[120px] flex-1 bg-transparent text-sm text-[#212121] outline-none placeholder:text-gray-400"
            />
        </div>
    );
}
