'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { Info } from 'lucide-react';
import { RootState } from '@/lib/store';
import {
    setLoading,
    setError,
    setUpdating,
} from '@/lib/store/slices/tableSlices/Payment/paymentConfigSlice';
import {
    openModal,
    closeModal,
} from '@/lib/store/slices/modalSlices/Payment/paymentConfigModalSlice';
import { fetchPaymentTypes, updatePaymentTypes } from '@/data/api/Payment/paymentConfigTable';
import PaymentConfigModal from '@/components/Modal/Payment/paymentConfigModal';

interface PaymentTypes {
    accepts_fiat: boolean;
    accepts_crypto: boolean;
    quick_deposit_enabled: boolean;
    last_updated: number;
    updated_by: string;
}

const AcceptPaymentTypeTab: React.FC = () => {
    const dispatch = useDispatch();
    const { loading, updating, error } = useSelector((state: RootState) => state.paymentConfig);
    const paymentConfigModalState = useSelector((state: RootState) => state.paymentConfigModal);

    const [paymentTypes, setPaymentTypes] = useState<PaymentTypes>({
        accepts_fiat: false,
        accepts_crypto: false,
        quick_deposit_enabled: false,
        last_updated: 0,
        updated_by: '',
    });

    const [localFiat, setLocalFiat] = useState(false);
    const [localCrypto, setLocalCrypto] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    const loadPaymentTypes = useCallback(async () => {
        try {
            dispatch(setLoading(true));
            dispatch(setError(null));

            const data = await fetchPaymentTypes();
            setPaymentTypes({
                accepts_fiat: data.accepts_fiat,
                accepts_crypto: data.accepts_crypto,
                quick_deposit_enabled: data.quick_deposit_enabled,
                last_updated: data.last_updated,
                updated_by: data.updated_by,
            });
            setLocalFiat(data.accepts_fiat);
            setLocalCrypto(data.accepts_crypto);
            setHasChanges(false);
        } catch (error) {
            const errorMessage =
                error instanceof Error ? error.message : 'Failed to load payment types';
            dispatch(setError(errorMessage));
            toast.error(errorMessage);
        } finally {
            dispatch(setLoading(false));
        }
    }, [dispatch]);

    useEffect(() => {
        loadPaymentTypes();
    }, [loadPaymentTypes]);

    useEffect(() => {
        const hasChangesNow =
            localFiat !== paymentTypes.accepts_fiat || localCrypto !== paymentTypes.accepts_crypto;
        setHasChanges(hasChangesNow);
    }, [localFiat, localCrypto, paymentTypes.accepts_fiat, paymentTypes.accepts_crypto]);

    const handleSave = useCallback(() => {
        if (!hasChanges) return;

        if (!localFiat && !localCrypto) {
            toast.error('At least one payment type must be enabled');
            return;
        }

        const fiatChanged = localFiat !== paymentTypes.accepts_fiat;
        const cryptoChanged = localCrypto !== paymentTypes.accepts_crypto;

        if (fiatChanged && cryptoChanged) {
            if (localFiat && !paymentTypes.accepts_fiat) {
                dispatch(
                    openModal({
                        type: 'enable',
                        paymentType: 'fiat',
                        finalPaymentTypes: { accepts_fiat: localFiat, accepts_crypto: localCrypto },
                    }),
                );
            } else if (localCrypto && !paymentTypes.accepts_crypto) {
                dispatch(
                    openModal({
                        type: 'enable',
                        paymentType: 'crypto',
                        finalPaymentTypes: { accepts_fiat: localFiat, accepts_crypto: localCrypto },
                    }),
                );
            } else if (!localFiat && paymentTypes.accepts_fiat) {
                dispatch(
                    openModal({
                        type: 'disable',
                        paymentType: 'fiat',
                        finalPaymentTypes: { accepts_fiat: localFiat, accepts_crypto: localCrypto },
                    }),
                );
            } else {
                dispatch(
                    openModal({
                        type: 'disable',
                        paymentType: 'crypto',
                        finalPaymentTypes: { accepts_fiat: localFiat, accepts_crypto: localCrypto },
                    }),
                );
            }
        } else if (fiatChanged) {
            const type = localFiat ? 'enable' : 'disable';
            dispatch(
                openModal({
                    type,
                    paymentType: 'fiat',
                    finalPaymentTypes: { accepts_fiat: localFiat, accepts_crypto: localCrypto },
                }),
            );
        } else if (cryptoChanged) {
            const type = localCrypto ? 'enable' : 'disable';
            dispatch(
                openModal({
                    type,
                    paymentType: 'crypto',
                    finalPaymentTypes: { accepts_fiat: localFiat, accepts_crypto: localCrypto },
                }),
            );
        }
    }, [
        dispatch,
        localFiat,
        localCrypto,
        paymentTypes.accepts_fiat,
        paymentTypes.accepts_crypto,
        hasChanges,
    ]);

    const handleConfirmSave = useCallback(async () => {
        try {
            dispatch(setUpdating(true));
            dispatch(setError(null));

            await updatePaymentTypes({
                accepts_fiat: localFiat,
                accepts_crypto: localCrypto,
            });

            setPaymentTypes((prev) => ({
                ...prev,
                accepts_fiat: localFiat,
                accepts_crypto: localCrypto,
                last_updated: Math.floor(Date.now() / 1000),
            }));

            setHasChanges(false);

            dispatch(
                openModal({
                    type: 'success',
                    paymentType: localFiat ? 'fiat' : 'crypto',
                    finalPaymentTypes: { accepts_fiat: localFiat, accepts_crypto: localCrypto },
                }),
            );
        } catch (error) {
            const errorMessage =
                error instanceof Error ? error.message : 'Failed to update payment types';
            dispatch(setError(errorMessage));
            toast.error(errorMessage);
        } finally {
            dispatch(setUpdating(false));
        }
    }, [dispatch, localFiat, localCrypto]);

    const handleCloseModal = useCallback(() => {
        dispatch(closeModal());
    }, [dispatch]);

    if (loading) {
        return (
            <div className="flex w-[693px] flex-col items-start justify-center gap-5 rounded bg-white p-8">
                <div className="animate-pulse">
                    <div className="mb-4 h-6 w-1/2 rounded bg-gray-200"></div>
                    <div className="mb-4 h-20 w-full rounded bg-gray-200"></div>
                    <div className="h-20 w-full rounded bg-gray-200"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex w-[693px] flex-col items-start justify-center gap-5 rounded bg-white p-8">
                <p className="text-red-500">{error}</p>
                <button
                    onClick={loadPaymentTypes}
                    className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="flex w-[693px] flex-col items-start justify-center gap-5 rounded bg-white p-8">
            <h2 className="text-lg font-semibold text-gray-600 capitalize">
                Payment Acceptance Settings
            </h2>

            <div className="flex items-center gap-4 self-stretch rounded border border-gray-200 p-4">
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id="fiat-checkbox"
                        checked={localFiat}
                        onChange={(e) => setLocalFiat(e.target.checked)}
                        disabled={updating}
                        className="h-4 w-4 rounded border-2 border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                    <label
                        htmlFor="fiat-checkbox"
                        className="cursor-pointer text-base font-medium text-gray-900 capitalize"
                    >
                        Fiat
                    </label>
                    <div className="flex items-center gap-2">
                        <Info size={12} className="text-gray-400" />
                        <span className="flex-1 text-xs font-normal text-gray-400">
                            Fiat includes MYR, USD, THB, etc.
                        </span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4 self-stretch rounded border border-gray-200 p-4">
                <div className="flex items-center">
                    <input
                        type="checkbox"
                        id="crypto-checkbox"
                        checked={localCrypto}
                        onChange={(e) => setLocalCrypto(e.target.checked)}
                        disabled={updating || !paymentTypes}
                        className="h-4 w-4 rounded border-2 border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                    <label
                        htmlFor="crypto-checkbox"
                        className="cursor-pointer text-base font-medium text-gray-900 capitalize"
                    >
                        Crypto
                    </label>
                    <div className="flex items-center gap-2">
                        <Info size={12} className="text-gray-400" />
                        <span className="flex-1 text-xs font-normal text-gray-400">
                            Crypto includes USDT, BTC, ETH, etc.
                        </span>
                    </div>
                </div>
            </div>

            <button
                onClick={handleSave}
                disabled={updating || !hasChanges}
                className="self-start rounded bg-blue-600 px-6 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
                {updating ? 'Saving...' : 'Save'}
            </button>

            {/* Payment Config Modal */}
            <PaymentConfigModal
                isOpen={paymentConfigModalState.isOpen}
                onClose={handleCloseModal}
                type={paymentConfigModalState.type}
                paymentType={paymentConfigModalState.paymentType}
                onConfirm={handleConfirmSave}
                finalPaymentTypes={paymentConfigModalState.finalPaymentTypes}
            />
        </div>
    );
};

export default AcceptPaymentTypeTab;
