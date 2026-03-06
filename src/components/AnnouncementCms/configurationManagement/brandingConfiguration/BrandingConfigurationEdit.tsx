'use client';

import React, { useEffect, useState } from 'react';
import { useForm, Controller, FormProvider, SubmitHandler } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Button } from '@/components/ui/button';
import ColorPicker from './components/ColorPicker';
import FunctionalBackgroundGrid, {
    FunctionalBackground,
} from './components/FunctionalBackgroundGrid';
import BrandingBackgroundDailog from '@/components/Dialog/AnnouncementCmsDailog/BrandingDailog';
import FileUpload from './components/FileUpload';
import { toast } from 'react-toastify';
import { useAuth } from '@/components/Providers/AuthProvider';
import {
    removeBrandingAssets,
    updateBrandingConfiguration,
} from '@/services/configurationService/brandingService';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import {
    BrandingFormInputs,
    BackgroundType,
    colorFields,
    ColorId,
    UpdateBrandingPayload,
} from '@/types/brandingTypes';

const fileField = yup.mixed<File | string>().nullable().default(null);

const brandingValidationSchema = yup.object({
    themeSelection: yup.string().required(),
    primaryColor: yup.string().required(),
    secondaryColor: yup.string().required(),
    backgroundColor: yup.string().required(),
    accentColor: yup.string().required(),
    textColor: yup.string().required(),
    lightThemeLogo: fileField,
    darkThemeLogo: fileField,
    mobileLogo: fileField,
    textLogo: fileField,
    faviconIcon: fileField,
    faviconSvg: fileField,
    faviconPng: fileField,
    functionalBackgrounds: yup
        .array()
        .of(
            yup.object({
                id: yup.string().required(),
                elementKey: yup.string().required(),
                labelText: yup.string().required(),
                isActive: yup.boolean().required(),
                desktopImageUrl: yup.string().nullable().default(null),
                mobileImageUrl: yup.string().nullable().default(null),
                type: yup.mixed<BackgroundType>().oneOf(Object.values(BackgroundType)).required(),
            }),
        )
        .default([])
        .required(),
});

interface BrandingEditFormProps {
    initialData: BrandingFormInputs;
    onCancel: () => void;
    onSaveSuccess: () => void;
}

export default function BrandingEditForm({
    initialData,
    onCancel,
    onSaveSuccess,
}: BrandingEditFormProps) {
    const { tenantId } = useAuth();
    const methods = useForm<BrandingFormInputs>({
        resolver: yupResolver(brandingValidationSchema),
        defaultValues: initialData,
    });
    const { handleSubmit, control, setValue, reset, formState } = methods;

    const [removedAssets, setRemovedAssets] = useState<{
        logos: Partial<
            Record<'lightThemeLogo' | 'darkThemeLogo' | 'mobileLogo' | 'textLogo', boolean>
        >;
        favicons: Partial<Record<'faviconIcon' | 'faviconSvg' | 'faviconPng', boolean>>;
    }>({
        logos: {},
        favicons: {},
    });
    const [removedFunctionalBackground, setRemovedFunctionalBackground] = useState<{
        backgroundId: string;
        type: BackgroundType;
    } | null>(null);

    const [functionalBackgrounds, setFunctionalBackgrounds] = useState<FunctionalBackground[]>(
        initialData.functionalBackgrounds.flatMap((bg) => [
            {
                id: String(bg.id),
                name: bg.labelText,
                elementKey: bg.elementKey,
                type: BackgroundType.DESKTOP,
                image: bg.desktopImageUrl ?? null,
                previewUrl: bg.desktopImageUrl ?? null,
                active: bg.isActive,
            },
            {
                id: String(bg.id),
                name: bg.labelText,
                elementKey: bg.elementKey,
                type: BackgroundType.MOBILE,
                image: bg.mobileImageUrl ?? null,
                previewUrl: bg.mobileImageUrl ?? null,
                active: bg.isActive,
            },
        ]),
    );

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [modalLabel, setModalLabel] = useState('');
    const [modalBackground, setModalBackground] = useState<string | File | null>(null);
    const [activeTab, setActiveTab] = useState<BackgroundType>(BackgroundType.DESKTOP);

    const [isDirty, setIsDirty] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    useEffect(() => {
        setValue(
            'functionalBackgrounds',
            functionalBackgrounds.reduce<BrandingFormInputs['functionalBackgrounds']>((acc, bg) => {
                const baseId = String(bg.id).split('_')[0];
                const existing = acc.find((e) => e.elementKey === bg.elementKey);

                if (bg.type === BackgroundType.DESKTOP) {
                    acc.push({
                        id: baseId,
                        elementKey: bg.elementKey,
                        labelText: bg.name,
                        isActive: bg.active,
                        desktopImageUrl: typeof bg.image === 'string' ? bg.image : null,
                        mobileImageUrl: existing?.mobileImageUrl ?? null,
                        type: bg.type,
                    });
                } else {
                    if (existing) {
                        existing.mobileImageUrl = typeof bg.image === 'string' ? bg.image : null;
                    } else {
                        acc.push({
                            id: baseId,
                            elementKey: bg.elementKey,
                            labelText: bg.name,
                            isActive: bg.active,
                            desktopImageUrl: null,
                            mobileImageUrl: typeof bg.image === 'string' ? bg.image : null,
                            type: bg.type,
                        });
                    }
                }

                return acc;
            }, []),
        );
    }, [functionalBackgrounds, setValue]);

    const handleRemoveLogo = (field: keyof BrandingFormInputs) => {
        setValue(field, null);
        setRemovedAssets((prev) => ({
            ...prev,
            logos: { ...prev.logos, [field]: true },
        }));
        setIsDirty(true);
    };

    const handleRemoveFavicon = (field: keyof BrandingFormInputs) => {
        setValue(field, null);
        setRemovedAssets((prev) => ({
            ...prev,
            favicons: { ...prev.favicons, [field]: true },
        }));
        setIsDirty(true);
    };
    const handleRemoveFunctionalBackground = () => {
        if (!editingId) return;

        setFunctionalBackgrounds((prev) =>
            prev.map((bg) =>
                bg.id === editingId && bg.type === activeTab
                    ? { ...bg, image: null, previewUrl: null }
                    : bg,
            ),
        );

        setRemovedFunctionalBackground({
            backgroundId: editingId,
            type: activeTab,
        });

        setIsDirty(true);
    };

    const onSubmit: SubmitHandler<BrandingFormInputs> = async (data) => {
        if (!tenantId) return;

        const rows = functionalBackgrounds.map((bg) => ({
            elementKey: bg.elementKey,
            labelText: bg.name,
            type: bg.type,
            isActive: bg.active,
            desktopImageUrl:
                bg.type === BackgroundType.DESKTOP && typeof bg.image === 'string'
                    ? bg.image
                    : null,
            mobileImageUrl:
                bg.type === BackgroundType.MOBILE && typeof bg.image === 'string' ? bg.image : null,
            file: bg.image instanceof File ? bg.image : undefined,
        }));

        const payload: UpdateBrandingPayload = {
            theme: {
                themeName: data.themeSelection,
                primaryColor: data.primaryColor,
                secondaryColor: data.secondaryColor,
                backgroundColor: data.backgroundColor,
                accentColor: data.accentColor,
                textColor: data.textColor,
            },

            functionalBackgrounds: rows.map((row) => ({
                elementKey: row.elementKey,
                labelText: row.labelText,
                type: row.type,
                isActive: row.isActive,
                desktopImageUrl: row.desktopImageUrl ?? null,
                mobileImageUrl: row.mobileImageUrl ?? null,
            })),

            functionalBackgroundFiles: rows.reduce<Record<string, File>>((acc, row, index) => {
                if (row.file) {
                    const key =
                        row.type === BackgroundType.DESKTOP
                            ? `backgroundImage_desktop_${index}`
                            : `backgroundImage_mobile_${index}`;
                    acc[key] = row.file;
                }
                return acc;
            }, {}),

            lightThemeLogo: data.lightThemeLogo instanceof File ? data.lightThemeLogo : null,
            darkThemeLogo: data.darkThemeLogo instanceof File ? data.darkThemeLogo : null,
            mobileLogo: data.mobileLogo instanceof File ? data.mobileLogo : null,
            textLogo: data.textLogo instanceof File ? data.textLogo : null,

            faviconIcon: data.faviconIcon instanceof File ? data.faviconIcon : null,
            faviconSvg: data.faviconSvg instanceof File ? data.faviconSvg : null,
            faviconPng: data.faviconPng instanceof File ? data.faviconPng : null,
        };

        try {
            if (
                Object.keys(removedAssets.logos).length > 0 ||
                Object.keys(removedAssets.favicons).length > 0 ||
                removedFunctionalBackground
            ) {
                await removeBrandingAssets(
                    {
                        logos: removedAssets.logos,
                        favicons: removedAssets.favicons,
                        functionalBackground: removedFunctionalBackground
                            ? {
                                  backgroundId: removedFunctionalBackground.backgroundId,
                                  desktopImageUrl:
                                      removedFunctionalBackground.type === BackgroundType.DESKTOP
                                          ? null
                                          : undefined,
                                  mobileImageUrl:
                                      removedFunctionalBackground.type === BackgroundType.MOBILE
                                          ? null
                                          : undefined,
                              }
                            : undefined,
                    },
                    tenantId,
                );
            }

            await updateBrandingConfiguration(payload, tenantId);

            toast.success('Branding updated successfully');
            setIsDirty(false);
            setRemovedAssets({ logos: {}, favicons: {} });

            reset({
                ...data,
                lightThemeLogo: data.lightThemeLogo ?? null,
                darkThemeLogo: data.darkThemeLogo ?? null,
                mobileLogo: data.mobileLogo ?? null,
                textLogo: data.textLogo ?? null,
                faviconIcon: data.faviconIcon ?? null,
                faviconSvg: data.faviconSvg ?? null,
                faviconPng: data.faviconPng ?? null,
            });

            onSaveSuccess();
        } catch (error) {
            console.error('Failed to update branding:', error);
            toast.error('Failed to update branding configuration');
        }
    };

    const handleEdit = (bg: FunctionalBackground) => {
        setEditingId(String(bg.id));
        setModalLabel(bg.name);
        setModalBackground(bg.image);
        setActiveTab(bg.type);
        setModalOpen(true);
    };

    const handleModalSave = () => {
        if (!editingId) return;
        const previewUrl =
            modalBackground instanceof File
                ? URL.createObjectURL(modalBackground)
                : modalBackground;
        setFunctionalBackgrounds((prev) =>
            prev.map((bg) =>
                bg.id === editingId && bg.type === activeTab
                    ? { ...bg, name: modalLabel, image: modalBackground, previewUrl }
                    : bg,
            ),
        );
        setModalOpen(false);
        setIsDirty(true);
    };

    const handleDiscard = () => {
        if (isDirty) {
            setShowConfirm(true);
        } else {
            reset(initialData);
            setFunctionalBackgrounds(
                initialData.functionalBackgrounds.flatMap((bg) => [
                    {
                        id: String(bg.id),
                        name: bg.labelText,
                        elementKey: bg.elementKey,
                        type: BackgroundType.DESKTOP,
                        image: bg.desktopImageUrl ?? null,
                        previewUrl: bg.desktopImageUrl ?? null,
                        active: bg.isActive,
                    },
                    {
                        id: String(bg.id),
                        name: bg.labelText,
                        elementKey: bg.elementKey,
                        type: BackgroundType.MOBILE,
                        image: bg.mobileImageUrl ?? null,
                        previewUrl: bg.mobileImageUrl ?? null,
                        active: bg.isActive,
                    },
                ]),
            );
            onCancel();
        }
    };

    const confirmDiscard = () => {
        reset(initialData);
        setFunctionalBackgrounds(
            initialData.functionalBackgrounds.flatMap((bg) => [
                {
                    id: String(bg.id),
                    name: bg.labelText,
                    elementKey: bg.elementKey,
                    type: BackgroundType.DESKTOP,
                    image: bg.desktopImageUrl ?? null,
                    previewUrl: bg.desktopImageUrl ?? null,
                    active: bg.isActive,
                },
                {
                    id: String(bg.id),
                    name: bg.labelText,
                    elementKey: bg.elementKey,
                    type: BackgroundType.MOBILE,
                    image: bg.mobileImageUrl ?? null,
                    previewUrl: bg.mobileImageUrl ?? null,
                    active: bg.isActive,
                },
            ]),
        );
        setIsDirty(false);
        setShowConfirm(false);
        onCancel();
    };

    return (
        <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <h1 className="mb-6 text-2xl font-bold">Branding Configuration</h1>

                {/* Colors */}
                <section className="mb-10 flex gap-4">
                    {colorFields.map((field) => {
                        const nameMap: Record<ColorId, keyof BrandingFormInputs> = {
                            primary: 'primaryColor',
                            secondary: 'secondaryColor',
                            background: 'backgroundColor',
                            accent: 'accentColor',
                            text: 'textColor',
                        };
                        return (
                            <Controller
                                key={field.id}
                                name={nameMap[field.id]}
                                control={control}
                                render={({ field: f }) => (
                                    <ColorPicker
                                        label={field.label}
                                        value={
                                            typeof f.value === 'string'
                                                ? f.value
                                                : field.initialValue
                                        }
                                        onChange={(value) => {
                                            f.onChange(value);
                                            setIsDirty(true);
                                        }}
                                        readOnly={false}
                                    />
                                )}
                            />
                        );
                    })}
                </section>

                {/* Logos */}
                <section className="mb-10">
                    <h2 className="mb-6 text-xl font-semibold text-gray-800">Logo</h2>
                    <div className="grid grid-cols-3 gap-4">
                        {['lightThemeLogo', 'darkThemeLogo', 'mobileLogo', 'textLogo'].map(
                            (logo) => (
                                <Controller
                                    key={logo}
                                    name={logo as keyof BrandingFormInputs}
                                    control={control}
                                    render={({ field }) => (
                                        <FileUpload
                                            label={logo}
                                            sizeHint="500px x 500px"
                                            name={logo}
                                            currentFile={field.value as File | string | null}
                                            onChange={(file: File | null) => {
                                                field.onChange(file);
                                                setIsDirty(true);
                                            }}
                                            onRemove={() =>
                                                handleRemoveLogo(logo as keyof BrandingFormInputs)
                                            }
                                        />
                                    )}
                                />
                            ),
                        )}
                    </div>
                </section>

                {/* Favicons */}
                <section className="mb-10">
                    <h2 className="mb-6 text-xl font-semibold text-gray-800">Favicon</h2>
                    <div className="grid grid-cols-3 gap-4">
                        {['faviconIcon', 'faviconSvg', 'faviconPng'].map((favicon) => (
                            <Controller
                                key={favicon}
                                name={favicon as keyof BrandingFormInputs}
                                control={control}
                                render={({ field }) => (
                                    <FileUpload
                                        label={favicon}
                                        sizeHint="500px x 500px"
                                        name={favicon}
                                        currentFile={field.value as File | string | null}
                                        onChange={(file: File | null) => {
                                            field.onChange(file);
                                            setIsDirty(true);
                                        }}
                                        onRemove={() =>
                                            handleRemoveFavicon(favicon as keyof BrandingFormInputs)
                                        }
                                    />
                                )}
                            />
                        ))}
                    </div>
                </section>

                {/* Functional Background */}
                <FunctionalBackgroundGrid
                    functionalBackgrounds={functionalBackgrounds}
                    onEdit={handleEdit}
                    onToggleActive={(id, active) => {
                        setFunctionalBackgrounds((prev) =>
                            prev.map((b) => (b.id === id ? { ...b, active } : b)),
                        );
                        setIsDirty(true);
                    }}
                />

                <div className="mt-8 mb-24 flex justify-end gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleDiscard}
                        className="border-none bg-gray-100 px-6 text-gray-500"
                    >
                        Discard
                    </Button>
                    <Button
                        type="submit"
                        disabled={formState.isSubmitting}
                        className="border-none px-6 text-white"
                    >
                        Save
                    </Button>
                </div>
            </form>

            <BrandingBackgroundDailog
                modalOpen={modalOpen}
                setModalOpen={setModalOpen}
                modalLabel={modalLabel}
                setModalLabel={setModalLabel}
                modalBackground={modalBackground}
                setModalBackground={setModalBackground}
                handleModalSave={handleModalSave}
                onRemoveBackground={handleRemoveFunctionalBackground}
            />

            {/* Confirm discard dialog */}
            <ConfirmDialog
                open={showConfirm}
                onConfirm={confirmDiscard}
                onCancel={() => setShowConfirm(false)}
                message="You have unsaved changes. Are you sure you want to discard?"
            />
        </FormProvider>
    );
}
