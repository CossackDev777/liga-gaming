'use client';

import React from 'react';
import { Checkbox } from 'primereact/checkbox';
import { GameProvider } from '@/data/api/Aggregator/gameConfigurationApi';

interface GameProvidersTabProps {
    providers: GameProvider[];
    onProviderChange: (providerId: string, isActive: boolean) => void;
    onSetupCredential: (provider: GameProvider) => void;
}

export const GameProvidersTab: React.FC<GameProvidersTabProps> = ({
    providers,
    onProviderChange,
    onSetupCredential,
}) => {
    if (providers.length === 0) {
        return (
            <div className="flex h-40 items-center justify-center">
                <span className="text-[#757575]">No game providers found.</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col">
            {providers.map((provider, index) => (
                <div
                    key={provider.tenant_game_provider_config_id}
                    className={`flex items-center justify-between self-stretch bg-white p-5 ${
                        index === 0 ? 'rounded-t-[10px]' : ''
                    } ${index !== providers.length - 1 ? 'border-b border-[#E0E0E0]' : ''}`}
                >
                    <div className="flex items-center gap-3">
                        <Checkbox
                            inputId={`provider-${provider.tenant_game_provider_config_id}`}
                            checked={provider.is_active}
                            onChange={(e) =>
                                onProviderChange(
                                    provider.tenant_game_provider_config_id,
                                    e.checked ?? false,
                                )
                            }
                            disabled={provider.disabled}
                        />
                        <div className="flex flex-col">
                            <label
                                htmlFor={`provider-${provider.tenant_game_provider_config_id}`}
                                className={`cursor-pointer text-base font-semibold text-black ${
                                    provider.disabled ? 'opacity-50' : ''
                                }`}
                            >
                                {provider.provider_name}
                            </label>
                            <span className="text-xs font-normal text-[#757575]">
                                {provider.total_game} games available
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => onSetupCredential(provider)}
                            className="rounded-md bg-[#2463EB] px-4 py-1.5 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-[#1d4fc7]"
                        >
                            Setup Credential
                        </button>
                        <span
                            className={`w-[70px] rounded-full px-3 py-1 text-center text-xs font-medium ${
                                provider.is_active
                                    ? 'bg-[#E8F5E9] text-[#2E7D32]'
                                    : 'bg-[#FFEBEE] text-[#C62828]'
                            }`}
                        >
                            {provider.is_active ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default GameProvidersTab;
