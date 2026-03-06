import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import Image from 'next/image';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import React, { useEffect, useState } from 'react';
import { ImageIcon } from 'lucide-react';
import { useForm, FormProvider, SubmitHandler } from 'react-hook-form';
import {
    TEXT_DIRECTIONS,
    TextDirection,
    LANGUAGE_LABELS,
} from '@/utils/constants/localizationConstants';
import { LocalizationItem } from '@/types/localizationManagementTypes';

const validationSchema = yup.object({
    name: yup.string().required('Name is required'),
    nativeName: yup.string().required('Native Name is required'),
    code: yup.string().required('Code is required'),

    // flagImage: yup
    //     .mixed<File>()
    //     .optional(),

    flagUrl: yup.string().url('Must be a valid URL').required('Flag URL is required'),

    defaultLanguageLabel: yup.string().required('Default Language Label is required'),

    textDirection: yup
        .mixed<TextDirection>()
        .oneOf(Object.values(TEXT_DIRECTIONS))
        .required('Text Direction is required'),
});

type LocaleFormData = {
    // flagImage: File;
    flagUrl: string;
    name: string;
    nativeName: string;
    code: string;
    defaultLanguageLabel: string;
    textDirection: TextDirection;
};

type LocaleCardProps = {
    data: LocalizationItem;
    isExpanded: boolean;
    onExpand: () => void;
    handleSubmit: (data: LocaleFormData) => void;
};

const Label = ({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) => (
    <label htmlFor={htmlFor} className="my-1 block text-sm font-medium text-gray-900">
        {children}
    </label>
);

const LocaleCard = ({ data, isExpanded, onExpand, handleSubmit }: LocaleCardProps) => {
    const [isEditing, setIsEditing] = useState(false);

    const methods = useForm<LocaleFormData>({
        resolver: yupResolver(validationSchema),
        mode: 'onBlur',
    });

    const {
        register,
        handleSubmit: handleFormSubmit,
        formState: { errors },
        reset,
    } = methods;

    useEffect(() => {
        setIsEditing(false);
    }, [isExpanded]);

    const FormField = ({ children, label }: { children: React.ReactNode; label: string }) =>
        isEditing ? <>{children}</> : <div className="mt-2 text-sm text-gray-700">{label}</div>;

    const handleSave: SubmitHandler<LocaleFormData> = async (formData) => {
        console.log('data', formData);
        handleSubmit(formData);
        setIsEditing(false);
    };

    const handleDiscard = () => {
        reset();
        setIsEditing(false);
    };

    return (
        <div
            className={`mt-4 box-border overflow-hidden rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-all ${isExpanded ? 'h-100' : 'h-16'}`}
        >
            <div className="flex gap-2">
                <Image
                    src="/expandBtn.svg"
                    alt="Expand"
                    width={25}
                    height={25}
                    className={`cursor-pointer ${isExpanded ? 'rotate-180' : ''}`}
                    onClick={onExpand}
                />
                <h2 className="text-lg">{data.officialName}</h2>
                <Switch className="mr-2 ml-auto data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-gray-300" />
                {isExpanded && !isEditing && (
                    <Image
                        src="/editBtn.png"
                        alt="Edit"
                        width={32}
                        height={32}
                        onClick={() => setIsEditing(true)}
                    />
                )}
            </div>
            <FormProvider {...methods}>
                <form
                    onSubmit={handleFormSubmit(handleSave)}
                    className="relative mt-8 grid grid-cols-3 gap-x-8 gap-y-8"
                >
                    <div>
                        <Label htmlFor="name">Name</Label>
                        <FormField label={data.displayName}>
                            <div>
                                <input
                                    type="text"
                                    id="name"
                                    defaultValue={data.displayName}
                                    {...register('name')}
                                    className="focus:border-primary focus:ring-primary block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 shadow-sm sm:text-sm"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>
                        </FormField>
                    </div>

                    <div>
                        <Label htmlFor="nativeName">Native Name</Label>
                        <FormField label={data.nativeName}>
                            <div>
                                <input
                                    type="text"
                                    id="nativeName"
                                    defaultValue={data.nativeName}
                                    {...register('nativeName')}
                                    className="focus:border-primary focus:ring-primary block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 shadow-sm sm:text-sm"
                                />
                                {errors.nativeName && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.nativeName.message}
                                    </p>
                                )}
                            </div>
                        </FormField>
                    </div>

                    <div>
                        <Label htmlFor="code">Code</Label>
                        <FormField label={data.code}>
                            <div>
                                <input
                                    type="text"
                                    id="code"
                                    defaultValue={data.code}
                                    {...register('code')}
                                    className="focus:border-primary focus:ring-primary block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 shadow-sm sm:text-sm"
                                />
                                {errors.code && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.code.message}
                                    </p>
                                )}
                            </div>
                        </FormField>
                    </div>

                    {!isEditing ? (
                        <div>
                            <Label>Flag Image (500x500 px)</Label>
                            <div>
                                <ImageIcon className="h-18 w-18 text-gray-400" />
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4 rounded-md border border-gray-300 p-1">
                            <ImageIcon className="h-18 w-18 text-gray-400" />
                            <div className="flex flex-col justify-start">
                                <div>
                                    <strong>Flag Image</strong> (size: 500x500 px)
                                </div>
                                <div className="flex gap-2 pt-2">
                                    <input
                                        type="file"
                                        accept="image/png, image/jpeg, image/gif"
                                        className="hidden"
                                        id="flagImage"
                                        name="flagImage"
                                    />
                                    <label
                                        htmlFor="flagImage"
                                        className="cursor-pointer rounded-md bg-blue-100 px-4 py-2 text-sm text-blue-600 hover:bg-blue-200"
                                    >
                                        Upload
                                    </label>
                                    <label className="cursor-pointer rounded-md bg-gray-200 px-4 py-2 text-sm hover:bg-gray-300">
                                        Remove
                                    </label>
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <Label htmlFor="flagUrl">FlagUrl</Label>
                        <FormField label={data.flagUrl}>
                            <div>
                                <input
                                    type="text"
                                    defaultValue={data.flagUrl}
                                    id="flagUrl"
                                    {...register('flagUrl')}
                                    className="focus:border-primary focus:ring-primary block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 shadow-sm sm:text-sm"
                                />
                                {errors.flagUrl && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.flagUrl.message}
                                    </p>
                                )}
                            </div>
                        </FormField>
                    </div>

                    <div>
                        <Label htmlFor="defaultLanguageLabel">Default Language Label</Label>
                        <FormField label={data.defaultLanguageLabel}>
                            <div>
                                <select
                                    id="defaultLanguageLabel"
                                    defaultValue={data.defaultLanguageLabel}
                                    {...register('defaultLanguageLabel')}
                                    className="focus:border-primary focus:ring-primary block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 shadow-sm sm:text-sm"
                                >
                                    {Object.entries(LANGUAGE_LABELS).map(([key, value]) => (
                                        <option key={key} value={value}>
                                            {key}
                                        </option>
                                    ))}
                                </select>
                                {errors.defaultLanguageLabel && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.defaultLanguageLabel.message}
                                    </p>
                                )}
                            </div>
                        </FormField>
                    </div>

                    <div>
                        <Label htmlFor="textDirection">Text Direction</Label>
                        <FormField
                            label={
                                Object.keys(TEXT_DIRECTIONS).find(
                                    (key) =>
                                        TEXT_DIRECTIONS[key as keyof typeof TEXT_DIRECTIONS] ===
                                        data.textDirection,
                                ) || data.textDirection
                            }
                        >
                            <div>
                                <select
                                    id="textDirection"
                                    defaultValue={data.textDirection}
                                    {...register('textDirection')}
                                    className="focus:border-primary focus:ring-primary block w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 shadow-sm sm:text-sm"
                                >
                                    {Object.entries(TEXT_DIRECTIONS).map(([key, value]) => (
                                        <option key={key} value={value}>
                                            {key}
                                        </option>
                                    ))}
                                </select>
                                {errors.textDirection && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.textDirection.message}
                                    </p>
                                )}
                            </div>
                        </FormField>
                    </div>
                    {isEditing && (
                        <div className="absolute right-4 -bottom-3 flex gap-2">
                            <Button
                                type="button"
                                onClick={handleDiscard}
                                variant="outline"
                                className="rounded-lg border border-gray-300 bg-gray-100 px-5 py-2 text-gray-500 hover:bg-gray-200"
                            >
                                Discard
                            </Button>
                            <Button
                                type="submit"
                                className="rounded-md bg-blue-500 px-5 py-2 text-white hover:bg-blue-600 disabled:bg-gray-400"
                            >
                                Save
                            </Button>
                        </div>
                    )}
                </form>
            </FormProvider>
        </div>
    );
};

export default LocaleCard;
