import { getMockWithdrawals } from '@/data/mock/Payment/withdrawalMockData';
import { NextRequest, NextResponse } from 'next/server';

interface CreateWithdrawalRequest {
    user_id: string;
    amount: number;
    currency: string;
    merchant_account_id: string;
    remark: string;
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
    const searchRiskFlags = searchParams.get('search_risk_flags');
    const userId = searchParams.get('user_id');
    const affiliateCode = searchParams.get('affiliate_code');
    const currency = searchParams.get('currency');
    const referenceNumber = searchParams.get('reference_number');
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

        if (!['created_at', 'amount', 'status', 'risk_score'].includes(sortBy)) {
            return NextResponse.json(
                { error: 'Invalid sort field', error_code: 'INVALID_PARAMETER' },
                { status: 400 },
            );
        }

        let withdrawals = getMockWithdrawals(tenantId);

        // Apply filters
        if (status) {
            withdrawals = withdrawals.filter((withdrawal) => withdrawal.status === status);
        }

        if (checking !== null) {
            const checkingBool = checking === 'true';
            withdrawals = withdrawals.filter((withdrawal) => withdrawal.checking === checkingBool);
        }

        if (dateFrom) {
            withdrawals = withdrawals.filter(
                (withdrawal) => withdrawal.created_at >= parseInt(dateFrom),
            );
        }

        if (dateTo) {
            withdrawals = withdrawals.filter(
                (withdrawal) => withdrawal.created_at <= parseInt(dateTo),
            );
        }

        if (userId) {
            withdrawals = withdrawals.filter((withdrawal) => withdrawal.user_id === userId);
        }

        if (affiliateCode) {
            withdrawals = withdrawals.filter(
                (withdrawal) => withdrawal.affiliate_code === affiliateCode,
            );
        }

        if (currency) {
            withdrawals = withdrawals.filter((withdrawal) => withdrawal.currency === currency);
        }

        if (referenceNumber) {
            withdrawals = withdrawals.filter(
                (withdrawal) => withdrawal.reference_number === referenceNumber,
            );
        }

        // Apply search filters
        if (search) {
            const query = search.toLowerCase();
            withdrawals = withdrawals.filter(
                (withdrawal) =>
                    withdrawal.username.toLowerCase().includes(query) ||
                    withdrawal.user_id.toLowerCase().includes(query) ||
                    withdrawal.user_tags.some((tag) => tag.toLowerCase().includes(query)) ||
                    withdrawal.reference_number.toLowerCase().includes(query) ||
                    (withdrawal.approved_by &&
                        withdrawal.approved_by.toLowerCase().includes(query)) ||
                    (withdrawal.ip_address &&
                        withdrawal.ip_address.toLowerCase().includes(query)) ||
                    (withdrawal.device_id && withdrawal.device_id.toLowerCase().includes(query)) ||
                    (withdrawal.affiliate_code &&
                        withdrawal.affiliate_code.toLowerCase().includes(query)) ||
                    (withdrawal.risk_flags &&
                        withdrawal.risk_flags.some((flag) => flag.toLowerCase().includes(query))),
            );
        }

        if (searchUsername) {
            withdrawals = withdrawals.filter((withdrawal) =>
                withdrawal.username.toLowerCase().includes(searchUsername.toLowerCase()),
            );
        }

        if (searchUserId) {
            withdrawals = withdrawals.filter((withdrawal) =>
                withdrawal.user_id.toLowerCase().includes(searchUserId.toLowerCase()),
            );
        }

        if (searchReference) {
            withdrawals = withdrawals.filter((withdrawal) =>
                withdrawal.reference_number.toLowerCase().includes(searchReference.toLowerCase()),
            );
        }

        if (searchDeviceId) {
            withdrawals = withdrawals.filter(
                (withdrawal) =>
                    withdrawal.device_id &&
                    withdrawal.device_id.toLowerCase().includes(searchDeviceId.toLowerCase()),
            );
        }

        if (searchIp) {
            withdrawals = withdrawals.filter(
                (withdrawal) =>
                    withdrawal.ip_address &&
                    withdrawal.ip_address.toLowerCase().includes(searchIp.toLowerCase()),
            );
        }

        if (searchAffiliate) {
            withdrawals = withdrawals.filter(
                (withdrawal) =>
                    withdrawal.affiliate_code &&
                    withdrawal.affiliate_code.toLowerCase().includes(searchAffiliate.toLowerCase()),
            );
        }

        if (searchApprovedBy) {
            withdrawals = withdrawals.filter(
                (withdrawal) =>
                    withdrawal.approved_by &&
                    withdrawal.approved_by.toLowerCase().includes(searchApprovedBy.toLowerCase()),
            );
        }

        if (searchRiskFlags) {
            withdrawals = withdrawals.filter(
                (withdrawal) =>
                    withdrawal.risk_flags &&
                    withdrawal.risk_flags.some((flag) =>
                        flag.toLowerCase().includes(searchRiskFlags.toLowerCase()),
                    ),
            );
        }

        // Apply sorting
        withdrawals.sort((a, b) => {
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
                case 'risk_score':
                    aValue = a.risk_score || 0;
                    bValue = b.risk_score || 0;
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

        const totalCount = withdrawals.length;
        const totalPages = Math.ceil(totalCount / pageSize);
        const startIndex = (page - 1) * pageSize;
        const endIndex = startIndex + pageSize;
        const paginatedWithdrawals = withdrawals.slice(startIndex, endIndex);

        // Calculate summary statistics
        const completedWithdrawals = withdrawals.filter((w) => w.status === 'completed');
        const summary = {
            total_amount: withdrawals.reduce((sum, w) => sum + w.amount, 0),
            completed_count: completedWithdrawals.length,
            completed_amount: completedWithdrawals.reduce((sum, w) => sum + w.amount, 0),
        };

        const response = {
            withdrawals: paginatedWithdrawals,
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
        console.error('Error fetching withdrawals:', error);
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
    await params;

    try {
        const body: CreateWithdrawalRequest = await req.json();

        const requiredFields = ['user_id', 'amount', 'currency', 'merchant_account_id', 'remark'];

        for (const field of requiredFields) {
            if (!body[field as keyof CreateWithdrawalRequest]) {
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
        const response = {
            message: 'Manual withdrawal processed successfully',
            timestamp: Math.floor(Date.now() / 1000),
            request_id: `req-${Math.random().toString(36).slice(2)}`,
        };

        return NextResponse.json(response, { status: 201 });
    } catch (error) {
        console.error('Error creating withdrawal:', error);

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
