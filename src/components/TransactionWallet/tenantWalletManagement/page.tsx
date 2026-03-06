'use client';

import { useEffect, useState, useCallback } from 'react';
import { TotalBalanceCard } from '@/components/Cards/TotalBalanceCard';
import { TotalCurrencyBalanceCard } from '@/components/Cards/TotalCurrencyBalanceCard';
import {
    fetchTenantWalletData,
    getWalletBalance,
} from '@/data/api/TransactionWallet/tenantWalletManagement';
import { WalletTenantBalanceRecord } from '@/types/tenantWalletTypes';
import { toast } from 'react-toastify';
import { useTranslations } from 'next-intl';

const TenantWalletManagementPage = () => {
    const t = useTranslations('TenantWalletManagement');

    const [wallets, setWallets] = useState<WalletTenantBalanceRecord[] | null>(null);
    const [currencyBalances, setCurrencyBalances] = useState<WalletTenantBalanceRecord[] | null>(
        null,
    );
    const [loading, setLoading] = useState(true);

    const handleFetchTenantBalances = useCallback(async () => {
        setLoading(true);
        try {
            const tenantWalletResponse = await fetchTenantWalletData();
            const walletBalanceResponse = await getWalletBalance();
            setWallets(tenantWalletResponse.data);
            setCurrencyBalances(walletBalanceResponse.balances);
        } catch (err) {
            const error = err instanceof Error ? err.message : 'Failed to fetch tenant balances';
            toast.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        handleFetchTenantBalances();
    }, [handleFetchTenantBalances]);

    return (
        <div className="flex flex-col gap-5 px-8 py-7">
            <h1 className="text-xl font-semibold">{t('title')}</h1>

            {loading && (
                <div className="p-8 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600" />
                    <p className="mt-2 text-gray-600">{t('loading')}</p>
                </div>
            )}

            {currencyBalances && !loading && (
                <div className="flex flex-wrap gap-5">
                    {currencyBalances.map((b) => (
                        <TotalCurrencyBalanceCard key={b.currency} data={b} />
                    ))}
                </div>
            )}

            {wallets && !loading && (
                <div className="grid items-stretch gap-5 md:grid-cols-3">
                    {wallets.map((b) => (
                        <TotalBalanceCard key={b.currency} data={b} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default TenantWalletManagementPage;
