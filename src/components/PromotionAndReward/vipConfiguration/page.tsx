'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'react-toastify';

import { VIPConfigurationFormData } from '@/components/PromotionAndReward/vipConfiguration/types';
import VIPBenefitsSection from '@/components/PromotionAndReward/vipConfiguration/components/VIPBenefitsSection';
import DailyCashRebateSection from '@/components/PromotionAndReward/vipConfiguration/components/DailyCashRebateSection';
import DailyCashBackSection from '@/components/PromotionAndReward/vipConfiguration/components/DailyCashBackSection';
import LevelUpRequirementsSection from '@/components/PromotionAndReward/vipConfiguration/components/LevelUpRequirementsSection';
import MonthlyTierRetentionSection from '@/components/PromotionAndReward/vipConfiguration/components/MonthlyTierRetentionSection';
import {
    getVIPTiers,
    updateVIPTier,
    uploadVIPTierImage,
    deleteVIPTierImage,
} from '@/services/vipTierService';
import { getAccessToken } from '@/utils/authStorage';
import type { VIPTier, VIPTierBenefitsData } from '@/types/vipTier';

const VIPConfiguration: React.FC = () => {
    const [vipTiers, setVipTiers] = useState<VIPTier[]>([]);
    const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
    const [activeVIPLevel, setActiveVIPLevel] = useState<string>('');
    const [activeCurrency, setActiveCurrency] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<VIPConfigurationFormData>({
        defaultValues: {
            autoApproval: false,
            benefits: {
                upgradeBonus: 0,
                birthdayBonus: 0,
                dailyWithdrawAmount: 0,
                dailyWithdrawLimit: 0,
            },
            dailyCashRebate: {
                sportsbook: 0,
                liveCasino: 0,
                slots: 0,
                esports: 0,
                fishing: 0,
                arcade: 0,
                cockflight: 0,
                lottery: 0,
                horseRacing: 0,
                poker: 0,
            },
            dailyCashBack: {
                sportsbook: 0,
                liveCasino: 0,
                slots: 0,
                esports: 0,
                fishing: 0,
                arcade: 0,
                cockflight: 0,
                lottery: 0,
                horseRacing: 0,
                poker: 0,
            },
            levelUpRequirements: {
                monthlyAccumulatedDeposit: 0,
            },
            monthlyTierRetention: {
                previousMonthTurnover: 0,
            },
        },
    });

    const currentTier = vipTiers.find(
        (tier) => tier.tier_code.toLowerCase() === activeVIPLevel.toLowerCase(),
    );

    const mapApiToFormData = (
        benefits: VIPTierBenefitsData,
        currency: string,
    ): VIPConfigurationFormData => {
        const currencyConfig = benefits.currency_configs[currency];
        return {
            autoApproval: benefits.global_settings.auto_approval_enabled,
            benefits: {
                upgradeBonus: currencyConfig?.benefits.upgrade_bonus_amount || 0,
                birthdayBonus: currencyConfig?.benefits.birthday_bonus_amount || 0,
                dailyWithdrawAmount: currencyConfig?.benefits.daily_withdrawal_max_amount || 0,
                dailyWithdrawLimit: currencyConfig?.benefits.daily_withdrawal_limit_count || 0,
            },
            dailyCashRebate: {
                sportsbook: benefits.daily_cash_rebate_rates.sportsbook || 0,
                liveCasino: benefits.daily_cash_rebate_rates.live_casino || 0,
                slots: benefits.daily_cash_rebate_rates.slots || 0,
                esports: benefits.daily_cash_rebate_rates.esports || 0,
                fishing: benefits.daily_cash_rebate_rates.fishing || 0,
                arcade: benefits.daily_cash_rebate_rates.arcade || 0,
                cockflight: benefits.daily_cash_rebate_rates.cockflight || 0,
                lottery: benefits.daily_cash_rebate_rates.lottery || 0,
                horseRacing: benefits.daily_cash_rebate_rates.horse_racing || 0,
                poker: benefits.daily_cash_rebate_rates.poker || 0,
            },
            dailyCashBack: {
                sportsbook: benefits.daily_cash_back_rates?.sportsbook || 0,
                liveCasino: benefits.daily_cash_back_rates?.live_casino || 0,
                slots: benefits.daily_cash_back_rates?.slots || 0,
                esports: benefits.daily_cash_back_rates?.esports || 0,
                fishing: benefits.daily_cash_back_rates?.fishing || 0,
                arcade: benefits.daily_cash_back_rates?.arcade || 0,
                cockflight: benefits.daily_cash_back_rates?.cockflight || 0,
                lottery: benefits.daily_cash_back_rates?.lottery || 0,
                horseRacing: benefits.daily_cash_back_rates?.horse_racing || 0,
                poker: benefits.daily_cash_back_rates?.poker || 0,
            },
            levelUpRequirements: {
                monthlyAccumulatedDeposit:
                    currencyConfig?.levelup_requirements.monthly_deposit_required || 0,
            },
            monthlyTierRetention: {
                previousMonthTurnover:
                    currencyConfig?.retention_requirements.monthly_renewal_amount || 0,
                monthlyRenewalAmount:
                    currencyConfig?.retention_requirements.monthly_turnover_required || 0,
                monthlyDepositRequired:
                    currencyConfig?.retention_requirements.monthly_deposit_required || 0,
            },
        };
    };

    const mapFormDataToApi = (formData: VIPConfigurationFormData): VIPTierBenefitsData => {
        const currentBenefits = currentTier?.benefits;
        if (!currentBenefits) {
            throw new Error('Current tier benefits not found');
        }

        const updatedCurrencyConfigs = { ...currentBenefits.currency_configs };
        updatedCurrencyConfigs[activeCurrency] = {
            benefits: {
                upgrade_bonus_amount: formData.benefits.upgradeBonus,
                birthday_bonus_amount: formData.benefits.birthdayBonus,
                daily_withdrawal_limit_count: formData.benefits.dailyWithdrawLimit,
                daily_withdrawal_max_amount: formData.benefits.dailyWithdrawAmount,
            },
            levelup_requirements: {
                monthly_deposit_required: formData.levelUpRequirements.monthlyAccumulatedDeposit,
            },
            retention_requirements: {
                monthly_renewal_amount: formData.monthlyTierRetention.monthlyRenewalAmount,
                monthly_deposit_required: formData.monthlyTierRetention.monthlyDepositRequired,
                monthly_turnover_required: formData.monthlyTierRetention.previousMonthTurnover,
            },
        };

        return {
            global_settings: {
                ...currentBenefits.global_settings,
                auto_approval_enabled: formData.autoApproval,
            },
            daily_cash_rebate_rates: {
                sportsbook: formData.dailyCashRebate.sportsbook,
                live_casino: formData.dailyCashRebate.liveCasino,
                slots: formData.dailyCashRebate.slots,
                esports: formData.dailyCashRebate.esports,
                fishing: formData.dailyCashRebate.fishing,
                arcade: formData.dailyCashRebate.arcade,
                cockflight: formData.dailyCashRebate.cockflight,
                lottery: formData.dailyCashRebate.lottery,
                horse_racing: formData.dailyCashRebate.horseRacing,
                poker: formData.dailyCashRebate.poker,
            },
            daily_cash_back_rates: {
                sportsbook: formData.dailyCashBack.sportsbook,
                live_casino: formData.dailyCashBack.liveCasino,
                slots: formData.dailyCashBack.slots,
                esports: formData.dailyCashBack.esports,
                fishing: formData.dailyCashBack.fishing,
                arcade: formData.dailyCashBack.arcade,
                cockflight: formData.dailyCashBack.cockflight,
                lottery: formData.dailyCashBack.lottery,
                horse_racing: formData.dailyCashBack.horseRacing,
                poker: formData.dailyCashBack.poker,
            },
            currency_configs: updatedCurrencyConfigs,
        };
    };

    useEffect(() => {
        const fetchVIPTiers = async () => {
            try {
                const accessToken = getAccessToken();
                if (!accessToken) {
                    toast.error('Authentication required');
                    return;
                }

                const response = await getVIPTiers(accessToken);
                setVipTiers(response.data);

                if (response.data.length > 0) {
                    const firstTier = response.data[0];
                    setActiveVIPLevel(firstTier.tier_code.toLowerCase());

                    const currencies = Object.keys(firstTier.benefits.currency_configs);
                    setAvailableCurrencies(currencies);
                    if (currencies.length > 0) {
                        setActiveCurrency(currencies[0]);
                        const formData = mapApiToFormData(firstTier.benefits, currencies[0]);
                        reset(formData);
                    }
                }
            } catch (error) {
                toast.error(error instanceof Error ? error.message : 'Failed to load VIP tiers');
            } finally {
                setLoading(false);
            }
        };

        fetchVIPTiers();
    }, [reset]);

    useEffect(() => {
        if (currentTier && activeCurrency) {
            const formData = mapApiToFormData(currentTier.benefits, activeCurrency);
            reset(formData);
        }
    }, [activeVIPLevel, activeCurrency, currentTier, reset]);

    const onSubmit = async (data: VIPConfigurationFormData) => {
        try {
            const accessToken = getAccessToken();
            if (!accessToken) {
                toast.error('Authentication required');
                return;
            }

            if (!currentTier) {
                toast.error('No tier selected');
                return;
            }

            const benefitsData = mapFormDataToApi(data);
            const payload = {
                current_version: currentTier.updated_at,
                benefits: benefitsData,
            };

            const result = await updateVIPTier(currentTier.tier_id, payload, accessToken);

            if (result.success) {
                toast.success(
                    `VIP Configuration saved for ${currentTier.tier_name} - ${activeCurrency}`,
                );
                if (result.data) {
                    setVipTiers((prev) =>
                        prev.map((tier) =>
                            tier.tier_id === result.data!.tier_id ? result.data! : tier,
                        ),
                    );
                }
            } else {
                toast.error(result.error || 'Failed to save configuration');
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to save configuration');
        }
    };

    const handleDiscard = () => {
        if (currentTier && activeCurrency) {
            const formData = mapApiToFormData(currentTier.benefits, activeCurrency);
            reset(formData);
            toast.info('Changes discarded');
        }
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !currentTier) return;

        try {
            setUploading(true);
            const accessToken = getAccessToken();
            if (!accessToken) {
                toast.error('Authentication required');
                return;
            }

            const result = await uploadVIPTierImage(currentTier.tier_id, file, accessToken);

            if (result.success && result.data) {
                toast.success('Image uploaded successfully');
                setVipTiers((prev) =>
                    prev.map((tier) =>
                        tier.tier_id === currentTier.tier_id
                            ? { ...tier, tier_image_url: result.data!.image_url }
                            : tier,
                    ),
                );
            } else {
                toast.error(result.error || 'Failed to upload image');
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to upload image');
        } finally {
            setUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleImageRemove = async () => {
        if (!currentTier) return;

        try {
            setUploading(true);
            const accessToken = getAccessToken();
            if (!accessToken) {
                toast.error('Authentication required');
                return;
            }

            const result = await deleteVIPTierImage(currentTier.tier_id, accessToken);

            if (result.success) {
                toast.success('Image removed successfully');
                setVipTiers((prev) =>
                    prev.map((tier) =>
                        tier.tier_id === currentTier.tier_id
                            ? { ...tier, tier_image_url: null }
                            : tier,
                    ),
                );
            } else {
                toast.error(result.error || 'Failed to remove image');
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to remove image');
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center">
                <div className="text-gray-500">Loading VIP tiers...</div>
            </div>
        );
    }

    return (
        <div className="flex h-full bg-gray-50">
            <div className="w-64 border-r border-gray-200 bg-white p-4">
                <h2 className="mb-4 text-lg font-semibold text-gray-800">VIP Levels</h2>
                <div className="space-y-2">
                    {vipTiers.map((tier) => (
                        <button
                            key={tier.tier_id}
                            onClick={() => setActiveVIPLevel(tier.tier_code.toLowerCase())}
                            className={`w-full rounded-lg px-4 py-3 text-left transition-all ${
                                activeVIPLevel === tier.tier_code.toLowerCase()
                                    ? 'bg-[#2463EB1F] text-blue-400'
                                    : 'text-gray-700 hover:bg-[#2463EB19]'
                            }`}
                        >
                            <div className="flex items-center">{tier.tier_name}</div>
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-800">
                        Configure VIP Level Benefit
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-700">Auto Approval</span>
                        <Controller
                            name="autoApproval"
                            control={control}
                            render={({ field }) => (
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={field.value}
                                    onClick={() => field.onChange(!field.value)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:outline-none ${
                                        field.value ? 'bg-blue-600' : 'bg-gray-300'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                            field.value ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            )}
                        />
                    </div>
                </div>

                <div className="mb-6 rounded-lg bg-white p-6 shadow-sm">
                    <div className="flex items-start space-x-6">
                        <div className="flex h-[150px] w-[200px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
                            {currentTier?.tier_image_url ? (
                                <img
                                    src={currentTier.tier_image_url}
                                    alt={currentTier.tier_name}
                                    className="h-full w-full object-contain"
                                />
                            ) : (
                                <span className="text-gray-400">200 x 150</span>
                            )}
                        </div>
                        <div className="flex-1">
                            <h3 className="mb-3 text-lg font-semibold text-gray-800">
                                Upload {currentTier?.tier_name} Level Icon*
                            </h3>
                            <div className="flex space-x-3">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading}
                                    className="rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {uploading ? 'Uploading...' : 'Upload'}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleImageRemove}
                                    disabled={uploading || !currentTier?.tier_image_url}
                                    className="rounded-lg bg-gray-200 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="rounded-lg bg-white p-6 shadow-sm">
                        <div className="mb-6 flex space-x-4 border-b border-gray-200">
                            {availableCurrencies.map((currency) => (
                                <button
                                    key={currency}
                                    type="button"
                                    onClick={() => setActiveCurrency(currency)}
                                    className={`px-4 py-2 font-medium transition-all ${
                                        activeCurrency === currency
                                            ? 'border-b-2 border-blue-600 text-blue-600'
                                            : 'text-gray-600 hover:text-gray-800'
                                    }`}
                                >
                                    {currency}
                                </button>
                            ))}
                        </div>
                        <div className="space-y-6">
                            <VIPBenefitsSection
                                control={control}
                                errors={errors}
                                activeCurrency={activeCurrency}
                            />
                            <LevelUpRequirementsSection
                                control={control}
                                errors={errors}
                                activeCurrency={activeCurrency}
                            />
                            <MonthlyTierRetentionSection
                                control={control}
                                errors={errors}
                                activeCurrency={activeCurrency}
                            />
                            <DailyCashRebateSection control={control} errors={errors} />
                            <DailyCashBackSection control={control} errors={errors} />
                        </div>

                        <div className="mt-8 flex justify-end space-x-4">
                            <button
                                type="button"
                                onClick={handleDiscard}
                                className="rounded-lg bg-gray-200 px-6 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-300"
                            >
                                Discard
                            </button>
                            <button
                                type="submit"
                                className="rounded-lg bg-blue-600 px-6 py-2 font-medium text-white transition-colors hover:bg-blue-700"
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default VIPConfiguration;
