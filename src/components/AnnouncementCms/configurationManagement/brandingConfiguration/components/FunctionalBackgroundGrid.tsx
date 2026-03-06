import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { Switch } from '@/components/ui/switch';
import { Edit, ImageIcon } from 'lucide-react';
import { BackgroundType } from '@/types/brandingTypes';

export interface FunctionalBackground {
    id: string | number;
    elementKey: string;
    name: string;
    image: string | File | null;
    active: boolean;
    type: BackgroundType;
}

export interface FunctionalBackgroundGridProps {
    functionalBackgrounds: FunctionalBackground[];
    onEdit?: (bg: FunctionalBackground) => void;
    onToggleActive?: (id: string | number, active: boolean) => void;
    readOnly?: boolean;
}

export default function FunctionalBackgroundGrid({
    functionalBackgrounds,
    onEdit,
    onToggleActive,
    readOnly = false,
}: FunctionalBackgroundGridProps) {
    const [activeTab, setActiveTab] = useState<BackgroundType>(BackgroundType.DESKTOP);
    const [failedImages, setFailedImages] = useState<Record<string | number, boolean>>({});

    const hasImage = (value: string | File | null | undefined) => {
        if (!value) return false;
        if (typeof value === 'string') return value.trim() !== '';
        return true;
    };

    const renderFilePreview = (file: File | string | null | undefined): string => {
        if (!file) return '';
        if (file instanceof File) return URL.createObjectURL(file);
        return file;
    };

    const filteredBackgrounds = useMemo(
        () => functionalBackgrounds.filter((bg) => bg.type === activeTab),
        [functionalBackgrounds, activeTab],
    );

    const handleImageLoadFailed = (id: string | number) => {
        setFailedImages((prev) => ({ ...prev, [id]: true }));
    };

    return (
        <section className="mb-10">
            <h2 className="mb-6 text-xl font-semibold text-gray-800">Functional Background</h2>

            {/* Tabs */}
            <div className="mb-10 flex h-8 w-[400px] shrink-0 items-center justify-center rounded-lg bg-gray-200 p-0.5">
                {Object.values(BackgroundType).map((tab) => (
                    <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveTab(tab)}
                        className={`relative z-10 flex h-7 flex-1 items-center justify-center text-xs font-medium transition-all duration-200 ${
                            activeTab === tab
                                ? 'rounded-md bg-[#2463EB] text-white'
                                : 'text-gray-700 hover:text-gray-900'
                        }`}
                    >
                        {tab === BackgroundType.DESKTOP ? 'Desktop' : 'Mobile'}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {filteredBackgrounds.map((bg) => {
                    const imgSrc = renderFilePreview(bg.image);
                    const shouldShowImage = hasImage(bg.image) && !failedImages[bg.id];

                    return (
                        <div
                            key={`${bg.id}-${bg.type}`}
                            className="flex w-full items-center justify-between rounded-lg border border-gray-200 p-3"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-md bg-gray-200">
                                    {shouldShowImage ? (
                                        <Image
                                            src={imgSrc}
                                            width={48}
                                            height={48}
                                            alt={bg.name || 'preview'}
                                            className="h-full w-full object-cover"
                                            onError={() => handleImageLoadFailed(bg.id)}
                                        />
                                    ) : (
                                        <ImageIcon className="h-6 w-6 text-gray-400" />
                                    )}
                                </div>

                                <div>
                                    <span className="text-sm font-medium text-gray-700">
                                        {bg.name || 'No Name'}
                                    </span>
                                </div>
                            </div>

                            {readOnly ? (
                                <span
                                    className={`ml-2 inline-block items-end rounded-full px-2 py-0.5 text-xs font-medium ${
                                        bg.active
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                    }`}
                                >
                                    {bg.active ? 'Active' : 'Inactive'}
                                </span>
                            ) : (
                                <div className="flex items-center gap-3">
                                    {onToggleActive && (
                                        <Switch
                                            checked={bg.active}
                                            onCheckedChange={(checked: boolean) =>
                                                onToggleActive(bg.id, checked)
                                            }
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                                                bg.active ? 'bg-blue-500' : 'bg-gray-200'
                                            }`}
                                        >
                                            <span
                                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                                                    bg.active ? 'translate-x-6' : 'translate-x-1'
                                                }`}
                                            />
                                        </Switch>
                                    )}
                                    {onEdit && (
                                        <button
                                            type="button"
                                            className="rounded-md bg-blue-500 p-2 text-white hover:bg-blue-600"
                                            onClick={() => onEdit(bg)}
                                        >
                                            <Edit size={16} />
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
