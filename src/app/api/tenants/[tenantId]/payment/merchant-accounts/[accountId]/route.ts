import {
    getMockMerchantAccountById,
    updateMockMerchantAccount,
    UpdateMerchantAccountParams,
} from '@/data/mock/Payment/bankConfigMockData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; accountId: string }> },
) {
    const { tenantId, accountId } = await params;

    try {
        const account = getMockMerchantAccountById(tenantId, accountId);

        if (!account) {
            return NextResponse.json(
                { error: 'Merchant account not found', error_code: 'ACCOUNT_NOT_FOUND' },
                { status: 404 },
            );
        }

        return NextResponse.json(account);
    } catch (error) {
        console.error('Error fetching merchant account:', error);
        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; accountId: string }> },
) {
    const { tenantId, accountId } = await params;

    try {
        const body: UpdateMerchantAccountParams = await req.json();

        if (body.status && !['active', 'closed', 'capped'].includes(body.status)) {
            return NextResponse.json(
                { error: 'Invalid status value', error_code: 'INVALID_STATUS' },
                { status: 400 },
            );
        }

        if (body.type && !['deposit', 'withdrawal'].includes(body.type)) {
            return NextResponse.json(
                { error: 'Invalid type value', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (body.account_name && body.account_name.length > 200) {
            return NextResponse.json(
                {
                    error: 'Account name must be 200 characters or less',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        if (body.account_number && body.account_number.length > 50) {
            return NextResponse.json(
                {
                    error: 'Account number must be 50 characters or less',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        try {
            const updatedAccount = updateMockMerchantAccount(tenantId, accountId, body);

            if (!updatedAccount) {
                return NextResponse.json(
                    { error: 'Merchant account not found', error_code: 'ACCOUNT_NOT_FOUND' },
                    { status: 404 },
                );
            }
        } catch (error) {
            if (error instanceof Error) {
                const errorCode = error.message;
                const errorMessages: Record<string, { message: string; status: number }> = {
                    ACCOUNT_NOT_FOUND: { message: 'Merchant account not found', status: 404 },
                    PENDING_DEPOSITS: {
                        message: 'Cannot close account with pending deposits',
                        status: 409,
                    },
                    INVALID_LIMITS: { message: 'Invalid limit configuration', status: 400 },
                    QR_IMAGE_REQUIRED: {
                        message: 'QR image URL required when enabling QR',
                        status: 400,
                    },
                    ACCOUNT_EXISTS: { message: 'Account number already exists', status: 409 },
                    BANK_NOT_FOUND: { message: 'Bank not found', status: 404 },
                };

                const errorInfo = errorMessages[errorCode] || {
                    message: 'Failed to update account',
                    status: 500,
                };
                return NextResponse.json(
                    { error: errorInfo.message, error_code: errorCode },
                    { status: errorInfo.status },
                );
            }
            throw error;
        }

        const response = {
            success: true,
            message: 'Account updated successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error updating merchant account:', error);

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
