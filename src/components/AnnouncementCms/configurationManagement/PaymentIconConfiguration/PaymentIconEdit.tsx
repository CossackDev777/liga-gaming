'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, CirclePlus } from 'lucide-react';
import Image from 'next/image';
import {
    getPaymentIcons,
    uploadPaymentIcon,
    deletePaymentIcon,
} from '@/services/paymentIconService/paymentIconService';
import PaymentModal from '@/components/Dialog/AnnouncementCmsDailog/PaymentDailog';
import ConfirmDeleteDialog from '@/components/Dialog/ConfirmDialog';

interface PaymentItem {
    id: string;
    label: string;
    url?: string;
    file?: File | null;
    modalMode?: 'add' | 'edit';
}

interface PaymentEditFormProps {
    onCancel: () => void;
    onSaveSuccess: () => void;
}

export default function PaymentEditForm({ onCancel, onSaveSuccess }: PaymentEditFormProps) {
    const [payments, setPayments] = useState<PaymentItem[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [modalLabel, setModalLabel] = useState('');
    const [modalIcon, setModalIcon] = useState<string | File | null>(null);
    const [modalId, setModalId] = useState<string | null>(null);

    const [isDirty, setIsDirty] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const tenantId = 'd1b9b3e0-8b6f-4a3c-8b8a-0b7b6a1e3b5e';

    useEffect(() => {
        async function loadData() {
            try {
                const data = await getPaymentIcons(tenantId);
                const mapped: PaymentItem[] = data.map((item) => ({
                    id: item.id,
                    label: item.label,
                    url: item.iconUrl,
                    file: null,
                    modalMode: 'edit',
                }));
                setPayments(mapped);
            } catch (err) {
                console.error('Fetch failed', err);
            }
        }
        loadData();
    }, []);

    const openModal = (mode: 'add' | 'edit', payment?: PaymentItem) => {
        setModalMode(mode);
        if (mode === 'edit' && payment) {
            setModalLabel(payment.label);
            setModalIcon(payment.url || null);
            setModalId(payment.id);
        } else {
            setModalLabel('');
            setModalIcon(null);
            setModalId(`temp-${Date.now()}`);
        }
        setModalOpen(true);
    };

    const handleModalSave = () => {
        const iconFile = modalIcon instanceof File ? modalIcon : null;
        const iconUrl =
            typeof modalIcon === 'string'
                ? modalIcon
                : iconFile
                  ? URL.createObjectURL(iconFile)
                  : undefined;

        setPayments((prev) => {
            const index = prev.findIndex((p) => p.id === modalId);
            if (index !== -1) {
                const updated = [...prev];
                updated[index] = {
                    ...updated[index],
                    label: modalLabel,
                    url: iconUrl,
                    file: iconFile,
                    modalMode: 'edit',
                };
                return updated;
            }
            return [
                ...prev,
                {
                    id: modalId!,
                    label: modalLabel,
                    url: iconUrl,
                    file: iconFile,
                    modalMode: 'add',
                },
            ];
        });

        setModalOpen(false);
        setIsDirty(true);
    };

    const handleDeletePayment = async (payment: PaymentItem) => {
        try {
            if (payment.modalMode === 'edit') await deletePaymentIcon(payment.id);
            setPayments((prev) => prev.filter((p) => p.id !== payment.id));
            setIsDirty(true);
        } catch (err) {
            console.error('Delete failed:', err);
        }
    };

    const handleSaveAll = async () => {
        try {
            setIsSubmitting(true);

            for (const p of payments) {
                if ((p.modalMode === 'edit' && p.file) || p.modalMode === 'add') {
                    await uploadPaymentIcon({
                        tenant_id: p.modalMode === 'add' ? tenantId : undefined,
                        label: p.label,
                        icon: p.file ?? undefined,
                        iconId: p.modalMode === 'edit' ? p.id : undefined,
                    });
                }
            }

            setIsDirty(false);
            onSaveSuccess();
        } catch (err) {
            console.error('Update failed:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDiscard = () => {
        if (isDirty) {
            setConfirmOpen(true);
        } else {
            onCancel();
        }
    };

    return (
        <section className="p-6">
            <div className="mb-6 flex justify-end">
                <Button
                    type="button"
                    onClick={() => openModal('add')}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                    <CirclePlus className="h-4 w-4 text-white" />
                    Add New Payment
                </Button>
            </div>

            <PaymentModal
                modalOpen={modalOpen}
                setModalOpen={setModalOpen}
                modalMode={modalMode}
                modalIcon={modalIcon}
                setModalIcon={setModalIcon}
                modalLabel={modalLabel}
                setModalLabel={setModalLabel}
                handleModalSave={handleModalSave}
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {payments.map((payment) => (
                    <div
                        key={payment.id}
                        className="flex justify-between gap-2 rounded-xl border border-gray-200 bg-white p-4 transition"
                    >
                        <div className="flex items-center gap-4">
                            <div className="relative h-12 w-12 flex-shrink-0 rounded-lg bg-gray-200">
                                {payment.url && (
                                    <Image
                                        src={payment.url}
                                        alt={payment.label}
                                        fill
                                        className="rounded-lg object-contain"
                                    />
                                )}
                            </div>
                            <div className="flex flex-col">
                                <span className="font-semibold text-gray-900">{payment.label}</span>
                            </div>
                        </div>
                        <div className="mt-2 flex justify-end gap-2">
                            <Button
                                type="button"
                                onClick={() => openModal('edit', payment)}
                                variant="default"
                                size="icon"
                            >
                                <Edit size={16} className="text-white" />
                            </Button>
                            <Button
                                type="button"
                                onClick={() => handleDeletePayment(payment)}
                                variant="ghost"
                                size="icon"
                                className="bg-red-500 hover:bg-red-600"
                            >
                                <Trash2 size={16} className="text-white" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-10 mb-5 flex items-end justify-end gap-3">
                <Button
                    type="button"
                    onClick={handleDiscard}
                    variant="outline"
                    className="rounded-lg border border-gray-300 bg-gray-100 px-5 py-2 text-gray-500 hover:bg-gray-200"
                >
                    Discard
                </Button>
                <Button
                    type="button"
                    onClick={handleSaveAll}
                    className="rounded-md bg-blue-500 px-5 py-2 text-white hover:bg-blue-600 disabled:bg-gray-400"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
            </div>

            <ConfirmDeleteDialog
                open={confirmOpen}
                onConfirm={() => {
                    setConfirmOpen(false);
                    onCancel();
                    setIsDirty(false);
                }}
                onCancel={() => setConfirmOpen(false)}
                message="You have unsaved changes. Are you sure you want to discard?"
            />
        </section>
    );
}
