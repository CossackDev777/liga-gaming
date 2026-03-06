import {
    getMockWithdrawalById,
    updateMockWithdrawal,
} from '@/data/mock/Payment/withdrawalMockData';
import { NextRequest, NextResponse } from 'next/server';

interface UpdateWithdrawalRequest {
    status?: 'approved' | 'rejected' | 'processing' | 'completed';
    checking?: boolean;
    remark?: string;
    rejection_reason?: string;
    transaction_reference?: string;
    merchant_account_id?: string;
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; withdrawalId: string }> },
) {
    const { tenantId, withdrawalId } = await params;

    try {
        const withdrawal = getMockWithdrawalById(tenantId, withdrawalId);

        if (!withdrawal) {
            return NextResponse.json(
                { error: 'Withdrawal not found', error_code: 'WITHDRAWAL_NOT_FOUND' },
                { status: 404 },
            );
        }

        return NextResponse.json(withdrawal);
    } catch (error) {
        console.error('Error fetching withdrawal:', error);
        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; withdrawalId: string }> },
) {
    const { tenantId, withdrawalId } = await params;

    try {
        const body: UpdateWithdrawalRequest = await req.json();

        const withdrawal = getMockWithdrawalById(tenantId, withdrawalId);

        if (!withdrawal) {
            return NextResponse.json(
                { error: 'Withdrawal not found', error_code: 'WITHDRAWAL_NOT_FOUND' },
                { status: 404 },
            );
        }

        // Allow checking flag and other field updates
        if (body.status && ['completed', 'rejected'].includes(withdrawal.status)) {
            return NextResponse.json(
                {
                    error: 'Cannot change status of completed or rejected withdrawal',
                    error_code: 'INVALID_STATUS_TRANSITION',
                },
                { status: 409 },
            );
        }

        // Validate status transitions
        if (body.status) {
            const validTransitions: Record<string, string[]> = {
                pending: ['approved', 'rejected'],
                approved: ['processing', 'rejected'],
                processing: ['completed', 'rejected'],
            };

            if (!validTransitions[withdrawal.status]?.includes(body.status)) {
                return NextResponse.json(
                    { error: 'Invalid status transition', error_code: 'INVALID_STATUS_TRANSITION' },
                    { status: 409 },
                );
            }

            // Validate required fields for specific status changes
            if (body.status === 'rejected' && !body.rejection_reason) {
                return NextResponse.json(
                    { error: 'Rejection reason required', error_code: 'MISSING_REJECTION_REASON' },
                    { status: 400 },
                );
            }

            if (body.status === 'completed' && !body.transaction_reference) {
                return NextResponse.json(
                    {
                        error: 'Transaction reference required for completion',
                        error_code: 'MISSING_TRANSACTION_REFERENCE',
                    },
                    { status: 400 },
                );
            }

            if (body.status === 'approved' && !body.merchant_account_id) {
                return NextResponse.json(
                    {
                        error: 'Merchant account ID required for approval',
                        error_code: 'MISSING_MERCHANT_ACCOUNT',
                    },
                    { status: 400 },
                );
            }
        }

        // Validate field lengths
        if (body.remark && body.remark.length > 500) {
            return NextResponse.json(
                { error: 'Remark must be 500 characters or less', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (body.rejection_reason && body.rejection_reason.length > 200) {
            return NextResponse.json(
                {
                    error: 'Rejection reason must be 200 characters or less',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        const updatedWithdrawal = updateMockWithdrawal(tenantId, withdrawalId, body);

        if (!updatedWithdrawal) {
            return NextResponse.json(
                { error: 'Failed to update withdrawal', error_code: 'UPDATE_FAILED' },
                { status: 500 },
            );
        }

        const response = {
            success: true,
            message: 'Withdrawal updated successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error updating withdrawal:', error);

        if (error instanceof SyntaxError) {
            return NextResponse.json(
                { error: 'Invalid JSON in request body', error_code: 'INVALID_JSON' },
                { status: 400 },
            );
        }

        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}
