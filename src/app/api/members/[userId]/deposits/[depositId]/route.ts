import {
    updateMockDeposit,
    getMockDeposits,
    DepositTransaction,
} from '@/data/mock/User/depositData';
import { getMockUsers } from '@/data/mock/User/userTableData';
import { NextRequest, NextResponse } from 'next/server';

interface DepositUpdateData extends Partial<DepositTransaction> {
    updated_at: number;
    approved_by?: string;
    approved_at?: number;
    checking?: boolean;
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ userId: string; depositId: string }> },
) {
    try {
        const { userId, depositId } = await params;
        const payload = await req.json();

        // Verify user exists
        const users = getMockUsers();
        const user = users.find((u) => u.user_id === userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Find existing deposit
        const deposits = getMockDeposits();
        const existingDeposit = deposits.find(
            (d) => d.deposit_id === depositId && d.user_id === userId,
        );

        if (!existingDeposit) {
            return NextResponse.json({ error: 'Deposit not found' }, { status: 404 });
        }

        // Validate status transitions
        if (payload.status) {
            if (existingDeposit.status === 'approved' || existingDeposit.status === 'rejected') {
                return NextResponse.json(
                    { error: 'Cannot change status of already processed deposit' },
                    { status: 409 },
                );
            }

            if (payload.status === 'rejected' && !payload.rejection_reason) {
                return NextResponse.json(
                    { error: 'Rejection reason is required when rejecting deposit' },
                    { status: 400 },
                );
            }
        }

        // Prepare update data
        const updateData: DepositUpdateData = {
            ...payload,
            updated_at: Date.now(),
        };

        if (payload.status === 'approved') {
            updateData.approved_by = 'admin';
            updateData.approved_at = Date.now();
            updateData.checking = false;
        } else if (payload.status === 'rejected') {
            updateData.checking = false;
        }

        // Update deposit
        const updatedDeposit = updateMockDeposit(depositId, updateData);

        if (!updatedDeposit) {
            return NextResponse.json({ error: 'Failed to update deposit' }, { status: 500 });
        }

        let message = 'Deposit updated successfully';
        if (payload.status === 'approved') {
            message = 'Deposit approved successfully';
        } else if (payload.status === 'rejected') {
            message = 'Deposit rejected successfully';
        } else if (payload.checking !== undefined) {
            message = payload.checking
                ? 'Deposit marked as checking'
                : 'Deposit unmarked from checking';
        }

        return NextResponse.json({
            success: true,
            message,
            timestamp: Date.now(),
            request_id: `req-${Math.random().toString(36).substr(2, 9)}`,
        });
    } catch (error) {
        console.error('Error updating user deposit:', error);
        return NextResponse.json({ error: 'Failed to update user deposit' }, { status: 500 });
    }
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ userId: string; depositId: string }> },
) {
    const { userId, depositId } = await params;

    // Verify user exists
    const users = getMockUsers();
    const user = users.find((u) => u.user_id === userId);
    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const deposits = getMockDeposits();
    const deposit = deposits.find((d) => d.deposit_id === depositId && d.user_id === userId);

    if (!deposit) {
        return NextResponse.json({ error: 'Deposit not found' }, { status: 404 });
    }

    return NextResponse.json(deposit);
}
