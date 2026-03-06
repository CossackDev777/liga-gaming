'use client';

import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
    triggerType: 'header' | 'page' | 'mobile';
    onClose?: () => void;
    color?: string;
    searchTerm: string;
    onSearchChange: (value: string) => void;
    placeholder?: string;
}

export default function Searchbar({
    triggerType,
    searchTerm,
    onSearchChange,
    placeholder,
}: SearchBarProps) {
    const [, setIsActive] = useState(triggerType === 'header');
    const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setLocalSearchTerm(searchTerm);
    }, [searchTerm]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setLocalSearchTerm(value);

        if (value === '') {
            onSearchChange('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            onSearchChange(localSearchTerm);
        }
    };

    return (
        <>
            <div className="flex h-[45px] flex-1 items-center gap-[10px] rounded-[10px] border border-[#E0E0E0] bg-white px-5 transition-all focus-within:border-[#2463EB] focus-within:ring-2 focus-within:ring-[#2463EB]">
                <Search className="h-5 w-5 flex-shrink-0 text-gray-400" />
                <input
                    ref={inputRef}
                    type="text"
                    value={localSearchTerm}
                    onFocus={() => setIsActive(true)}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder || 'Search'}
                    className="h-full flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                />
            </div>
        </>
    );
}
