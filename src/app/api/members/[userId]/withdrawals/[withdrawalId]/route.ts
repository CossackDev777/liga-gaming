import { getMockUsers } from '@/data/mock/User/userTableData';
import {
    getMockWithdrawals,
    updateMockWithdrawal,
    WithdrawalTransaction,
} from '@/data/mock/User/withdrawData';
import { NextRequest, NextResponse } from 'next/server';

interface WithdrawalUpdateData extends Partial<WithdrawalTransaction> {
    updated_at: number;
    approved_by?: string;
    approved_at?: number;
    completed_at?: number;
    checking?: boolean;
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ userId: string; withdrawalId: string }> },
) {
    try {
        const { userId, withdrawalId } = await params;
        const payload = await req.json();

        // Verify user exists
        const users = getMockUsers();
        const user = users.find((u) => u.user_id === userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Find existing withdrawal
        const withdrawals = getMockWithdrawals();
        const existingWithdrawal = withdrawals.find(
            (w) => w.withdrawal_id === withdrawalId && w.user_id === userId,
        );

        if (!existingWithdrawal) {
            return NextResponse.json({ error: 'Withdrawal not found' }, { status: 404 });
        }

        // Validate status transitions
        if (payload.status) {
            if (
                existingWithdrawal.status === 'completed' ||
                existingWithdrawal.status === 'rejected'
            ) {
                return NextResponse.json(
                    { error: 'Cannot change status of already processed withdrawal' },
                    { status: 409 },
                );
            }

            if (payload.status === 'rejected' && !payload.rejection_reason) {
                return NextResponse.json(
                    { error: 'Rejection reason is required when rejecting withdrawal' },
                    { status: 400 },
                );
            }

            if (payload.status === 'completed' && !payload.transaction_reference) {
                return NextResponse.json(
                    { error: 'Transaction reference is required when completing withdrawal' },
                    { status: 400 },
                );
            }

            if (payload.status === 'approved' && !payload.merchant_account_id) {
                return NextResponse.json(
                    { error: 'Merchant account ID is required when approving withdrawal' },
                    { status: 400 },
                );
            }
        }

        // Prepare update data
        const updateData: WithdrawalUpdateData = {
            ...payload,
            updated_at: Date.now(),
        };

        if (payload.status === 'approved') {
            updateData.approved_by = 'admin';
            updateData.approved_at = Date.now();
            updateData.checking = false;
        } else if (payload.status === 'completed') {
            updateData.completed_at = Date.now();
            updateData.checking = false;
        } else if (payload.status === 'rejected') {
            updateData.checking = false;
        }

        // Update withdrawal
        const updatedWithdrawal = updateMockWithdrawal(withdrawalId, updateData);

        if (!updatedWithdrawal) {
            return NextResponse.json({ error: 'Failed to update withdrawal' }, { status: 500 });
        }

        let message = 'Withdrawal updated successfully';
        if (payload.status === 'approved') {
            message = 'Withdrawal approved successfully';
        } else if (payload.status === 'completed') {
            message = 'Withdrawal completed successfully';
        } else if (payload.status === 'rejected') {
            message = 'Withdrawal rejected successfully';
        } else if (payload.checking !== undefined) {
            message = payload.checking
                ? 'Withdrawal marked as checking'
                : 'Withdrawal unmarked from checking';
        }

        return NextResponse.json({
            success: true,
            message,
            timestamp: Date.now(),
            request_id: `req-${Math.random().toString(36).substr(2, 9)}`,
        });
    } catch (error) {
        console.error('Error updating user withdrawal:', error);
        return NextResponse.json({ error: 'Failed to update user withdrawal' }, { status: 500 });
    }
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ userId: string; withdrawalId: string }> },
) {
    const { userId, withdrawalId } = await params;

    // Verify user exists
    const users = getMockUsers();
    const user = users.find((u) => u.user_id === userId);
    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const withdrawals = getMockWithdrawals();
    const withdrawal = withdrawals.find(
        (w) => w.withdrawal_id === withdrawalId && w.user_id === userId,
    );

    if (!withdrawal) {
        return NextResponse.json({ error: 'Withdrawal not found' }, { status: 404 });
    }

    return NextResponse.json(withdrawal);
}
