'use client';

import * as Tabs from '@radix-ui/react-tabs';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { User } from '@/data/mock/User/userTableData';
import ModalWrapper from '@/components/Modal/ModalWrapper';
import {
    getUserMockDeposits,
    DepositTransaction,
    addMockDeposit,
} from '@/data/mock/User/depositData';
import {
    getUserMockWithdrawals,
    WithdrawalTransaction,
    addMockWithdrawal,
} from '@/data/mock/User/withdrawData';
import { ScrollPanel } from 'primereact/scrollpanel';

interface UserWalletDialogProps {
    open: boolean;
    onClose: () => void;
    user: User;
}

interface WalletTransaction {
    id: string;
    type: 'deposit' | 'withdraw' | 'bonus';
    amount: number;
    currency: string;
    status: string;
    created_at: number;
    reference: string;
    remark?: string;
}

interface WalletData {
    deposits: WalletTransaction[];
    withdrawals: WalletTransaction[];
    bonuses: WalletTransaction[];
    summary: {
        total_amount: number;
        completed_count: number;
        completed_amount: number;
    };
}

type TabType = 'deposit' | 'withdraw' | 'bonus';

export default function UserWalletDialog({ open, onClose, user }: UserWalletDialogProps) {
    const [tab, setTab] = useState<TabType>('deposit');
    const [amount, setAmount] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const [walletData, setWalletData] = useState<WalletData | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [showAllTransactions, setShowAllTransactions] = useState(false);
    const currency = user.currency || 'USD';

    const formatCurrency = (val: number) => `${currency} ${val.toFixed(2)}`;

    const loadWalletData = useCallback(async () => {
        try {
            setLoading(true);

            const userDeposits = getUserMockDeposits(user.user_id);
            const userWithdrawals = getUserMockWithdrawals(user.user_id);

            const depositTransactions: WalletTransaction[] = userDeposits
                .filter((d) => d.deposit_type !== 'manual_admin')
                .map((d) => ({
                    id: d.deposit_id,
                    type: 'deposit' as const,
                    amount: d.amount,
                    currency: d.currency,
                    status: d.status,
                    created_at: d.created_at,
                    reference: d.reference_number,
                    remark: d.remark,
                }));

            const withdrawalTransactions: WalletTransaction[] = userWithdrawals.map((w) => ({
                id: w.withdrawal_id,
                type: 'withdraw' as const,
                amount: w.amount,
                currency: w.currency,
                status: w.status,
                created_at: w.created_at,
                reference: w.reference_number,
                remark: w.remark,
            }));

            const bonusTransactions: WalletTransaction[] = userDeposits
                .filter((d) => d.deposit_type === 'manual_admin')
                .map((d) => ({
                    id: d.deposit_id,
                    type: 'bonus' as const,
                    amount: d.amount,
                    currency: d.currency,
                    status: d.status,
                    created_at: d.created_at,
                    reference: d.reference_number,
                    remark: d.remark || 'Admin bonus',
                }));

            setWalletData({
                deposits: depositTransactions,
                withdrawals: withdrawalTransactions,
                bonuses: bonusTransactions,
                summary: {
                    total_amount: depositTransactions.reduce((sum, t) => sum + t.amount, 0),
                    completed_count: depositTransactions.filter((t) => t.status === 'completed')
                        .length,
                    completed_amount: depositTransactions
                        .filter((t) => t.status === 'completed')
                        .reduce((sum, t) => sum + t.amount, 0),
                },
            });
        } catch (error) {
            console.error('Failed to load wallet data:', error);
            setWalletData({
                deposits: [],
                withdrawals: [],
                bonuses: [],
                summary: {
                    total_amount: 0,
                    completed_count: 0,
                    completed_amount: 0,
                },
            });
        } finally {
            setLoading(false);
        }
    }, [user.user_id]);

    useEffect(() => {
        if (open && user.user_id) {
            loadWalletData();
        }
    }, [open, user.user_id, loadWalletData]);

    const handleSubmit = async () => {
        if (amount <= 0) return;

        try {
            setSubmitting(true);

            if (tab === 'deposit' || tab === 'bonus') {
                const newTransaction: DepositTransaction = {
                    deposit_id: `${tab}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    user_id: user.user_id,
                    username: user.username,
                    user_tags: user.tags?.map((tag) => tag.tag_name) || [],
                    amount,
                    currency,
                    status: 'completed',
                    checking: false,
                    deposit_type: tab === 'bonus' ? 'manual_admin' : 'manual',
                    reference_number: `${tab.toUpperCase()}${new Date().getFullYear()}${String(
                        new Date().getMonth() + 1,
                    ).padStart(2, '0')}${String(new Date().getDate()).padStart(
                        2,
                        '0',
                    )}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
                    remark:
                        tab === 'bonus'
                            ? `Admin bonus: ${amount} ${currency}`
                            : `Manual ${tab} via admin panel`,
                    ip_address: '192.168.1.100',
                    device_info: {
                        device_id: 'admin-panel',
                        device_name: 'Admin Panel',
                        browser_fingerprint: 'admin-fp',
                    },
                    created_at: Date.now(),
                    updated_at: Date.now(),
                    approved_by: 'admin',
                    approved_at: Date.now(),
                };

                addMockDeposit(newTransaction);

                toast.success(
                    `${tab === 'bonus' ? 'Bonus' : 'Deposit'} of ${formatCurrency(
                        amount,
                    )} has been successfully added to ${user.username}'s wallet!`,
                    {
                        position: 'top-right',
                        autoClose: 3000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: true,
                    },
                );
            } else if (tab === 'withdraw') {
                const newWithdrawal: WithdrawalTransaction = {
                    withdrawal_id: `wd-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    user_id: user.user_id,
                    username: user.username,
                    user_tags: user.tags?.map((tag) => tag.tag_name) || [],
                    amount,
                    currency,
                    status: 'completed',
                    checking: false,
                    user_bank_account: {
                        bank_name: user.bank_info.bank_name,
                        account_number: user.bank_info.bank_account_number,
                        account_name: user.bank_info.bank_account_name,
                    },
                    reference_number: `WD${new Date().getFullYear()}${String(
                        new Date().getMonth() + 1,
                    ).padStart(2, '0')}${String(new Date().getDate()).padStart(
                        2,
                        '0',
                    )}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
                    remark: `Manual withdrawal via admin panel`,
                    risk_score: 10,
                    risk_flags: [],
                    verification_required: false,
                    ip_address: '192.168.1.100',
                    device_info: {
                        device_id: 'admin-panel',
                        device_name: 'Admin Panel',
                        browser_fingerprint: 'admin-fp',
                    },
                    created_at: Date.now(),
                    updated_at: Date.now(),
                    approved_by: 'admin',
                    approved_at: Date.now(),
                    completed_at: Date.now(),
                };

                addMockWithdrawal(newWithdrawal);

                toast.success(
                    `Withdrawal of ${formatCurrency(
                        amount,
                    )} has been successfully processed for ${user.username}!`,
                    {
                        position: 'top-right',
                        autoClose: 3000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: true,
                    },
                );
            }

            await loadWalletData();
            setAmount(0);
        } catch (error) {
            console.error(`Failed to create ${tab}:`, error);

            toast.error(`Failed to process ${tab}. Please try again.`, {
                position: 'top-right',
                autoClose: 5000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
            });
        } finally {
            setSubmitting(false);
        }
    };

    const getCurrentTransactions = (): WalletTransaction[] => {
        if (!walletData) return [];

        let allTransactions: WalletTransaction[] = [];
        switch (tab) {
            case 'deposit':
                allTransactions = walletData.deposits;
                break;
            case 'withdraw':
                allTransactions = walletData.withdrawals;
                break;
            case 'bonus':
                allTransactions = walletData.bonuses;
                break;
            default:
                allTransactions = [];
        }

        allTransactions.sort((a, b) => b.created_at - a.created_at);

        return showAllTransactions ? allTransactions : allTransactions.slice(0, 5);
    };

    const getTotalTransactionCount = (): number => {
        if (!walletData) return 0;
        switch (tab) {
            case 'deposit':
                return walletData.deposits.length;
            case 'withdraw':
                return walletData.withdrawals.length;
            case 'bonus':
                return walletData.bonuses.length;
            default:
                return 0;
        }
    };

    const colorByType = {
        deposit: 'text-green-600',
        withdraw: 'text-red-600',
        bonus: 'text-orange-500',
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        }).format(date);
    };

    const handleTabChange = (value: string) => {
        setTab(value as TabType);
        setShowAllTransactions(false);
    };

    const transactions = getCurrentTransactions();

    return (
        <ModalWrapper isOpen={open} onClose={onClose} closeButton>
            <div className="w-full" style={{ minWidth: '480px' }}>
                <h2 className="mb-4 text-lg font-semibold">Wallet for {user.username}</h2>

                {loading ? (
                    <div className="flex items-center justify-center py-8">
                        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                        <span className="ml-2">Loading wallet data...</span>
                    </div>
                ) : (
                    <Tabs.Root value={tab} onValueChange={handleTabChange}>
                        <Tabs.List className="mb-4 flex overflow-hidden rounded-md bg-gray-100">
                            {(['deposit', 'withdraw', 'bonus'] as const).map((key) => (
                                <Tabs.Trigger
                                    key={key}
                                    value={key}
                                    className={`flex-1 py-2 text-center text-sm font-medium transition-all ${
                                        tab === key
                                            ? 'bg-[#2463EB] text-white'
                                            : 'text-black hover:bg-gray-200'
                                    }`}
                                    onClick={() => handleTabChange(key)}
                                >
                                    {key.charAt(0).toUpperCase() + key.slice(1)}
                                </Tabs.Trigger>
                            ))}
                        </Tabs.List>

                        <Tabs.Content value={tab}>
                            <div>
                                <p className="mb-1 text-center text-gray-600">Enter {tab} amount</p>

                                <div className="mb-4">
                                    <InputText
                                        className="w-full px-4 py-3 text-center text-sm"
                                        style={{
                                            borderRadius: '15px',
                                            background: '#EEE',
                                            padding: '20px',
                                        }}
                                        value={amount === 0 ? '' : amount.toString()}
                                        onChange={(e) => {
                                            const val = parseFloat(e.target.value);
                                            setAmount(isNaN(val) ? 0 : val);
                                        }}
                                        placeholder={`${currency} 0.00`}
                                        disabled={submitting}
                                    />
                                </div>

                                <Button
                                    label={
                                        submitting
                                            ? 'Processing...'
                                            : `${tab.charAt(0).toUpperCase() + tab.slice(1)} Now`
                                    }
                                    className="flex w-full items-center justify-center border border-[#2463EB] bg-white text-[#2463EB]"
                                    style={{
                                        marginTop: '15px',
                                        height: '45px',
                                        padding: '10px 22px',
                                        borderRadius: '10px',
                                    }}
                                    onClick={handleSubmit}
                                    disabled={submitting || amount <= 0}
                                />

                                {submitting && (
                                    <p className="mt-2 text-center text-xs text-gray-500">
                                        Creating {tab} transaction...
                                    </p>
                                )}

                                <p
                                    style={{
                                        color: '#000',
                                        textAlign: 'left',
                                        fontSize: '16px',
                                        fontStyle: 'normal',
                                        fontWeight: 500,
                                        lineHeight: 'normal',
                                        marginTop: '20px',
                                        marginBottom: '12px',
                                    }}
                                >
                                    Transaction History
                                </p>

                                {showAllTransactions ? (
                                    <ScrollPanel style={{ height: '280px' }}>
                                        <div className="space-y-4 pr-2">
                                            {transactions.length === 0 ? (
                                                <div className="py-4 text-center text-gray-500">
                                                    No {tab} transactions found
                                                </div>
                                            ) : (
                                                <>
                                                    {transactions.map((t, i) => (
                                                        <div
                                                            key={`${t.id}-${i}`}
                                                            className="mb-2 flex items-start justify-between border-b border-gray-200 pb-2 last:border-none"
                                                        >
                                                            <div className="text-left">
                                                                <div
                                                                    style={{
                                                                        color: '#000',
                                                                        fontSize: '16px',
                                                                        fontStyle: 'normal',
                                                                        fontWeight: 500,
                                                                        lineHeight: 'normal',
                                                                    }}
                                                                >
                                                                    {t.reference ||
                                                                        `${t.type.charAt(0).toUpperCase() + t.type.slice(1)}`}
                                                                </div>
                                                                <div
                                                                    style={{
                                                                        color: '#757575',
                                                                        fontSize: '14px',
                                                                        fontStyle: 'normal',
                                                                        fontWeight: 400,
                                                                        lineHeight: 'normal',
                                                                    }}
                                                                >
                                                                    {formatDate(t.created_at)}
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <div
                                                                    className={`font-semibold ${colorByType[t.type]}`}
                                                                >
                                                                    {t.type === 'withdraw'
                                                                        ? '-'
                                                                        : '+'}
                                                                    {t.amount.toFixed(2)}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </>
                                            )}
                                        </div>
                                    </ScrollPanel>
                                ) : (
                                    <div className="space-y-4">
                                        {transactions.length === 0 ? (
                                            <div className="py-4 text-center text-gray-500">
                                                No {tab} transactions found
                                            </div>
                                        ) : (
                                            <>
                                                {transactions.map((t, i) => (
                                                    <div
                                                        key={`${t.id}-${i}`}
                                                        className="mb-2 flex items-start justify-between border-b border-gray-200 pb-2 last:border-none"
                                                    >
                                                        <div className="text-left">
                                                            <div
                                                                style={{
                                                                    color: '#000',
                                                                    fontSize: '16px',
                                                                    fontStyle: 'normal',
                                                                    fontWeight: 500,
                                                                    lineHeight: 'normal',
                                                                }}
                                                            >
                                                                {t.reference ||
                                                                    `${t.type.charAt(0).toUpperCase() + t.type.slice(1)}`}
                                                            </div>
                                                            <div
                                                                style={{
                                                                    color: '#757575',
                                                                    fontSize: '14px',
                                                                    fontStyle: 'normal',
                                                                    fontWeight: 400,
                                                                    lineHeight: 'normal',
                                                                }}
                                                            >
                                                                {formatDate(t.created_at)}
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div
                                                                className={`font-semibold ${colorByType[t.type]}`}
                                                            >
                                                                {t.type === 'withdraw' ? '-' : '+'}
                                                                {t.amount.toFixed(2)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </>
                                        )}
                                    </div>
                                )}

                                {getTotalTransactionCount() > 5 && (
                                    <div className="mt-2 border-t border-gray-100 pt-3 text-center">
                                        <button
                                            onClick={() =>
                                                setShowAllTransactions(!showAllTransactions)
                                            }
                                            className="text-sm font-medium text-[#2463EB] transition-colors duration-200 hover:underline focus:outline-none"
                                        >
                                            {showAllTransactions ? 'Show less' : 'See all'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </Tabs.Content>
                    </Tabs.Root>
                )}
            </div>
        </ModalWrapper>
    );
}
