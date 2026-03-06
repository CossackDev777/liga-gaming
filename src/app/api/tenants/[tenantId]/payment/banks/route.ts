import {
    getMockBanks,
    createMockBank,
    CreateBankParams,
} from '@/data/mock/Payment/bankManagementMockData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;

    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '20');
    const country = searchParams.get('country');
    const currency = searchParams.get('currency');
    const status = searchParams.get('status');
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

        if (status && !['active', 'inactive'].includes(status)) {
            return NextResponse.json(
                { error: 'Invalid status filter', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (country && !/^[A-Z]{2}$/.test(country)) {
            return NextResponse.json(
                { error: 'Invalid country code format', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (currency && !/^[A-Z]{3}$/.test(currency)) {
            return NextResponse.json(
                { error: 'Invalid currency code format', error_code: 'INVALID_PARAMETER' },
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

        let banks = getMockBanks();

        // Exclude deleted banks from listing
        banks = banks.filter((bank) => bank.status !== 'deleted');

        if (status) {
            banks = banks.filter((bank) => bank.status === status);
        }

        if (country) {
            banks = banks.filter((bank) => bank.country === country);
        }

        if (currency) {
            banks = banks.filter((bank) => bank.currency === currency);
        }

        if (search) {
            const query = search.toLowerCase();
            banks = banks.filter(
                (bank) =>
                    bank.bank_name.toLowerCase().includes(query) ||
                    bank.bank_code.toLowerCase().includes(query),
            );
        }

        const totalCount = banks.length;
        const totalPages = Math.ceil(totalCount / pageSize);
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedBanks = banks.slice(startIndex, endIndex);

        const response = {
            banks: paginatedBanks,
            page,
            page_size: pageSize,
            total_count: totalCount,
            total_pages: totalPages,
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching banks:', error);
        return NextResponse.json(
            { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const body: CreateBankParams = await req.json();

        const requiredFields = ['bank_code', 'bank_name', 'country', 'currency'];

        for (const field of requiredFields) {
            if (!body[field as keyof CreateBankParams]) {
                return NextResponse.json(
                    { error: `Missing required field: ${field}`, error_code: 'MISSING_FIELD' },
                    { status: 400 },
                );
            }
        }

        if (body.bank_code.length < 3 || body.bank_code.length > 50) {
            return NextResponse.json(
                {
                    error: 'Bank code must be between 3 and 50 characters',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        if (!/^[A-Z0-9_]+$/i.test(body.bank_code)) {
            return NextResponse.json(
                {
                    error: 'Bank code must contain only alphanumeric characters and underscores',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        if (body.bank_name.length > 200) {
            return NextResponse.json(
                {
                    error: 'Bank name must be 200 characters or less',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        if (!/^[A-Z]{2}$/i.test(body.country)) {
            return NextResponse.json(
                {
                    error: 'Country must be ISO 3166-1 alpha-2 format',
                    error_code: 'INVALID_COUNTRY',
                },
                { status: 400 },
            );
        }

        if (!/^[A-Z]{3}$/i.test(body.currency)) {
            return NextResponse.json(
                {
                    error: 'Currency must be ISO 4217 format',
                    error_code: 'INVALID_CURRENCY',
                },
                { status: 400 },
            );
        }

        try {
            createMockBank(body);
        } catch (error) {
            if (error instanceof Error) {
                const errorCode = error.message;
                const errorMessages: Record<string, { message: string; status: number }> = {
                    BANK_CODE_EXISTS: { message: 'Bank code already exists', status: 409 },
                    INVALID_BANK_CODE: { message: 'Invalid bank code format', status: 400 },
                    INVALID_BANK_NAME: { message: 'Invalid bank name', status: 400 },
                    INVALID_COUNTRY: { message: 'Invalid country code', status: 400 },
                    INVALID_CURRENCY: { message: 'Invalid currency code', status: 400 },
                };

                const errorInfo = errorMessages[errorCode] || {
                    message: 'Failed to create bank',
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
            message: 'Bank created successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating bank:', error);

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
