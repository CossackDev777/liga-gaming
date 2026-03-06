import { getMockDeposits, createMockDeposit } from '@/data/mock/Payment/depositMockData';
import { NextRequest, NextResponse } from 'next/server';

interface CreateDepositRequest {
    user_id: string;
    amount: number;
    currency: string;
    remark: string;
    bonus_code?: string;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
    const { tenantId } = await params;
    const searchParams = req.nextUrl.searchParams;

    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '20');
    const status = searchParams.get('status');
    const checking = searchParams.get('checking');
    const dateFrom = searchParams.get('date_from');
    const dateTo = searchParams.get('date_to');
    const search = searchParams.get('search');
    const searchUsername = searchParams.get('search_username');
    const searchUserId = searchParams.get('search_user_id');
    const searchReference = searchParams.get('search_reference');
    const searchDeviceId = searchParams.get('search_device_id');
    const searchIp = searchParams.get('search_ip');
    const searchAffiliate = searchParams.get('search_affiliate');
    const searchApprovedBy = searchParams.get('search_approved_by');
    const searchBankAccount = searchParams.get('search_bank_account');
    const userId = searchParams.get('user_id');
    const affiliateCode = searchParams.get('affiliate_code');
    const gatewayId = searchParams.get('gateway_id');
    const currency = searchParams.get('currency');
    const depositType = searchParams.get('deposit_type');
    const sortBy = searchParams.get('sort_by') || 'created_at';
    const sortOrder = searchParams.get('sort_order') || 'desc';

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

        if (
            status &&
            !['pending', 'approved', 'rejected', 'processing', 'completed', 'failed'].includes(
                status,
            )
        ) {
            return NextResponse.json(
                { error: 'Invalid status filter', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        if (dateFrom && dateTo && parseInt(dateFrom) >= parseInt(dateTo)) {
            return NextResponse.json(
                { error: 'Invalid date range', error_code: 'INVALID_DATE_RANGE' },
                { status: 400 },
            );
        }

        if (search && search.length < 2) {
            return NextResponse.json(
                {
                    error: 'Search query must be at least 2 characters',
                    error_code: 'INVALID_PARAMETER',
                },
                { status: 400 },
            );
        }

        if (!['created_at', 'amount', 'status', 'username'].includes(sortBy)) {
            return NextResponse.json(
                { error: 'Invalid sort field', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        let deposits = getMockDeposits(tenantId);

        // Apply filters
        if (status) {
            deposits = deposits.filter((deposit) => deposit.status === status);
        }

        if (checking !== null) {
            const checkingBool = checking === 'true';
            deposits = deposits.filter((deposit) => deposit.checking === checkingBool);
        }

        if (dateFrom) {
            deposits = deposits.filter((deposit) => deposit.created_at >= parseInt(dateFrom));
        }

        if (dateTo) {
            deposits = deposits.filter((deposit) => deposit.created_at <= parseInt(dateTo));
        }

        if (userId) {
            deposits = deposits.filter((deposit) => deposit.user_id === userId);
        }

        if (affiliateCode) {
            deposits = deposits.filter((deposit) => deposit.user_tags.includes(affiliateCode));
        }

        if (currency) {
            deposits = deposits.filter((deposit) => deposit.currency === currency);
        }

        if (depositType) {
            deposits = deposits.filter((deposit) => deposit.deposit_type === depositType);
        }

        // Apply search filters
        if (search) {
            const query = search.toLowerCase();
            deposits = deposits.filter(
                (deposit) =>
                    deposit.username.toLowerCase().includes(query) ||
                    deposit.user_id.toLowerCase().includes(query) ||
                    deposit.user_tags.some((tag) => tag.toLowerCase().includes(query)),
            );
        }

        if (searchUsername) {
            deposits = deposits.filter((deposit) =>
                deposit.username.toLowerCase().includes(searchUsername.toLowerCase()),
            );
        }

        if (searchUserId) {
            deposits = deposits.filter((deposit) =>
                deposit.user_id.toLowerCase().includes(searchUserId.toLowerCase()),
            );
        }

        if (searchReference) {
            deposits = deposits.filter((deposit) =>
                deposit.deposit_id.toLowerCase().includes(searchReference.toLowerCase()),
            );
        }

        if (searchDeviceId) {
            deposits = deposits.filter((deposit) =>
                deposit.deposit_id.toLowerCase().includes(searchDeviceId.toLowerCase()),
            );
        }

        if (searchIp) {
            deposits = deposits.filter((deposit) =>
                deposit.deposit_id.toLowerCase().includes(searchIp.toLowerCase()),
            );
        }

        if (searchAffiliate) {
            deposits = deposits.filter((deposit) =>
                deposit.user_tags.some((tag) =>
                    tag.toLowerCase().includes(searchAffiliate.toLowerCase()),
                ),
            );
        }

        if (searchApprovedBy) {
            deposits = deposits.filter((deposit) =>
                deposit.deposit_id.toLowerCase().includes(searchApprovedBy.toLowerCase()),
            );
        }

        if (searchBankAccount) {
            deposits = deposits.filter((deposit) =>
                deposit.deposit_id.toLowerCase().includes(searchBankAccount.toLowerCase()),
            );
        }

        if (gatewayId) {
            deposits = deposits.filter((deposit) => deposit.deposit_type === 'gateway');
        }

        // Apply sorting
        deposits.sort((a, b) => {
            let aValue, bValue;

            switch (sortBy) {
                case 'amount':
                    aValue = a.amount;
                    bValue = b.amount;
                    break;
                case 'status':
                    aValue = a.status;
                    bValue = b.status;
                    break;
                default:
                    aValue = a.created_at;
                    bValue = b.created_at;
            }

            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        const totalCount = deposits.length;
        const totalPages = Math.ceil(totalCount / pageSize);
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedDeposits = deposits.slice(startIndex, endIndex);

        // Calculate summary statistics
        const completedDeposits = deposits.filter((d) => d.status === 'completed');
        const summary = {
            total_amount: deposits.reduce((sum, d) => sum + d.amount, 0),
            completed_count: completedDeposits.length,
            completed_amount: completedDeposits.reduce((sum, d) => sum + d.amount, 0),
        };

        const response = {
            deposits: paginatedDeposits,
            summary,
            page,
            page_size: pageSize,
            total_count: totalCount,
            total_pages: totalPages,
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching deposits:', error);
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
        const body: CreateDepositRequest = await req.json();

        const requiredFields = ['user_id', 'amount', 'currency', 'remark'];

        for (const field of requiredFields) {
            if (!body[field as keyof CreateDepositRequest]) {
                return NextResponse.json(
                    { error: `Missing required field: ${field}`, error_code: 'MISSING_FIELD' },
                    { status: 400 },
                );
            }
        }

        if (body.amount <= 0) {
            return NextResponse.json(
                { error: 'Amount must be greater than 0', error_code: 'INVALID_AMOUNT' },
                { status: 400 },
            );
        }

        if (body.remark.length > 500) {
            return NextResponse.json(
                { error: 'Remark must be 500 characters or less', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        const newDeposit = createMockDeposit(tenantId, body);

        const response = {
            deposit_id: newDeposit.deposit_id,
            message: 'Manual deposit processed successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating deposit:', error);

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
