import { getMockUsers } from '@/data/mock/User/userTableData';
import {
    getMockWithdrawals,
    WithdrawalTransaction,
    addMockWithdrawal,
} from '@/data/mock/User/withdrawData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    const { userId } = await params;
    const { searchParams } = new URL(req.url);

    const page = Number(searchParams.get('page') || 1);
    const pageSize = Number(searchParams.get('pageSize') || 20);
    const status = searchParams.get('status') || '';
    const date_from = Number(searchParams.get('date_from') || 0);
    const date_to = Number(searchParams.get('date_to') || 0);
    const sort_by = searchParams.get('sort_by') || 'created_at';
    const sort_order = searchParams.get('sort_order') || 'desc';

    // Verify user exists
    const users = getMockUsers();
    const user = users.find((u) => u.user_id === userId);
    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get all withdrawals and filter by user
    let withdrawals = getMockWithdrawals().filter((w) => w.user_id === userId);

    // Apply filters
    withdrawals = withdrawals.filter((withdrawal) => {
        const matchesStatus = !status || withdrawal.status === status;
        const matchesDateFrom = !date_from || withdrawal.created_at >= date_from;
        const matchesDateTo = !date_to || withdrawal.created_at <= date_to;

        return matchesStatus && matchesDateFrom && matchesDateTo;
    });

    // Sort
    withdrawals.sort((a, b) => {
        let aVal: unknown = a[sort_by as keyof WithdrawalTransaction];
        let bVal: unknown = b[sort_by as keyof WithdrawalTransaction];

        if (aVal === undefined) aVal = '';
        if (bVal === undefined) bVal = '';

        if (typeof aVal === 'string' && typeof bVal === 'string') {
            if (sort_order === 'asc') {
                return aVal.localeCompare(bVal);
            } else {
                return bVal.localeCompare(aVal);
            }
        }

        // Handle numbers and other types with proper type checking
        if (sort_order === 'asc') {
            return (aVal as number | string) > (bVal as number | string) ? 1 : -1;
        } else {
            return (aVal as number | string) < (bVal as number | string) ? 1 : -1;
        }
    });

    // Calculate summary
    const completedWithdrawals = withdrawals.filter((w) => w.status === 'completed');
    const summary = {
        total_amount: withdrawals.reduce((sum, w) => sum + w.amount, 0),
        completed_count: completedWithdrawals.length,
        completed_amount: completedWithdrawals.reduce((sum, w) => sum + w.amount, 0),
    };

    // Pagination
    const total_count = withdrawals.length;
    const total_pages = Math.ceil(total_count / pageSize);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginated = withdrawals.slice(start, end);

    return NextResponse.json({
        withdrawals: paginated,
        summary,
        page,
        pageSize,
        total_count,
        total_pages,
        timestamp: Date.now(),
        request_id: `req-${Math.random().toString(36).substr(2, 9)}`,
    });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    try {
        const { userId } = await params;
        const payload = await req.json();

        // Validate required fields
        if (
            !payload.amount ||
            !payload.currency ||
            !payload.remark ||
            !payload.merchant_account_id
        ) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Validate user exists
        const users = getMockUsers();
        const user = users.find((u) => u.user_id === userId);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Validate amount
        if (payload.amount <= 0) {
            return NextResponse.json({ error: 'Amount must be greater than 0' }, { status: 400 });
        }

        // Create new withdrawal
        const now = Date.now();
        const withdrawalId = `wd-${userId}-${now}-manual`;
        const referenceNumber = `WD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(
            Math.random() * 1000,
        )
            .toString()
            .padStart(3, '0')}`;

        const newWithdrawal: WithdrawalTransaction = {
            withdrawal_id: withdrawalId,
            user_id: userId,
            username: user.username,
            user_tags: user.tags?.map((t) => t.tag_name) || [],
            amount: payload.amount,
            currency: payload.currency,
            status: 'completed',
            checking: false,
            user_bank_account: {
                bank_name: user.bank_info.bank_name,
                account_number: user.bank_info.bank_account_number,
                account_name: user.bank_info.bank_account_name,
            },
            reference_number: referenceNumber,
            remark: payload.remark,
            risk_score: 10, // Low risk for admin withdrawals
            risk_flags: [],
            verification_required: false,
            ip_address: '127.0.0.1',
            device_info: {
                device_id: 'admin-device',
                device_name: 'Admin Panel',
                browser_fingerprint: 'admin-fp',
            },
            created_at: now,
            updated_at: now,
            approved_by: 'admin',
            approved_at: now,
            completed_at: now,
        };

        addMockWithdrawal(newWithdrawal);

        return NextResponse.json({
            withdrawal_id: withdrawalId,
            message: 'Manual withdrawal processed successfully',
            timestamp: now,
            request_id: `req-${Math.random().toString(36).substr(2, 9)}`,
        });
    } catch (error) {
        console.error('Error creating user withdrawal:', error);
        return NextResponse.json({ error: 'Failed to create user withdrawal' }, { status: 500 });
    }
}
