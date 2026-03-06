'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import { useForm, Controller, SubmitHandler } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import UrlInputDialog from '@/components/Dialog/URLInputDialog';
import { RootState } from '@/lib/store';
import {
    closeModal,
    setIsDirty,
    setLoading,
    setError,
} from '@/lib/store/slices/modalSlices/Aggregator/editGameConfigurationModalSlice';
import { updateGame } from '@/lib/store/slices/tableSlices/Aggregator/individualGamesTableSlice';
import { Game, UpdateGameConfigRequest } from '@/types/aggregatorTypes';
import { updateGameConfig } from '@/data/api/Aggregator/gameConfigurationApi';

// Form language content (maps to API GameLanguage)
interface FormLanguageContent {
    language_code: string;
    language_name: string;
    image_url: string;
    title: string;
    is_active: boolean;
}

// Form values
interface EditGameFormValues {
    popular: boolean;
    hot: boolean;
    status: boolean;
    order: string | null;
    languages: FormLanguageContent[];
}

// Props
interface EditGameConfigurationModalProps {
    tenantLanguages?: { code: string; name: string }[];
}

// Thumbnail upload component
const ThumbnailUpload = ({
    value,
    onChange,
}: {
    value: string;
    onChange: (value: string) => void;
}) => {
    const [showUrlDialog, setShowUrlDialog] = useState(false);

    const handleUrlConfirm = (url: string) => {
        onChange(url);
        toast.success('Thumbnail uploaded successfully');
    };

    const handleRemove = () => {
        onChange('');
    };

    return (
        <>
            <div className="space-y-2">
                <label className="block text-sm font-medium text-[#757575]">
                    Thumbnail <span className="text-red-500">*</span>
                </label>

                <div className="flex items-center gap-4">
                    <div className="flex h-[72px] w-[72px] flex-shrink-0 items-center justify-center rounded bg-[#F5F5F5]">
                        {value ? (
                            <img
                                src={value}
                                alt="Thumbnail"
                                className="h-full w-full rounded object-cover"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                }}
                            />
                        ) : (
                            <ImageIcon className="h-8 w-8 text-gray-400" />
                        )}
                    </div>

                    <div className="flex flex-col gap-2">
                        <p className="text-sm font-semibold text-[#424242]">Thumbnail</p>
                        <p className="text-xs text-[#757575]">(size: 200x200)</p>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setShowUrlDialog(true)}
                                className="flex h-[28px] items-center justify-center gap-2 rounded bg-[rgba(36,99,235,0.08)] px-4 text-xs font-semibold text-blue-600"
                            >
                                <Upload className="h-3 w-3" />
                                Upload
                            </button>
                            {value && (
                                <button
                                    type="button"
                                    onClick={handleRemove}
                                    className="flex h-[28px] items-center justify-center rounded bg-[#EEE] px-4 text-xs font-semibold text-[#9E9E9E]"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <UrlInputDialog
                isOpen={showUrlDialog}
                onClose={() => setShowUrlDialog(false)}
                onConfirm={handleUrlConfirm}
                title="Add Thumbnail Image"
                placeholder="https://example.com/thumbnail.png"
            />
        </>
    );
};

// Validation schema
const validationSchema: Yup.ObjectSchema<EditGameFormValues> = Yup.object({
    popular: Yup.boolean().required().default(false),
    hot: Yup.boolean().required().default(false),
    status: Yup.boolean().required().default(false),
    order: Yup.string().nullable().defined(),
    languages: Yup.array()
        .of(
            Yup.object({
                language_code: Yup.string().required(),
                language_name: Yup.string().required(),
                image_url: Yup.string().defined().default(''),
                title: Yup.string().defined().default(''),
                is_active: Yup.boolean().required().default(true),
            }),
        )
        .required()
        .default([]),
});

// Default tenant languages
const defaultTenantLanguages = [
    { code: 'en', name: 'US English' },
    { code: 'th', name: 'ไทย Thai' },
];

export default function EditGameConfigurationModal({
    tenantLanguages = defaultTenantLanguages,
}: EditGameConfigurationModalProps) {
    const dispatch = useDispatch();
    const { isOpen, game, loading } = useSelector(
        (state: RootState) => state.editGameConfigurationModal,
    );

    const [activeLanguageTab, setActiveLanguageTab] = useState(tenantLanguages[0]?.code || 'en');

    const getDefaultValues = useCallback((): EditGameFormValues => {
        return {
            popular: game?.popular || false,
            hot: game?.hot || false,
            status: game?.status || false,
            order: game?.order || null,
            languages: tenantLanguages.map((lang) => {
                // Check if game has existing language content
                const existingLang = game?.languages?.find((l) => l.language_code === lang.code);
                return {
                    language_code: lang.code,
                    language_name: lang.name,
                    image_url: existingLang?.image_url || '',
                    title: existingLang?.title || game?.game_name || '',
                    is_active: existingLang?.is_active ?? true,
                };
            }),
        };
    }, [game, tenantLanguages]);

    const {
        control,
        handleSubmit,
        watch,
        reset,
        formState: { errors, isDirty: formIsDirty },
    } = useForm<EditGameFormValues>({
        resolver: yupResolver(validationSchema),
        defaultValues: getDefaultValues(),
        mode: 'onChange',
    });

    const isActive = watch('status');

    // Reset form when modal opens or game changes
    useEffect(() => {
        if (isOpen && game) {
            reset(getDefaultValues());
            setActiveLanguageTab(tenantLanguages[0]?.code || 'en');
        }
    }, [isOpen, game, reset, getDefaultValues, tenantLanguages]);

    // Track isDirty in Redux
    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    const onSubmit: SubmitHandler<EditGameFormValues> = async (values) => {
        if (!game) return;

        dispatch(setLoading(true));

        try {
            // Validate all language tabs have content
            const incompleteLanguages = values.languages.filter(
                (content) => !content.image_url || !content.title,
            );

            if (incompleteLanguages.length > 0) {
                const langNames = incompleteLanguages.map((l) => l.language_name).join(', ');
                toast.error(`Please complete all fields for: ${langNames}`);
                dispatch(setLoading(false));
                return;
            }

            // Validate order if active
            if (values.status && !values.order) {
                toast.error('Display order is required when status is Active');
                dispatch(setLoading(false));
                return;
            }

            // Build API request
            const updateRequest: UpdateGameConfigRequest = {
                is_active: values.status,
                is_popular: values.popular,
                is_hot: values.hot,
                order: values.order || undefined,
                languages: values.languages.map((lang) => ({
                    language_code: lang.language_code,
                    title: lang.title,
                    is_active: lang.is_active,
                })),
            };

            // Call API
            await updateGameConfig(game.provider_name, game.game_name, updateRequest);

            // Update local state
            const updatedGame: Game = {
                ...game,
                popular: values.popular,
                hot: values.hot,
                status: values.status,
                order: values.order,
                languages: values.languages.map((lang) => ({
                    language_code: lang.language_code,
                    language_name: lang.language_name,
                    title: lang.title,
                    image_url: lang.image_url,
                    is_active: lang.is_active,
                })),
            };

            dispatch(updateGame(updatedGame));
            dispatch(setIsDirty(false));
            dispatch(closeModal());
            toast.success('Game configuration saved successfully');
        } catch (error) {
            console.error('Failed to save game configuration:', error);
            dispatch(setError('Failed to save game configuration'));
            toast.error('Failed to save game configuration');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleDiscard = () => {
        reset(getDefaultValues());
        dispatch(closeModal());
    };

    if (!game) return null;

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={handleDiscard}
            addClass="w-[762px] max-h-[90vh] overflow-y-auto px-5 pt-[14px] pb-6"
        >
            <div className="flex w-full flex-col items-end justify-center gap-6">
                <form onSubmit={handleSubmit(onSubmit)} className="w-full">
                    {/* Header */}
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-[16px] font-semibold text-[#212121]">
                            Edit Game Configuration
                        </h2>
                        <button type="button" onClick={handleDiscard}>
                            <X className="h-5 w-5 text-gray-500 hover:text-black" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {/* Read-only Information */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-[#757575]">
                                    Provider Name
                                </label>
                                <input
                                    type="text"
                                    value={game.provider_name}
                                    readOnly
                                    disabled
                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-sm text-gray-500"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-[#757575]">
                                    Game Name
                                </label>
                                <input
                                    type="text"
                                    value={game.game_name}
                                    readOnly
                                    disabled
                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-gray-100 p-2 text-sm text-gray-500"
                                />
                            </div>
                        </div>

                        {/* Toggle Settings */}
                        <div className="flex items-center gap-4">
                            <Controller
                                name="popular"
                                control={control}
                                render={({ field: { value, onChange } }) => (
                                    <div className="flex flex-1 items-center justify-between rounded-[10px] bg-[#F5F5F5] py-1.5 pr-[18px] pl-4">
                                        <label className="text-sm font-medium text-[#757575]">
                                            Popular
                                        </label>
                                        <ToggleSwitch enabled={value} onChange={onChange} />
                                    </div>
                                )}
                            />
                            <Controller
                                name="hot"
                                control={control}
                                render={({ field: { value, onChange } }) => (
                                    <div className="flex flex-1 items-center justify-between rounded-[10px] bg-[#F5F5F5] py-1.5 pr-[18px] pl-4">
                                        <label className="text-sm font-medium text-[#757575]">
                                            Hot
                                        </label>
                                        <ToggleSwitch enabled={value} onChange={onChange} />
                                    </div>
                                )}
                            />
                            <Controller
                                name="status"
                                control={control}
                                render={({ field: { value, onChange } }) => (
                                    <div className="flex flex-1 items-center justify-between rounded-[10px] bg-[#F5F5F5] py-1.5 pr-[18px] pl-4">
                                        <label className="text-sm font-medium text-[#757575]">
                                            Status
                                        </label>
                                        <ToggleSwitch enabled={value} onChange={onChange} />
                                    </div>
                                )}
                            />
                        </div>

                        {/* Display Order */}
                        <Controller
                            name="order"
                            control={control}
                            render={({ field }) => (
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-[#757575]">
                                        Display Order{' '}
                                        {isActive && <span className="text-red-500">*</span>}
                                    </label>
                                    <input
                                        type="text"
                                        {...field}
                                        value={field.value || ''}
                                        onChange={(e) => field.onChange(e.target.value || null)}
                                        placeholder="Enter display order"
                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-sm focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                    />
                                    {errors.order && (
                                        <p className="text-xs text-red-500">
                                            {errors.order.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        />

                        {/* Localized Content */}
                        <div className="space-y-4">
                            <label className="block text-sm font-medium text-[#757575]">
                                Localized Content
                            </label>

                            {/* Language Tabs */}
                            <div className="flex gap-2">
                                {tenantLanguages.map((lang) => (
                                    <button
                                        key={lang.code}
                                        type="button"
                                        onClick={() => setActiveLanguageTab(lang.code)}
                                        className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                                            activeLanguageTab === lang.code
                                                ? 'bg-[#2463EB] text-white'
                                                : 'bg-[#F5F5F5] text-[#424242] hover:bg-[#E0E0E0]'
                                        }`}
                                    >
                                        {lang.name}
                                    </button>
                                ))}
                            </div>

                            {/* Language Content */}
                            <Controller
                                name="languages"
                                control={control}
                                render={({ field }) => {
                                    const activeIndex = field.value.findIndex(
                                        (c) => c.language_code === activeLanguageTab,
                                    );
                                    const activeContent = field.value[activeIndex];

                                    if (!activeContent) return <div>No content available</div>;

                                    const updateContent = (
                                        key: keyof FormLanguageContent,
                                        value: string | boolean,
                                    ) => {
                                        const newContent = [...field.value];
                                        newContent[activeIndex] = {
                                            ...newContent[activeIndex],
                                            [key]: value,
                                        };
                                        field.onChange(newContent);
                                    };

                                    return (
                                        <div className="space-y-4">
                                            {/* Thumbnail Section */}
                                            <div className="rounded-lg border border-gray-200 p-4">
                                                <ThumbnailUpload
                                                    value={activeContent.image_url}
                                                    onChange={(val) =>
                                                        updateContent('image_url', val)
                                                    }
                                                />
                                            </div>

                                            {/* Game Title */}
                                            <div className="space-y-2">
                                                <label className="block text-sm font-medium text-[#757575]">
                                                    Game Title{' '}
                                                    <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={activeContent.title}
                                                    onChange={(e) =>
                                                        updateContent('title', e.target.value)
                                                    }
                                                    placeholder="Enter game title"
                                                    className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-sm focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                    );
                                }}
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleDiscard}
                            className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm hover:bg-gray-100"
                        >
                            Discard
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </ModalWrapper>
    );
}
