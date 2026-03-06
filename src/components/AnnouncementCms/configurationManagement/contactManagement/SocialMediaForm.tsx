'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { CirclePlus, Edit, Trash2, ImagePlus, Upload } from 'lucide-react';
import { toast } from 'react-toastify';
import { SocialMediaContactItem, SocialMediaData } from '@/types/contactManagementType';

interface SocialMediaFormProps {
    socialMediaContacts: SocialMediaContactItem[];
    setSocialMediaContacts: React.Dispatch<React.SetStateAction<SocialMediaContactItem[]>>;
    tenantId: string;
    onDirty: () => void;
}

const SocialMediaForm: React.FC<SocialMediaFormProps> = ({
    socialMediaContacts,
    setSocialMediaContacts,
    tenantId,
    onDirty,
}) => {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [socialMode, setSocialMode] = useState<'add' | 'edit'>('add');
    const [currentSocial, setCurrentSocial] = useState<SocialMediaData | null>(null);

    const handleAddSocialMedia = () => {
        setSocialMode('add');
        const tempId = `temp_${Date.now()}`;
        setCurrentSocial({
            social_media_contact_id: tempId,
            profileUrl: '',
            iconUrl: null,
            iconFile: null,
        });
        setIsDialogOpen(true);
    };

    const handleEdit = (sm: SocialMediaContactItem) => {
        setSocialMode('edit');
        setCurrentSocial({
            social_media_contact_id: sm.social_media_contact_id,
            profileUrl: sm.profileUrl || '',
            iconUrl: sm.iconUrl || sm.platformIconUrl || null,
            iconFile: null,
        });
        setIsDialogOpen(true);
    };

    const handleDelete = (sm: SocialMediaContactItem) => {
        const id = sm.social_media_contact_id || '';
        if (!id) return;
        setSocialMediaContacts((prev) =>
            prev.filter((s) => (s.social_media_contact_id || '') !== id),
        );
        onDirty();
        toast.success('Deleted successfully!');
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        setCurrentSocial((prev) => ({
            ...(prev ?? {}),
            iconUrl: url,
            iconFile: file,
        }));
        onDirty();
    };

    const handleRemoveIcon = () => {
        setCurrentSocial((prev) => (prev ? { ...prev, iconUrl: null, iconFile: null } : null));
        onDirty();
    };

    const handleSaveSocialMedia = () => {
        if (!currentSocial?.profileUrl) {
            toast.error('Profile URL is required');
            return;
        }

        if (socialMode === 'add') {
            const tempId = `temp_${Date.now()}`;
            setSocialMediaContacts((prev) => [
                ...prev,
                {
                    social_media_contact_id: tempId,
                    tenant_id: tenantId,
                    configurationId: '',
                    config: '',
                    profileUrl: currentSocial.profileUrl,
                    iconUrl: currentSocial.iconUrl || null,
                    iconFile: currentSocial.iconFile || null,
                } as SocialMediaContactItem,
            ]);
        } else {
            setSocialMediaContacts((prev) =>
                prev.map((sm) =>
                    sm.social_media_contact_id === currentSocial.social_media_contact_id
                        ? {
                              ...sm,
                              profileUrl: currentSocial.profileUrl,
                              iconUrl: currentSocial.iconUrl || sm.iconUrl,
                              iconFile: currentSocial.iconFile || sm.iconFile,
                          }
                        : sm,
                ),
            );
        }
        onDirty();
        setIsDialogOpen(false);
        setCurrentSocial(null);
    };

    return (
        <div className="mt-4">
            <h2 className="mb-3 text-lg font-medium text-gray-900">Social Media</h2>
            <button
                type="button"
                className="text-primary mb-5 flex items-center gap-2"
                onClick={handleAddSocialMedia}
            >
                <CirclePlus size={20} strokeWidth={2} />
                <span className="text-lg font-medium">Add Social Media</span>
            </button>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {socialMediaContacts.map((sm) => (
                    <div
                        key={sm.social_media_contact_id || ''}
                        className="flex min-w-0 items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm"
                    >
                        <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 overflow-hidden rounded-md bg-gray-100">
                                {sm.iconUrl ? (
                                    <Image
                                        src={sm.iconUrl}
                                        alt="icon"
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <ImagePlus className="h-6 w-6 text-gray-500" />
                                )}
                            </div>
                            <div>
                                <p className="truncate text-xs text-gray-500">
                                    {sm.profileUrl || ''}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="default"
                                onClick={() => handleEdit(sm)}
                                className="border-none"
                            >
                                <Edit className="h-4 w-4 text-white" />
                            </Button>
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDelete(sm)}
                                className="bg-red-500"
                            >
                                <Trash2 className="h-4 w-4 text-white" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="w-[420px] rounded-xl p-6">
                    <DialogHeader>
                        <DialogTitle className="text-lg font-semibold capitalize">
                            {socialMode === 'edit' ? 'Edit Social Media' : 'Add Social Media'}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="mt-4 flex flex-col gap-4">
                        <div className="mb-4 flex items-center gap-4">
                            <div className="relative flex h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-md bg-gray-100">
                                {currentSocial?.iconUrl ? (
                                    <Image
                                        src={currentSocial.iconUrl}
                                        alt="Social icon"
                                        fill
                                        className="rounded-md object-cover"
                                    />
                                ) : (
                                    <ImagePlus className="h-6 w-6 text-gray-500" />
                                )}
                            </div>

                            <div className="flex gap-2">
                                <input
                                    type="file"
                                    id="socialUpload"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                                <label
                                    htmlFor="socialUpload"
                                    className="text-primary flex cursor-pointer items-center gap-2 rounded-md bg-blue-100 px-4 py-2 text-sm font-medium"
                                >
                                    <Upload className="h-4 w-4" /> Upload
                                </label>
                                <Button
                                    variant="secondary"
                                    onClick={handleRemoveIcon}
                                    className="bg-gray-100 px-6"
                                    disabled={!currentSocial?.iconUrl}
                                >
                                    Remove
                                </Button>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-700">Profile URL</label>
                            <input
                                type="text"
                                placeholder="Enter Profile URL"
                                value={currentSocial?.profileUrl ?? ''}
                                onChange={(e) =>
                                    setCurrentSocial((prev) => ({
                                        ...prev,
                                        profileUrl: e.target.value,
                                    }))
                                }
                                className="mt-2 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-blue-500"
                            />
                        </div>
                    </div>

                    <DialogFooter className="mt-4 flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsDialogOpen(false)}
                            className="border border-gray-300 bg-gray-50 px-6 text-gray-500"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="default"
                            className="px-6 text-white"
                            onClick={handleSaveSocialMedia}
                        >
                            Save
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default SocialMediaForm;
