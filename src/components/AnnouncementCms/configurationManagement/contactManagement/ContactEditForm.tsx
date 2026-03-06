'use client';
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useForm, SubmitHandler, FormProvider } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import Image from 'next/image';
import { AlertCircle, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import SocialMediaForm from './SocialMediaForm';
import DynamicMultiSelectForm from '@/components/AnnouncementCms/configurationManagement/DynamicMultiSelectForm';
import {
    getContactConfiguration,
    updateContactConfiguration,
    deleteContactLanguage,
} from '@/services/configurationService/contactService';
import { getTenantLanguages } from '@/services/tenantLanguagesService';
import type {
    ContactConfigurationResponse,
    ContactItem,
    SocialMediaContactItem,
    UpdateContactConfigurationRequest,
} from '@/types/contactManagementType';
import {
    CONTACT_TYPES,
    CONTACT_POSITIONS,
    type ContactType,
    type ContactPosition,
} from '@/utils/constants/contactConstants';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';

interface ContactEditFormProps {
    configurationId?: string;
    onCancel: () => void;
    onSaveSuccess?: (updatedData: ContactConfigurationResponse) => void;
}

type FormInputs = {
    email: string;
    buttonName: string;
    type: ContactType;
    url: string;
    apiKey: string;
    position: ContactPosition;
};

type TenantLanguageOption = {
    label: string;
    value: string;
    subLabel?: string;
    flag?: string;
    isDefault?: boolean;
};

const tenatId = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

const validationSchema = yup.object().shape({
    email: yup.string().email('Must be a valid email').required('Email is required'),
    buttonName: yup.string().required('Button Name is required'),
    type: yup.mixed<ContactType>().oneOf(Object.values(CONTACT_TYPES)).required('Type is required'),
    url: yup.string().url('Must be a valid URL').required('URL is required'),
    apiKey: yup.string().required('API Key is required'),
    position: yup
        .mixed<ContactPosition>()
        .oneOf(Object.values(CONTACT_POSITIONS))
        .required('Position is required'),
});

export default function ContactEditForm({
    configurationId,
    onCancel,
    onSaveSuccess,
}: ContactEditFormProps) {
    const methods = useForm<FormInputs>({
        resolver: yupResolver(validationSchema),
        mode: 'onBlur',
    });

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting, isDirty },
    } = methods;

    const [contacts, setContacts] = useState<ContactItem[]>([]);
    const [socialMediaContacts, setSocialMediaContacts] = useState<SocialMediaContactItem[]>([]);
    const [tenantLanguages, setTenantLanguages] = useState<TenantLanguageOption[]>([]);
    const [selectedLanguageCode, setSelectedLanguageCode] = useState<string>('');
    const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedThumbnail, setSelectedThumbnail] = useState<File | null>(null);
    const [previewThumbnail, setPreviewThumbnail] = useState<string | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isExternalDirty, setIsExternalDirty] = useState(false);
    const hasUnsavedChanges = isDirty || isExternalDirty;

    const activeContact = useMemo(
        () => contacts.find((c) => c.language === selectedLanguageCode),
        [contacts, selectedLanguageCode],
    );

    useEffect(() => {
        const fetchLanguages = async () => {
            try {
                const res = await getTenantLanguages(tenatId, true);
                const options = res.languages.map((lang) => ({
                    label: lang.language_name,
                    value: lang.language_code,
                    subLabel: lang.language_code.toUpperCase(),
                    flag: lang.flag_emoji,
                    isDefault: lang.is_default,
                }));
                setTenantLanguages(options);
            } catch {
                toast.error('Failed to load tenant languages');
            }
        };
        fetchLanguages();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            if (!configurationId) {
                setLoading(false);
                return;
            }
            try {
                const res: ContactConfigurationResponse = await getContactConfiguration(tenatId);
                reset({ email: res.emailAddress });
                setContacts(res.contacts);
                setSocialMediaContacts(res.socialMediaContacts);
                const existingLangs = res.contacts.map((c) => c.language);
                setSelectedLanguages(existingLangs);
                setSelectedLanguageCode(existingLangs[0] || '');
            } catch {
                toast.error('Failed to load configuration data.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [configurationId, reset]);

    useEffect(() => {
        if (!selectedLanguageCode) return;
        const contactToLoad = contacts.find((c) => c.language === selectedLanguageCode);
        if (!contactToLoad) {
            reset({
                buttonName: '',
                type: CONTACT_TYPES.WhatsApp,
                url: '',
                apiKey: '',
                position: CONTACT_POSITIONS.P0,
            });
            setPreviewThumbnail(null);
            setSelectedThumbnail(null);
        } else {
            reset({
                buttonName: contactToLoad.buttonName || '',
                type: (contactToLoad.type as ContactType) || CONTACT_TYPES.WhatsApp,
                url: contactToLoad.url || '',
                apiKey: contactToLoad.apiKey || '',
                position: (contactToLoad.position as ContactPosition) || CONTACT_POSITIONS.P0,
            });
            setPreviewThumbnail(contactToLoad.thumbNailUrl || null);
            setSelectedThumbnail(null);
        }
    }, [selectedLanguageCode, contacts, reset]);

    const handleLanguageChange = useCallback((newValues: string[]) => {
        setSelectedLanguages(newValues);
        setSelectedLanguageCode(newValues[newValues.length - 1] || '');
    }, []);

    const handleThumbnail = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            toast.error('File size must be less than 2MB');
            return;
        }

        setSelectedThumbnail(file);
        const reader = new FileReader();
        reader.onloadend = () => setPreviewThumbnail(reader.result as string);
        reader.readAsDataURL(file);
        setIsExternalDirty(true);
    };
    const handleRemoveThumbnail = () => {
        setSelectedThumbnail(null);
        setPreviewThumbnail(null);
        setIsExternalDirty(true);
    };
    const handleSocialDirty = () => {
        setIsExternalDirty(true);
    };
    const handleCancelClick = () => {
        if (hasUnsavedChanges) {
            setShowConfirm(true);
            return;
        }
        onCancel();
    };

    const handleDeleteLanguage = () => {
        if (!activeContact) return;
        setIsDeleteModalOpen(true);
    };

    const confirmDeleteLanguage = async () => {
        setIsDeleteModalOpen(false);
        if (!activeContact) return;
        const langToDelete = selectedLanguageCode;
        const contactToDelete = contacts.find((c) => c.language === langToDelete);
        if (!contactToDelete) return;
        try {
            await deleteContactLanguage(contactToDelete.id);
            const newContacts = contacts.filter((c) => c.language !== langToDelete);
            const newSelectedLanguages = selectedLanguages.filter((lang) => lang !== langToDelete);
            setContacts(newContacts);
            setSelectedLanguages(newSelectedLanguages);
            setSelectedLanguageCode(newSelectedLanguages[0] || '');
            setSelectedThumbnail(null);
            setPreviewThumbnail(null);
            toast.success(`Language '${langToDelete}' deleted successfully!`);
        } catch {
            toast.error('Failed to delete language configuration.');
        }
    };

    const handleSave: SubmitHandler<FormInputs> = async (data) => {
        try {
            const finalContacts = [...contacts];
            const existingIndex = finalContacts.findIndex(
                (c) => c.language === selectedLanguageCode,
            );
            if (existingIndex !== -1) {
                finalContacts[existingIndex] = {
                    ...finalContacts[existingIndex],
                    buttonName: data.buttonName,
                    type: data.type,
                    url: data.url,
                    apiKey: data.apiKey,
                    position: data.position,
                    thumbNailFile: selectedThumbnail || finalContacts[existingIndex].thumbNailFile,
                };
            } else {
                finalContacts.push({
                    id: '',
                    configurationId: configurationId!,
                    language: selectedLanguageCode,
                    buttonName: data.buttonName,
                    type: data.type,
                    url: data.url,
                    apiKey: data.apiKey,
                    position: data.position,
                    thumbNailUrl: '',
                    config: '',
                    thumbNailFile: selectedThumbnail || undefined,
                });
            }
            const updatePayload: UpdateContactConfigurationRequest = {
                email: data.email,
                tenant_id: tenatId,
                contacts: finalContacts.map((c) => ({
                    language: c.language,
                    buttonName: c.buttonName,
                    type: c.type,
                    url: c.url,
                    apiKey: c.apiKey,
                    position: c.position,
                    thumbNailUrl: c.thumbNailUrl ?? undefined,
                    thumbNailFile: c.thumbNailFile,
                })),
                socialMediaContacts: socialMediaContacts.map((sm) => ({
                    social_media_contact_id: sm.social_media_contact_id,
                    iconUrl: sm.iconFile ? undefined : sm.iconUrl,
                    profileUrl: sm.profileUrl,
                    iconFile: sm.iconFile,
                })),
            };
            if (!configurationId) return;
            await updateContactConfiguration(configurationId, updatePayload);
            toast.success('Saved successfully!');
            const updatedConfig: ContactConfigurationResponse =
                await getContactConfiguration(tenatId);
            setContacts(updatedConfig.contacts);
            setSocialMediaContacts(updatedConfig.socialMediaContacts);
            reset({ email: updatedConfig.emailAddress });
            setIsExternalDirty(false);
            setSelectedThumbnail(null);
            onSaveSuccess?.(updatedConfig);
        } catch {
            toast.error('Failed to save');
        }
    };

    if (loading) return <div className="p-4 text-gray-500">Loading...</div>;

    return (
        <FormProvider {...methods}>
            <form onSubmit={handleSubmit(handleSave)} className="w-full">
                <section className="mb-8">
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <input
                        type="email"
                        {...register('email')}
                        className={cn(
                            'focus:border-primary mt-2 w-full max-w-sm rounded-md border px-3 py-2 text-sm focus:outline-none',
                            errors.email
                                ? 'border-red-500 bg-red-50'
                                : 'border-gray-200 bg-gray-50',
                        )}
                    />
                </section>
                <hr className="my-8 text-gray-200" />
                <DynamicMultiSelectForm
                    name="selectedLanguages"
                    options={tenantLanguages}
                    selected={selectedLanguageCode}
                    selectable
                    removable={false}
                    externalValue={selectedLanguages}
                    onExternalChange={handleLanguageChange}
                    onSelect={(langCode) => setSelectedLanguageCode(langCode)}
                />
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                    <div className="flex flex-col">
                        <label className="block text-sm font-medium text-gray-900">
                            Button Name
                        </label>
                        <input
                            type="text"
                            {...register('buttonName')}
                            className={cn(
                                'focus:border-primary mt-2 w-full rounded-md border px-3 py-2 text-sm focus:outline-none',
                                errors.buttonName
                                    ? 'border-red-500 bg-red-50'
                                    : 'border-gray-200 bg-gray-50',
                            )}
                        />
                        {errors.buttonName && (
                            <p className="mt-1 text-xs text-red-600">{errors.buttonName.message}</p>
                        )}
                    </div>
                    <div className="flex flex-col">
                        <label className="block text-sm font-medium text-gray-900">Type</label>
                        <select
                            {...register('type')}
                            className={cn(
                                'focus:border-primary mt-2 w-full rounded-md border px-3 py-2 text-sm focus:outline-none',
                                errors.type
                                    ? 'border-red-500 bg-red-50'
                                    : 'border-gray-200 bg-gray-50',
                            )}
                        >
                            <option value="" disabled>
                                Select Type
                            </option>
                            {Object.values(CONTACT_TYPES).map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                        {errors.type && (
                            <p className="mt-1 text-xs text-red-600">{errors.type.message}</p>
                        )}
                    </div>
                    <div className="flex flex-col">
                        <label className="block text-sm font-medium text-gray-900">URL</label>
                        <input
                            type="url"
                            {...register('url')}
                            className={cn(
                                'focus:border-primary mt-2 w-full rounded-md border px-3 py-2 text-sm focus:outline-none',
                                errors.url
                                    ? 'border-red-500 bg-red-50'
                                    : 'border-gray-200 bg-gray-50',
                            )}
                        />
                        {errors.url && (
                            <p className="mt-1 text-xs text-red-600">{errors.url.message}</p>
                        )}
                    </div>
                    <div className="flex flex-col">
                        <label className="block text-sm font-medium text-gray-900">API Key</label>
                        <input
                            type="text"
                            {...register('apiKey')}
                            className={cn(
                                'focus:border-primary mt-2 w-full rounded-md border px-3 py-2 text-sm focus:outline-none',
                                errors.apiKey
                                    ? 'border-red-500 bg-red-50'
                                    : 'border-gray-200 bg-gray-50',
                            )}
                        />
                        {errors.apiKey && (
                            <p className="mt-1 text-xs text-red-600">{errors.apiKey.message}</p>
                        )}
                    </div>
                    <div className="flex flex-col">
                        <label className="block text-sm font-medium text-gray-900">Position</label>
                        <select
                            {...register('position')}
                            className={cn(
                                'focus:border-primary mt-2 w-full rounded-md border px-3 py-2 text-sm focus:outline-none',
                                errors.position
                                    ? 'border-red-500 bg-red-50'
                                    : 'border-gray-200 bg-gray-50',
                            )}
                        >
                            <option value="" disabled>
                                Select Position
                            </option>
                            {Object.values(CONTACT_POSITIONS).map((pos) => (
                                <option key={pos} value={pos}>
                                    {pos}
                                </option>
                            ))}
                        </select>
                        {errors.position && (
                            <p className="mt-1 text-xs text-red-600">{errors.position.message}</p>
                        )}
                    </div>
                </div>
                <div className="mt-4 flex flex-col">
                    <label className="mt-4 block text-sm font-medium text-gray-700">
                        Thumbnail
                    </label>
                    <div className="mt-3 flex items-center gap-4">
                        <div className="relative h-[150px] w-[200px] overflow-hidden rounded-md border-2 border-gray-300 bg-gray-100">
                            {previewThumbnail ? (
                                <Image
                                    src={previewThumbnail}
                                    alt="Thumbnail"
                                    fill
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center text-center text-sm text-gray-500">
                                    Supports: PNG, JPG, GIF (Max: 2MB)
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-4">
                            <input
                                type="file"
                                accept="image/png, image/jpeg, image/gif"
                                onChange={handleThumbnail}
                                className="hidden"
                                id="thumbnailUpload"
                            />
                            <label
                                htmlFor="thumbnailUpload"
                                className="cursor-pointer rounded-md bg-blue-100 px-6 py-2 text-sm text-blue-600 hover:bg-blue-200"
                            >
                                Upload
                            </label>
                            {(selectedThumbnail || previewThumbnail) && (
                                <button
                                    type="button"
                                    onClick={handleRemoveThumbnail}
                                    className="rounded-md bg-gray-200 px-6 py-2 text-sm hover:bg-gray-300"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <hr className="my-8 text-gray-200" />

                <div className="flex items-center justify-end">
                    {activeContact && (
                        <Button
                            type="button"
                            onClick={handleDeleteLanguage}
                            variant="destructive"
                            className="mt-6 flex-shrink-0 items-end gap-2 bg-red-500 text-white"
                        >
                            <Trash2 className="h-4 w-4 text-white" /> Delete This Language
                        </Button>
                    )}
                </div>

                <SocialMediaForm
                    socialMediaContacts={socialMediaContacts}
                    setSocialMediaContacts={setSocialMediaContacts}
                    tenantId={tenatId}
                    onDirty={handleSocialDirty}
                />
                <div className="mt-8 flex justify-end gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancelClick}
                        className="border-none bg-gray-100 px-6 text-gray-500"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="border-none px-6 text-white"
                    >
                        Save
                    </Button>
                </div>
            </form>

            <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
                <DialogContent className="rounded-xl p-8 text-center sm:max-w-[380px]">
                    <DialogHeader className="flex flex-col items-center">
                        <div className="mb-4 text-blue-500">
                            <AlertCircle className="h-[60px] w-[60px]" />
                        </div>
                        <DialogTitle className="mb-3 text-xl font-semibold">
                            Delete Language
                        </DialogTitle>
                        <DialogDescription className="text-center text-base leading-relaxed text-gray-700">
                            All content for this language will be permanently removed and cannot be
                            recovered.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex flex-col justify-between gap-3 pt-6">
                        <Button
                            type="button"
                            variant="outline"
                            className="h-auto w-full rounded-lg border-gray-300 bg-white px-6 py-2 font-medium text-gray-600 hover:bg-gray-50"
                            onClick={() => setIsDeleteModalOpen(false)}
                        >
                            Discard
                        </Button>
                        <Button
                            type="button"
                            variant="default"
                            className="h-auto w-full rounded-lg bg-blue-500 px-6 py-2 font-medium text-white hover:bg-blue-600"
                            onClick={confirmDeleteLanguage}
                        >
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={showConfirm}
                onConfirm={() => {
                    setShowConfirm(false);
                    onCancel();
                }}
                onCancel={() => setShowConfirm(false)}
                message="Are you sure you want to discard changes?"
            />
        </FormProvider>
    );
}
