import {
    getMockBankById,
    updateMockBank,
    deleteMockBank,
    UpdateBankParams,
} from '@/data/mock/Payment/bankManagementMockData';
import { getMockMerchantAccounts } from '@/data/mock/Payment/bankConfigMockData';
import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ bankId: string }> }) {
    const { bankId } = await params;

    try {
        const body: UpdateBankParams = await req.json();

        const bank = getMockBankById(bankId);
        if (!bank) {
            return NextResponse.json(
                { error: 'Bank not found', error_code: 'BANK_NOT_FOUND' },
                { status: 404 },
            );
        }

        if (Object.keys(body).length === 0) {
            return NextResponse.json(
                { error: 'No fields to update', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (body.bank_name !== undefined && body.bank_name.length > 200) {
            return NextResponse.json(
                {
                    error: 'Bank name must be 200 characters or less',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        if (body.status && !['active', 'inactive'].includes(body.status)) {
            return NextResponse.json(
                { error: 'Invalid status value', error_code: 'INVALID_STATUS' },
                { status: 400 },
            );
        }

        try {
            updateMockBank(bankId, body);
        } catch (error) {
            if (error instanceof Error) {
                const errorCode = error.message;
                const errorMessages: Record<string, { message: string; status: number }> = {
                    INVALID_BANK_NAME: { message: 'Invalid bank name', status: 400 },
                    INVALID_STATUS: { message: 'Invalid status value', status: 400 },
                };

                const errorInfo = errorMessages[errorCode] || {
                    message: 'Failed to update bank',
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
            message: 'Bank updated successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error updating bank:', error);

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

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ bankId: string }> },
) {
    const { bankId } = await params;

    try {
        const bank = getMockBankById(bankId);
        if (!bank) {
            return NextResponse.json(
                { error: 'Bank not found', error_code: 'BANK_NOT_FOUND' },
                { status: 404 },
            );
        }

        // Check if bank is already deleted
        if (bank.status === 'deleted') {
            return NextResponse.json(
                { error: 'Bank not found', error_code: 'BANK_NOT_FOUND' },
                { status: 404 },
            );
        }

        // Check for active merchant accounts
        const tenantId = req.headers.get('X-Tenant-ID') || 'default-tenant';
        const merchantAccounts = getMockMerchantAccounts(tenantId);
        const activeAccounts = merchantAccounts.filter(
            (account) => account.bank_id === bankId && account.status === 'active',
        );

        if (activeAccounts.length > 0) {
            return NextResponse.json(
                {
                    error: 'Cannot delete bank with active merchant accounts',
                    error_code: 'BANK_IN_USE',
                },
                { status: 409 },
            );
        }

        // Soft delete: Extract admin user from headers
        const adminUserId = req.headers.get('X-Admin-User-ID') || 'admin@tenant.com';
        const success = deleteMockBank(bankId, adminUserId);

        if (!success) {
            return NextResponse.json(
                { error: 'Failed to delete bank', error_code: 'DELETE_FAILED' },
                { status: 500 },
            );
        }

        const response = {
            message: 'Bank deleted successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error deleting bank:', error);
        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}
