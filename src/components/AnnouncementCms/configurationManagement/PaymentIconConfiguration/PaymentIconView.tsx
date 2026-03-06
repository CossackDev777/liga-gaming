'use client';

import { Button } from '@/components/ui/button';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import { getPaymentIcons } from '@/services/paymentIconService/paymentIconService';

interface PaymentItem {
    id: string;
    label: string;
    account?: string;
    url?: string;
}

interface PaymentUIProps {
    onEdit?: () => void;
}

const tenantId = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';
export default function PaymentUI({ onEdit }: PaymentUIProps) {
    const [payments, setPayments] = useState<PaymentItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPayments = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await getPaymentIcons(tenantId);

                const mapped = data.map((item) => ({
                    id: item.id,
                    label: item.label,
                    url: item.iconUrl,
                }));
                setPayments(mapped);
            } catch (err: unknown) {
                if (err instanceof Error) {
                    setError(err.message);
                } else {
                    setError('Failed to load payment methods');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchPayments();
    }, []);

    if (loading) return <div>Loading payment methods...</div>;
    if (error) return <div className="text-red-500">{error}</div>;

    return (
        <div className="p-6">
            <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Payment Methods</h2>
                <div className="flex gap-2">
                    {onEdit && (
                        <Button type="button" onClick={onEdit} variant="default" size="icon">
                            <Image src="/editBtn.png" alt="Edit" width={32} height={32} />
                        </Button>
                    )}
                </div>
            </div>

            {/* Payment Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {payments.map((item) => (
                    <div
                        key={item.id}
                        className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 p-4 transition"
                    >
                        <div className="relative h-12 w-12 flex-shrink-0 rounded-lg bg-gray-200">
                            {item.url ? (
                                <Image
                                    src={item.url}
                                    alt={item.label}
                                    fill
                                    className="rounded-lg object-contain"
                                />
                            ) : (
                                <div className="h-12 w-12 rounded-lg bg-gray-200" />
                            )}
                        </div>
                        <span className="font-semibold text-gray-900">{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
