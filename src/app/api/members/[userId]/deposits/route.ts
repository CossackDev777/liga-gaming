import { getMockDeposits, addMockDeposit, DepositTransaction } from '@/data/mock/User/depositData';
import { getMockUsers } from '@/data/mock/User/userTableData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    const { userId } = await params;
    const { searchParams } = new URL(req.url);

    const page = Number(searchParams.get('page') || 1);
    const pageSize = Number(searchParams.get('pageSize') || 20);
    const status = searchParams.get('status') || '';
    const deposit_type = searchParams.get('deposit_type') || '';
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

    // Get all deposits and filter by user
    let deposits = getMockDeposits().filter((d) => d.user_id === userId);

    // Apply filters
    deposits = deposits.filter((deposit) => {
        const matchesStatus = !status || deposit.status === status;
        const matchesDepositType = !deposit_type || deposit.deposit_type === deposit_type;
        const matchesDateFrom = !date_from || deposit.created_at >= date_from;
        const matchesDateTo = !date_to || deposit.created_at <= date_to;

        return matchesStatus && matchesDepositType && matchesDateFrom && matchesDateTo;
    });

    // Sort
    deposits.sort((a, b) => {
        let aVal: unknown = a[sort_by as keyof DepositTransaction];
        let bVal: unknown = b[sort_by as keyof DepositTransaction];

        if (aVal === undefined) aVal = '';
        if (bVal === undefined) bVal = '';

        if (typeof aVal === 'string' && typeof bVal === 'string') {
            if (sort_order === 'asc') {
                return aVal.localeCompare(bVal);
            } else {
                return bVal.localeCompare(aVal);
            }
        }

        if (sort_order === 'asc') {
            return (aVal as number | string) > (bVal as number | string) ? 1 : -1;
        } else {
            return (aVal as number | string) < (bVal as number | string) ? 1 : -1;
        }
    });

    // Calculate summary
    const completedDeposits = deposits.filter((d) => d.status === 'completed');
    const summary = {
        total_amount: deposits.reduce((sum, d) => sum + d.amount, 0),
        completed_count: completedDeposits.length,
        completed_amount: completedDeposits.reduce((sum, d) => sum + d.amount, 0),
    };

    // Pagination
    const total_count = deposits.length;
    const total_pages = Math.ceil(total_count / pageSize);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginated = deposits.slice(start, end);

    return NextResponse.json({
        deposits: paginated,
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
        if (!payload.amount || !payload.currency || !payload.remark) {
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

        // Create new deposit
        const now = Date.now();
        const depositId = `dep-${userId}-${now}-manual`;
        const referenceNumber = `ADMIN-DEP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(
            Math.random() * 1000,
        )
            .toString()
            .padStart(3, '0')}`;

        const newDeposit: DepositTransaction = {
            deposit_id: depositId,
            user_id: userId,
            username: user.username,
            user_tags: user.tags?.map((t) => t.tag_name) || [],
            amount: payload.amount,
            currency: payload.currency,
            status: 'completed',
            checking: false,
            deposit_type: 'manual_admin',
            reference_number: referenceNumber,
            remark: payload.remark,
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
        };

        addMockDeposit(newDeposit);

        return NextResponse.json({
            deposit_id: depositId,
            message: 'Manual deposit processed successfully',
            timestamp: now,
            request_id: `req-${Math.random().toString(36).substr(2, 9)}`,
        });
    } catch (error) {
        console.error('Error creating user deposit:', error);
        return NextResponse.json({ error: 'Failed to create user deposit' }, { status: 500 });
    }
}
