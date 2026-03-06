import { useState, useEffect } from 'react';
import { useForm, FormProvider, FieldErrors, Path } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRouter } from '@/i18n/routing';
import { Card } from 'primereact/card';
import { Button } from '@/components/ui/button';
import toast, { Toaster } from 'react-hot-toast';
import GameConfig from '@/components/PromotionAndReward/createPromotion/gameConfig/page';
import { PromotionSchema } from '@/components/PromotionAndReward/createPromotion/PromotionSchema';
import PromotionMainInfo from '@/components/PromotionAndReward/createPromotion/promotionMainInfo/page';
import BonusConfiguration from '@/components/PromotionAndReward/createPromotion/bonusConfiguration/page';
import TargetConfiguration from '@/components/PromotionAndReward/createPromotion/targetConfiguration/page';
import PromotionSidebar from '@/components/PromotionAndReward/PromotionSidebar';
import { PromotionFormValues } from '@/types/promotionManagementTypes';
import { PERCENTAGE_BONUS_TYPE_VALUE } from '@/utils/constants/promotion';
import { fetchParentCurrencies } from '@/data/api/TransactionWallet/currenciesManagement';
import {
    createPromotion,
    transformFormDataToRequest,
} from '@/data/api/PromotionAndReward/createPromotion';

type Section = 'promotion' | 'bonus' | 'target' | 'game';

const sectionPrefixes: Record<Section, string[]> = {
    promotion: [
        'name',
        'promotionCode',
        'promotionType',
        'description',
        'bannerPosition',
        'dateRange',
        'categories',
        'languages',
        'selectedLanguage',
        'bonusData',
    ],
    bonus: [
        'bonusType',
        'bonusPercentage',
        'turnoverMultiplier',
        'expiryDays',
        'applyToDeposit',
        'bonusMethod',
        'currency',
    ],
    target: ['isNewUsersOnly', 'vipLevels', 'totalClaims', 'claimsPerUser', 'frequency'],
    game: ['gameConfig'],
};

const initialValues: PromotionFormValues = {
    name: '',
    promotionCode: '',
    promotionType: '',
    description: '',
    bannerPosition: '',
    dateRange: null,
    categories: [],
    languages: ['en'],
    selectedLanguage: 'en',
    bonusData: {
        en: {
            promotionName: '',
            shortDesc: '',
            fullDesc: '',
            thumbnail: null,
            banner: null,
            terms: '',
        },
    },
    bonusType: 'percentage',
    bonusPercentage: '',
    turnoverMultiplier: '',
    expiryDays: '',
    applyToDeposit: '',
    bonusMethod: 'percentage',
    currency: [PERCENTAGE_BONUS_TYPE_VALUE],
    isNewUsersOnly: false,
    vipLevels: ['silver'],
    totalClaims: '',
    claimsPerUser: '',
    frequency: 'unlimited',
    gameConfig: {},
};

export default function CreatePromotion() {
    const router = useRouter();
    const [currentSection, setCurrentSection] = useState<Section>('promotion');
    const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
    const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        setLoading(true);
        fetchParentCurrencies()
            .then((data) => {
                setAvailableCurrencies(data.currencies);
                setLoading(false);
            })
            .catch(() => {
                setError('Failed to fetch currencies');
                setLoading(false);
            });
    }, []);

    const methods = useForm<PromotionFormValues>({
        resolver: yupResolver(PromotionSchema) as never,
        defaultValues: initialValues,
        mode: 'onChange',
    });

    const sections: Section[] = ['promotion', 'bonus', 'target', 'game'];
    const currentIndex = sections.indexOf(currentSection);
    const isFirstSection = currentIndex === 0;
    const isLastSection = currentIndex === sections.length - 1;

    const onValid = async (data: PromotionFormValues) => {
        setSubmitting(true);
        try {
            // Transform form data to API request format
            const requestData = await transformFormDataToRequest(data);
            await createPromotion(requestData);

            toast.success('Promotion created successfully!');

            // Redirect to promotion management page
            router.push('/promotionreward/promotionManagement');
        } catch (error) {
            console.error('Failed to create promotion:', error);
            const errorMessage =
                error instanceof Error ? error.message : 'Failed to create promotion';
            toast.error(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const onInvalid = (errors: FieldErrors<PromotionFormValues>) => {
        const sectionsOrder: Section[] = ['promotion', 'bonus', 'target', 'game'];
        const errorFields = Object.keys(errors);
        for (const section of sectionsOrder) {
            const prefixes = sectionPrefixes[section];
            const field = errorFields.find((f) => prefixes.some((p) => f.startsWith(p) || f === p));
            if (field) {
                const sectionName = section.charAt(0).toUpperCase() + section.slice(1);
                toast.error(`Please fix errors in ${sectionName} section`);
                setCurrentSection(section);
                if (field === 'bonusData') {
                    const bonusDataErrors = errors.bonusData;
                    if (bonusDataErrors && typeof bonusDataErrors === 'object') {
                        const lang = Object.keys(bonusDataErrors)[0];
                        methods.setValue('selectedLanguage', lang, { shouldDirty: true });
                    }
                }
                methods.setFocus(field as Path<PromotionFormValues>);
                break;
            }
        }
    };

    const handleNext = (e: React.MouseEvent) => {
        e.preventDefault();
        if (!isLastSection) {
            setCurrentSection(sections[currentIndex + 1]);
        }
    };

    const handlePrevious = () => {
        if (!isFirstSection) {
            setCurrentSection(sections[currentIndex - 1]);
        }
    };

    return (
        <Card className="mx-8 my-7 flex flex-col rounded-xl bg-white p-5 shadow-md">
            <h1 className="text-xl font-semibold">Create Promotion</h1>
            <div className="my-5 h-px w-full rounded-full bg-gray-100" />
            <FormProvider {...methods}>
                <form onSubmit={methods.handleSubmit(onValid, onInvalid)} className="flex gap-4">
                    {/* Category sidebar */}
                    <PromotionSidebar
                        currentSection={currentSection}
                        onSectionChange={setCurrentSection}
                    />

                    {/* Category form */}
                    <div className="flex flex-1 flex-col gap-5">
                        {currentSection === 'promotion' && <PromotionMainInfo />}
                        {currentSection === 'bonus' && (
                            <BonusConfiguration
                                availableCurrencies={availableCurrencies}
                                selectedCurrencies={selectedCurrencies}
                                onSelectedCurrenciesChange={setSelectedCurrencies}
                                loading={loading}
                                error={error}
                            />
                        )}
                        {currentSection === 'target' && <TargetConfiguration />}
                        {currentSection === 'game' && <GameConfig />}

                        <div className="flex justify-between gap-3">
                            {!isFirstSection ? (
                                <Button
                                    type="button"
                                    onClick={handlePrevious}
                                    className="cursor-pointer rounded-md border border-gray-300 bg-white px-6 py-3 text-sm hover:bg-gray-100"
                                >
                                    Previous
                                </Button>
                            ) : (
                                <div />
                            )}
                            <div className="flex gap-3">
                                <Button
                                    type="button"
                                    onClick={() =>
                                        router.push('/promotionreward/promotionManagement')
                                    }
                                    className="border-stroke cursor-pointer rounded-md border bg-white px-6 py-3 text-sm hover:bg-red-500 hover:text-white"
                                >
                                    Discard
                                </Button>
                                {!isLastSection ? (
                                    <Button
                                        type="button"
                                        onClick={handleNext}
                                        className="bg-primary cursor-pointer rounded-md px-6 py-3 text-sm text-white"
                                    >
                                        Next
                                    </Button>
                                ) : (
                                    <Button
                                        type="submit"
                                        disabled={submitting}
                                        className="bg-primary cursor-pointer rounded-md px-6 py-3 text-sm text-white disabled:opacity-50"
                                    >
                                        {submitting ? 'Saving...' : 'Save'}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </form>
            </FormProvider>
            <Toaster position="top-right" />
        </Card>
    );
}
