'use client';

import React, { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { supportedCurrencies } from '@/data/mock/Payment/paymentConfigData';
import { fetchQuickDeposits, updateQuickDeposit } from '@/data/api/Payment/paymentConfigTable';
import { RootState } from '@/lib/store';
import {
    setLoading,
    setError,
    setUpdating,
    setQuickDeposits,
    updateQuickDepositAmounts,
} from '@/lib/store/slices/tableSlices/Payment/paymentConfigSlice';
import QuickDepositTable from '@/components/Tables/Payment/QuickDepositTable';

interface QuickDepositData {
    currency: string;
    amounts: number[];
}

const QuickDepositTab: React.FC = () => {
    const dispatch = useDispatch();
    const { quickDeposits, loading, updating, error } = useSelector(
        (state: RootState) => state.paymentConfig,
    );

    const loadQuickDeposits = useCallback(async () => {
        try {
            dispatch(setLoading(true));
            dispatch(setError(null));

            const data = await fetchQuickDeposits();
            dispatch(setQuickDeposits(data.configurations));
        } catch (error) {
            const errorMessage =
                error instanceof Error
                    ? error.message
                    : 'Failed to load quick deposit configuration';
            dispatch(setError(errorMessage));
            toast.error(errorMessage);
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch]);

    useEffect(() => {
        loadQuickDeposits();
    }, [loadQuickDeposits]);

    const handleUpdateAmounts = useCallback(
        async (changes: Array<{ currency: string; amounts: number[] }>) => {
            try {
                dispatch(setUpdating(true));
                dispatch(setError(null));

                await Promise.all(
                    changes.map((change) => updateQuickDeposit(change.currency, change.amounts)),
                );

                changes.forEach((change) => {
                    dispatch(
                        updateQuickDepositAmounts({
                            currency: change.currency,
                            amounts: change.amounts,
                        }),
                    );
                });

                toast.success('Quick deposit amounts updated successfully');
            } catch (error) {
                const errorMessage =
                    error instanceof Error ? error.message : 'Failed to update configuration';
                dispatch(setError(errorMessage));
                toast.error(errorMessage);
                throw error;
            } finally {
                dispatch(setUpdating(false));
            }
        },
        [dispatch],
    );

    const getQuickDepositData = useCallback((): QuickDepositData[] => {
        return supportedCurrencies.map((currency) => {
            const config = quickDeposits.find((c) => c.currency_id === currency);
            return {
                currency,
                amounts: config?.amounts || [],
            };
        });
    }, [quickDeposits]);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="animate-pulse">
                    <div className="mb-4 h-6 w-1/3 rounded bg-gray-200"></div>
                    <div className="h-96 rounded bg-gray-200"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="py-8 text-center">
                <p className="mb-2 text-red-500">{error}</p>
                <Button onClick={loadQuickDeposits} className="mt-2">
                    Retry
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-[20px]">
            <div className="text-[14px] leading-normal font-normal text-[#616161]">
                Quick Deposit Amount Configuration
            </div>
            <QuickDepositTable
                data={getQuickDepositData()}
                updating={updating}
                onUpdate={handleUpdateAmounts}
            />
        </div>
    );
};

export default QuickDepositTab;
