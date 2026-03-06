import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;

    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('page_size') || '10', 10);

    const searchUsername = searchParams.get('search_username')?.toLowerCase() ?? '';

    const userId = searchParams.get('user_id')?.toLowerCase() ?? '';
    const createdBy = searchParams.get('created_by')?.toLowerCase() ?? '';

    const selectedCurrencies =
        searchParams
            .get('currency')
            ?.split(',')
            .map((c) => c.toUpperCase()) ?? [];
    const selectedTypes =
        searchParams
            .get('type')
            ?.split(',')
            .map((t) => t.toUpperCase()) ?? [];

    const selectedDate = searchParams.get('date');

    // Sample data constants
    const adjustmentTypes = ['DEPOSIT', 'WITHDRAWAL'];
    const currencies = ['USD', 'EUR', 'MYR'];
    const walletTypes = ['MAIN', 'BONUS'];
    const statuses = ['PENDING', 'COMPLETED', 'FAILED'];

    const total_count = 245;

    const fullList = Array.from({ length: total_count }).map((_, i) => {
        const id = i + 1;
        const type = adjustmentTypes[id % adjustmentTypes.length];
        const currency = currencies[id % currencies.length];
        const wallet_type = walletTypes[id % walletTypes.length];
        const status = statuses[id % statuses.length];
        const amount = 100 + id;

        return {
            adjustment_id: `adj-${id}`,
            transaction_id: `txn-${id}`,
            user_id: `usr-${id}`,
            username: `user${id}`,
            type,
            amount,
            currency,
            wallet_type,
            balance_before: amount - 50,
            balance_after: amount,
            reason: `Reason for adjustment #${id}`,
            reference: `REF-${id}`,
            status,
            created_by: `admin-${id}`,
            created_by_name: `Admin ${id}`,
            created_at: 1742503883 + id,
            completed_at: 1742503883 + id + 2,
        };
    });

    // Apply filters
    const filteredList = fullList.filter((adj) => {
        const usernameMatch = searchUsername
            ? adj.username.toLowerCase().includes(searchUsername)
            : true;

        const userIdMatch = userId ? adj.user_id.toLowerCase() === userId : true;

        const createdByMatch = createdBy ? adj.created_by.toLowerCase() === createdBy : true;

        const currencyMatch =
            selectedCurrencies.length > 0 ? selectedCurrencies.includes(adj.currency) : true;

        const typeMatch = selectedTypes.length > 0 ? selectedTypes.includes(adj.type) : true;

        const dateMatch = selectedDate
            ? new Date(adj.created_at * 1000).toISOString().startsWith(selectedDate.split('T')[0])
            : true;

        return (
            usernameMatch &&
            userIdMatch &&
            createdByMatch &&
            currencyMatch &&
            typeMatch &&
            dateMatch
        );
    });

    const paginatedList = filteredList.slice((page - 1) * pageSize, page * pageSize);

    const summary = {
        total_count,
        by_type: {
            DEPOSIT: 120,
            WITHDRAWAL: 80,
        },
        total_amount: {
            DEPOSIT: { USD: 12000.0, EUR: 8500.0 },
            WITHDRAWAL: { USD: 8000.0, EUR: 5000.0 },
        },
    };

    return NextResponse.json({
        adjustments: paginatedList,
        summary,
        page,
        page_size: pageSize,
        total_count: filteredList.length,
        total_pages: Math.ceil(filteredList.length / pageSize),
        timestamp: Date.now(),
        request_id: `req-${Math.random().toString(36).slice(2, 8)}`,
    });
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const { user_id, type, amount, currency, wallet_type = 'MAIN', reason, reference } = body;

        const headers = {
            tenant_id: req.headers.get('x-tenant-id'),
            admin_user_id: req.headers.get('x-admin-user-id'),
            request_id: req.headers.get('x-request-id'),
        };

        if (!user_id || !type || !amount || !currency || !reason) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const supportedTypes = ['DEPOSIT', 'WITHDRAWAL'];
        if (!supportedTypes.includes(type)) {
            return NextResponse.json({ error: 'Invalid adjustment type' }, { status: 400 });
        }

        const created_at = Math.floor(Date.now() / 1000);
        const adjustment_id = `adj-${Math.random().toString(36).substring(2, 10)}`;
        const transaction_id = `txn-${Math.random().toString(36).substring(2, 10)}`;

        const balance_before = 500.0;
        const balance_after =
            type === 'WITHDRAWAL' ? balance_before - amount : balance_before + amount;

        const response = {
            adjustment_id,
            transaction_id,
            user_id,
            username: 'mockUser123',
            type,
            amount,
            currency,
            wallet_type,
            balance_before,
            balance_after,
            reason,
            reference: reference,
            status: 'COMPLETED',
            created_by: headers.admin_user_id || 'admin-mock',
            created_by_name: 'Mock Admin',
            created_at,
            completed_at: created_at + 2,
        };

        return NextResponse.json(response, { status: 201 });
    } catch (err) {
        console.error('Error processing adjustment:', err);
        return NextResponse.json({ message: 'Something went wrong' }, { status: 500 });
    }
}
