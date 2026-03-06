'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
    fetchAggregatorConfigs,
    fetchTenantCurrencies,
    updateAggregatorConfig,
    ProviderConfigRow,
    getSportsConfig,
    extractCurrenciesFromConfigs,
    UpdateSportsConfigRequest,
} from '@/data/api/Aggregator/sportsAndLiveCasinoApi';

interface ProviderTab {
    id: string;
    name: string;
}

interface CurrencyConfig {
    aggregator_config_id: string;
    currency: string;
    minBet: string;
    maxBet: string;
    maxBetPerMatch: string;
    parlayMinBet: string;
    parlayMaxBet: string;
    parlayMaxPerMatch: string;
}

const SportsConfigurationTab: React.FC = () => {
    const [providers, setProviders] = useState<ProviderTab[]>([]);
    const [activeProvider, setActiveProvider] = useState<string>('');
    const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
    const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>([]);
    const [configurations, setConfigurations] = useState<
        Record<string, Record<string, CurrencyConfig>>
    >({});
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Load currencies and sports configs
    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch tenant currencies from Wallet Service
            let currencies: string[] = [];
            try {
                currencies = await fetchTenantCurrencies();
            } catch (error) {
                console.warn('Failed to fetch tenant currencies, extracting from configs:', error);
            }

            // Fetch sports configs
            const response = await fetchAggregatorConfigs('SPORTS');

            // If no currencies from wallet service, extract from config response
            if (currencies.length === 0) {
                currencies = extractCurrenciesFromConfigs(response);
            }

            setAvailableCurrencies(currencies);

            // Set first currency as selected if none selected
            if (currencies.length > 0 && selectedCurrencies.length === 0) {
                setSelectedCurrencies([currencies[0]]);
            }

            // Transform API response to provider tabs
            const providerTabs: ProviderTab[] = response.configs.map((row: ProviderConfigRow) => ({
                id: row.game_provider.game_provider_id,
                name: row.game_provider.name,
            }));

            // Transform API response to configurations
            const configs: Record<string, Record<string, CurrencyConfig>> = {};
            for (const row of response.configs) {
                const providerId = row.game_provider.game_provider_id;
                configs[providerId] = {};

                for (const currency of currencies) {
                    const currencyConfig = getSportsConfig(row, currency);
                    if (currencyConfig) {
                        configs[providerId][currency] = {
                            aggregator_config_id: currencyConfig.aggregator_config_id,
                            currency: currency,
                            minBet: currencyConfig.min_bet?.toString() || '0',
                            maxBet: currencyConfig.max_bet?.toString() || '0',
                            maxBetPerMatch: currencyConfig.max_match?.toString() || '0',
                            parlayMinBet: '', // Backend coming soon
                            parlayMaxBet: currencyConfig.max_parlay?.toString() || '0',
                            parlayMaxPerMatch: '', // Backend coming soon
                        };
                    }
                }
            }

            setProviders(providerTabs);
            setConfigurations(configs);

            // Set first provider as active if not set
            if (providerTabs.length > 0 && !activeProvider) {
                setActiveProvider(providerTabs[0].id);
            }
        } catch (error) {
            console.error('Failed to load sports configs:', error);
            toast.error(
                error instanceof Error ? error.message : 'Failed to load sports configurations',
            );
        } finally {
            setLoading(false);
        }
    }, [activeProvider, selectedCurrencies.length]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const getCurrencyConfig = useCallback(
        (currency: string): CurrencyConfig => {
            const providerConfig = configurations[activeProvider];
            if (providerConfig && providerConfig[currency]) {
                return providerConfig[currency];
            }
            return {
                aggregator_config_id: '',
                currency,
                minBet: '',
                maxBet: '',
                maxBetPerMatch: '',
                parlayMinBet: '',
                parlayMaxBet: '',
                parlayMaxPerMatch: '',
            };
        },
        [configurations, activeProvider],
    );

    const handleCurrencyToggle = (currencyCode: string) => {
        setSelectedCurrencies((prev) => {
            if (prev.includes(currencyCode)) {
                if (prev.length === 1) return prev;
                return prev.filter((c) => c !== currencyCode);
            }
            return [...prev, currencyCode];
        });
    };

    const handleConfigChange = (currency: string, field: keyof CurrencyConfig, value: string) => {
        setConfigurations((prev) => {
            const providerConfig = prev[activeProvider] || {};
            const existingConfig = providerConfig[currency] || {
                aggregator_config_id: '',
                currency,
                minBet: '',
                maxBet: '',
                maxBetPerMatch: '',
                parlayMinBet: '',
                parlayMaxBet: '',
                parlayMaxPerMatch: '',
            };

            return {
                ...prev,
                [activeProvider]: {
                    ...providerConfig,
                    [currency]: {
                        ...existingConfig,
                        [field]: value,
                    },
                },
            };
        });
    };

    const handleSaveChanges = async () => {
        if (!activeProvider) return;

        setSaving(true);
        try {
            const providerConfig = configurations[activeProvider];
            if (!providerConfig) {
                toast.error('No configuration to save');
                return;
            }

            // Save each currency config individually using PUT /aggregator/configs/{id}
            const savePromises: Promise<void>[] = [];

            for (const currency of selectedCurrencies) {
                const config = providerConfig[currency];
                if (config && config.aggregator_config_id) {
                    const updates: UpdateSportsConfigRequest = {
                        min_bet: parseInt(config.minBet) || 0,
                        max_bet: parseInt(config.maxBet) || 0,
                        max_match: parseInt(config.maxBetPerMatch) || 0,
                        max_parlay: parseInt(config.parlayMaxBet) || 0,
                        // TODO: Add these when backend supports them:
                        // min_parlay: parseInt(config.parlayMinBet) || 0,
                        // max_parlay_match: parseInt(config.parlayMaxPerMatch) || 0,
                    };

                    savePromises.push(updateAggregatorConfig(config.aggregator_config_id, updates));
                }
            }

            await Promise.all(savePromises);
            toast.success('Configuration saved successfully!');
        } catch (error) {
            console.error('Failed to save configuration:', error);
            toast.error(error instanceof Error ? error.message : 'Failed to save configuration');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="rounded-lg bg-white p-6 shadow-sm">
                <div className="animate-pulse space-y-4">
                    <div className="h-10 w-full rounded bg-gray-200"></div>
                    <div className="h-40 w-full rounded bg-gray-200"></div>
                </div>
            </div>
        );
    }

    if (providers.length === 0) {
        return (
            <div className="rounded-lg bg-white p-6 shadow-sm">
                <p className="text-center text-gray-500">No sports providers configured.</p>
            </div>
        );
    }

    return (
        <div className="rounded-lg bg-white p-6 shadow-sm">
            {/* Provider Sub-tabs */}
            <div className="mb-6 border-b border-gray-200">
                <div className="flex space-x-8 overflow-x-auto">
                    {providers.map((provider) => (
                        <button
                            key={provider.id}
                            onClick={() => setActiveProvider(provider.id)}
                            className={`border-b-2 px-1 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                                activeProvider === provider.id
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                            }`}
                        >
                            {provider.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Currency Selection */}
            <div className="mb-6">
                <div className="flex flex-wrap gap-2">
                    {availableCurrencies.map((currency) => (
                        <button
                            key={currency}
                            onClick={() => handleCurrencyToggle(currency)}
                            className={`flex items-center justify-center gap-2.5 rounded px-3 py-1 text-sm font-normal transition-all ${
                                selectedCurrencies.includes(currency)
                                    ? 'bg-[#2463EB] text-[#FAFAFA]'
                                    : 'bg-[#EEE] text-[#757575]'
                            }`}
                        >
                            {currency}
                        </button>
                    ))}
                </div>
            </div>

            {/* Configuration Fields - 6 fields (2 rows of 3) */}
            <div className="space-y-6">
                {selectedCurrencies.map((currency) => {
                    const config = getCurrencyConfig(currency);
                    return (
                        <div key={currency} className="rounded-lg border border-gray-200 p-4">
                            <h3 className="mb-4 text-sm font-semibold text-gray-700">{currency}</h3>

                            {/* Row 1: Min Bet, Max Bet, Max Bet Per Match */}
                            <div className="mb-4 grid grid-cols-3 gap-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-[#757575]">
                                        Min Bet <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={config.minBet}
                                        onChange={(e) =>
                                            handleConfigChange(currency, 'minBet', e.target.value)
                                        }
                                        placeholder="0"
                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-[#757575]">
                                        Max Bet <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={config.maxBet}
                                        onChange={(e) =>
                                            handleConfigChange(currency, 'maxBet', e.target.value)
                                        }
                                        placeholder="0"
                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-[#757575]">
                                        Max Bet Per Match <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={config.maxBetPerMatch}
                                        onChange={(e) =>
                                            handleConfigChange(
                                                currency,
                                                'maxBetPerMatch',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="0"
                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Row 2: Parlay Min Bet, Parlay Max Bet, Parlay Max Per Match */}
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-[#757575]">
                                        Parlay Min Bet
                                        {/* TODO: Backend support coming soon */}
                                    </label>
                                    <input
                                        type="number"
                                        value={config.parlayMinBet}
                                        onChange={(e) =>
                                            handleConfigChange(
                                                currency,
                                                'parlayMinBet',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="0"
                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-[#757575]">
                                        Parlay Max Bet <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={config.parlayMaxBet}
                                        onChange={(e) =>
                                            handleConfigChange(
                                                currency,
                                                'parlayMaxBet',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="0"
                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-[#757575]">
                                        Parlay Max Per Match
                                        {/* TODO: Backend support coming soon */}
                                    </label>
                                    <input
                                        type="number"
                                        value={config.parlayMaxPerMatch}
                                        onChange={(e) =>
                                            handleConfigChange(
                                                currency,
                                                'parlayMaxPerMatch',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="0"
                                        className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Save Button */}
            <div className="mt-6 flex justify-end">
                <button
                    onClick={handleSaveChanges}
                    disabled={saving}
                    className="rounded-md bg-[#2463EB] px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
        </div>
    );
};

export default SportsConfigurationTab;
