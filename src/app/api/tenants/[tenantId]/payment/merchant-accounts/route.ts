import {
    getMockMerchantAccounts,
    createMockMerchantAccount,
    CreateMerchantAccountParams,
} from '@/data/mock/Payment/bankConfigMockData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
    const { tenantId } = await params;
    const searchParams = req.nextUrl.searchParams;

    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '20');
    const status = searchParams.get('status');
    const currency = searchParams.get('currency');
    const type = searchParams.get('type');
    const bankId = searchParams.get('bank_id');
    const search = searchParams.get('search');

    try {
        if (page < 1) {
            return NextResponse.json(
                { error: 'Page must be greater than 0', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (pageSize < 1 || pageSize > 100) {
            return NextResponse.json(
                { error: 'Page size must be between 1 and 100', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (status && !['active', 'closed', 'capped'].includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status filter', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (type && !['deposit', 'withdrawal'].includes(type)) {
            return NextResponse.json(
                { error: 'Invalid type filter', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (search && search.length < 3) {
            return NextResponse.json(
                {
                    error: 'Search query must be at least 3 characters',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        let accounts = getMockMerchantAccounts(tenantId);

        if (status) {
            accounts = accounts.filter((account) => account.status === status);
        }

        if (currency) {
            accounts = accounts.filter((account) => account.currency === currency);
        }

        if (type) {
            accounts = accounts.filter((account) => account.type === type);
        }

        if (bankId) {
            accounts = accounts.filter((account) => account.bank_id === bankId);
        }

        if (search) {
            const query = search.toLowerCase();
            accounts = accounts.filter(
                (account) =>
                    account.account_name.toLowerCase().includes(query) ||
                    account.account_number.toLowerCase().includes(query) ||
                    account.bank_name.toLowerCase().includes(query) ||
                    account.bank_code.toLowerCase().includes(query),
            );
        }

        const totalCount = accounts.length;
        const totalPages = Math.ceil(totalCount / pageSize);
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedAccounts = accounts.slice(startIndex, endIndex);

        const response = {
            accounts: paginatedAccounts,
            page,
            page_size: pageSize,
            total_count: totalCount,
            total_pages: totalPages,
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching merchant accounts:', error);
        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string }> },
) {
    const { tenantId } = await params;

    try {
        const body: CreateMerchantAccountParams = await req.json();

        const requiredFields = [
            'bank_id',
            'account_number',
            'account_name',
            'type',
            'daily_limit',
            'monthly_limit',
        ];

        for (const field of requiredFields) {
            if (!body[field as keyof CreateMerchantAccountParams]) {
                return NextResponse.json(
                    { error: `Missing required field: ${field}`, error_code: 'MISSING_FIELD' },
                    { status: 400 },
                );
            }
        }

        if (!['deposit', 'withdrawal'].includes(body.type)) {
            return NextResponse.json(
                {
                    error: 'Type must be either deposit or withdrawal',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        if (body.account_name.length > 200) {
            return NextResponse.json(
                {
                    error: 'Account name must be 200 characters or less',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        if (body.account_number.length > 50) {
            return NextResponse.json(
                {
                    error: 'Account number must be 50 characters or less',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        try {
            createMockMerchantAccount(tenantId, body);
        } catch (error) {
            if (error instanceof Error) {
                const errorCode = error.message;
                const errorMessages: Record<string, { message: string; status: number }> = {
                    BANK_NOT_FOUND: { message: 'Bank not found', status: 404 },
                    ACCOUNT_EXISTS: { message: 'Account number already exists', status: 409 },
                    INVALID_LIMITS: { message: 'Invalid limit configuration', status: 400 },
                    QR_IMAGE_REQUIRED: {
                        message: 'QR image URL required when QR enabled',
                        status: 400,
                    },
                };

                const errorInfo = errorMessages[errorCode] || {
                    message: 'Failed to create account',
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
            message: 'Merchant account created successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating merchant account:', error);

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
