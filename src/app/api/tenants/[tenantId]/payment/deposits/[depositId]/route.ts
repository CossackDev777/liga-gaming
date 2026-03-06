import { getMockDepositById, updateMockDeposit } from '@/data/mock/Payment/depositMockData';
import { NextRequest, NextResponse } from 'next/server';

interface UpdateDepositRequest {
    status?: 'approved' | 'rejected';
    checking?: boolean;
    remark?: string;
    rejection_reason?: string;
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; depositId: string }> },
) {
    const { tenantId, depositId } = await params;

    try {
        const deposit = getMockDepositById(tenantId, depositId);

        if (!deposit) {
            return NextResponse.json(
                { error: 'Deposit not found', error_code: 'DEPOSIT_NOT_FOUND' },
                { status: 404 },
            );
        }

        return NextResponse.json(deposit);
    } catch (error) {
        console.error('Error fetching deposit:', error);
        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; depositId: string }> },
) {
    const { tenantId, depositId } = await params;

    try {
        const body: UpdateDepositRequest = await req.json();

        // Validate rejection reason when rejecting
        if (body.status === 'rejected' && !body.rejection_reason) {
            return NextResponse.json(
                {
                    error: 'Rejection reason is required when rejecting',
                    error_code: 'MISSING_REJECTION_REASON',
                },
                { status: 400 },
            );
        }

        const updatedDeposit = updateMockDeposit(tenantId, depositId, body);

        if (!updatedDeposit) {
            return NextResponse.json(
                { error: 'Deposit not found', error_code: 'DEPOSIT_NOT_FOUND' },
                { status: 404 },
            );
        }

        const response = {
            success: true,
            message: body.status
                ? `Deposit ${body.status} successfully`
                : 'Deposit updated successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error updating deposit:', error);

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
