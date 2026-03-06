'use client';

import { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { Pencil } from 'lucide-react';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import SeoSidebar, { Section } from './SeoSidebar';
import SeoBase from './components/SeoBase';
import MetaTags from './components/MetaTags';
import HeaderScripts from './components/HeaderScripts';
import PathRules from './components/PathRules';
import {
    getSeoConfigByDomain,
    upsertSeoConfigWithLanguages,
    UpsertSeoConfigRequest,
} from '@/services/seoService/seoService';

interface LanguageContent {
    titleTemplate: string;
    titleSeparator: string;
    description: string;
    keywords: string[];
    author: string;
}

interface SeoFormData {
    domainUrl: string;
    status: boolean;
    robotFile: string;
    canonicalAmpBase: string;
    ampEnabled: boolean;
    languages: string[];
    languageContent: Record<string, LanguageContent>;
}

interface SeoRow {
    id: string;
    domainId: string;
    domainUrl: string;
    status: string;
    noOfScript: number;
    canonicalAmpUrl: string;
    ampEnabled: boolean;
    lastUpdated: string;
    updatedBy: string;
}

interface EditSeoConfigurationProps {
    setTableView: () => void;
    editSeoId: string | null;
    domainId: string | null;
    initialData: SeoRow;
}

export default function EditSeoConfiguration({
    setTableView,
    editSeoId,
    domainId,
    initialData,
}: EditSeoConfigurationProps) {
    const [currentSection, setCurrentSection] = useState<Section>('seoBase');
    const [isEditMode, setIsEditMode] = useState(false);
    const [loading, setLoading] = useState(false);
    const [tenantId, setTenantId] = useState('');

    const methods = useForm<SeoFormData>({
        defaultValues: {
            domainUrl: initialData.domainUrl,
            status: initialData.status === 'active',
            robotFile: '',
            canonicalAmpBase: '',
            ampEnabled: false,
            languages: [],
            languageContent: {},
        },
    });

    const { watch, setValue, reset } = methods;
    const domainUrl = watch('domainUrl');
    const status = watch('status');

    useEffect(() => {
        const fetchSeoConfig = async () => {
            if (!domainId) return;

            setLoading(true);
            try {
                const data = await getSeoConfigByDomain(domainId);

                setTenantId(data.tenant_id);

                const languageContent: Record<string, LanguageContent> = {};
                const languageCodes: string[] = [];

                data.languages.forEach((lang) => {
                    languageCodes.push(lang.language_code);
                    languageContent[lang.language_code] = {
                        titleTemplate: lang.title_template,
                        titleSeparator: lang.title_separator,
                        description: lang.description,
                        keywords: lang.keywords,
                        author: lang.author,
                    };
                });

                reset({
                    domainUrl: initialData.domainUrl,
                    status: data.status === 'ACTIVE',
                    robotFile: data.robot_file_url,
                    canonicalAmpBase: data.canonical_amp_base,
                    ampEnabled: data.amp_enabled,
                    languages: languageCodes,
                    languageContent,
                });
            } catch (error) {
                console.error('Failed to fetch SEO configuration:', error);
                toast.error('Failed to load SEO configuration');
            } finally {
                setLoading(false);
            }
        };

        fetchSeoConfig();
    }, [domainId, initialData.domainUrl, reset]);

    const renderSection = () => {
        switch (currentSection) {
            case 'seoBase':
                return <SeoBase isEditMode={isEditMode} />;
            case 'metaTags':
                return <MetaTags />;
            case 'headerScripts':
                return editSeoId && domainId ? <HeaderScripts domainId={domainId} /> : null;
            case 'pathRules':
                return <PathRules />;
            default:
                return <SeoBase isEditMode={isEditMode} />;
        }
    };

    const handleSubmit = async () => {
        if (!domainId) return;

        setLoading(true);
        try {
            const formData = methods.getValues();

            const languages = formData.languages.map((langCode) => ({
                language_code: langCode,
                title_template: formData.languageContent[langCode]?.titleTemplate || '',
                title_separator: formData.languageContent[langCode]?.titleSeparator || '',
                description: formData.languageContent[langCode]?.description || '',
                keywords: formData.languageContent[langCode]?.keywords || [],
                author: formData.languageContent[langCode]?.author || '',
            }));

            const requestData: UpsertSeoConfigRequest = {
                domain_id: domainId,
                tenant_id: tenantId,
                status: formData.status ? 'ACTIVE' : 'INACTIVE',
                robot_file_url: formData.robotFile,
                amp_enabled: formData.ampEnabled,
                canonical_amp_base: formData.canonicalAmpBase,
                languages,
            };

            await upsertSeoConfigWithLanguages(requestData);
            toast.success('SEO configuration saved successfully');
            setTableView();
        } catch (error) {
            console.error('Failed to save SEO configuration:', error);
            toast.error('Failed to save SEO configuration');
        } finally {
            setLoading(false);
        }
    };

    if (loading && !methods.formState.isDirty) {
        return (
            <div className="flex h-96 items-center justify-center">
                <div className="text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                    <p className="mt-2 text-gray-600">Loading SEO configuration...</p>
                </div>
            </div>
        );
    }

    return (
        <FormProvider {...methods}>
            <div className="bg-white px-8 py-7">
                <div className="flex flex-col gap-5">
                    <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                        <h2 className="text-xl font-semibold text-gray-900">
                            Edit SEO Configuration
                        </h2>
                        <div className="flex items-center gap-3">
                            <ToggleSwitch enabled={isEditMode} onChange={setIsEditMode} />
                            <button
                                onClick={() => setIsEditMode(!isEditMode)}
                                className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                            >
                                <Pencil className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-6">
                        <SeoSidebar
                            currentSection={currentSection}
                            onSectionChange={setCurrentSection}
                        />

                        <div className="flex-1">
                            <div className="rounded-lg bg-white">
                                <div className="p-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-2">
                                            <Label className="font-medium text-[#757575]">
                                                Domain URL
                                            </Label>
                                            {isEditMode ? (
                                                <Input
                                                    type="text"
                                                    value={domainUrl}
                                                    onChange={(e) =>
                                                        setValue('domainUrl', e.target.value)
                                                    }
                                                    placeholder="Enter domainURL"
                                                    className="border-[#e0e0e0] bg-[#fafafa] text-[#212121] focus:ring-2 focus:ring-[#2463eb]"
                                                />
                                            ) : (
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-sm text-gray-900">
                                                        {domainUrl || '-'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="font-medium text-[#757575]">
                                                Status
                                            </Label>
                                            {isEditMode ? (
                                                <div className="flex items-center gap-3">
                                                    <ToggleSwitch
                                                        enabled={status}
                                                        onChange={(val) => setValue('status', val)}
                                                    />
                                                    <span
                                                        className={`text-sm font-medium ${status ? 'text-green-600' : 'text-gray-500'}`}
                                                    >
                                                        {status ? 'Active' : 'Disabled'}
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className={`h-2.5 w-2.5 rounded-full ${status ? 'bg-green-500' : 'bg-red-500'}`}
                                                    />
                                                    <span className="text-sm text-gray-900">
                                                        {status ? 'Active' : 'Inactive'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="ml-1 border-t border-gray-200"></div>

                                <div className="min-w-[200px] p-6">{renderSection()}</div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <Button
                            type="button"
                            onClick={setTableView}
                            className="border-stroke rounded-md border bg-[#FAFAFA] px-[22px] py-[10px] text-sm"
                        >
                            Discard
                        </Button>

                        <Button
                            type="button"
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-primary rounded-md px-[22px] py-[10px] text-sm text-white disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save'}
                        </Button>
                    </div>
                </div>
            </div>
        </FormProvider>
    );
}
