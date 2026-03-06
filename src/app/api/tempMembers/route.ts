import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    const url = new URL(req.url);
    const query = Object.fromEntries(url.searchParams.entries());

    const {
        page = '1',
        page_size = '20',
        include_risk = 'true',
        include_balance = 'false',
        q = '',
    } = query;

    const pageNumber = Math.max(1, parseInt(page, 10));
    const pageSize = Math.min(100, Math.max(1, parseInt(page_size, 10)));

    const allMockUsers = Array.from({ length: 150 }, (_, i) => ({
        user_id: `member-UUID-${i + 1}`,
        username: `member${i + 1}`,
        email: `member${i + 1}@example.com`,
        phone: `+12345678${i.toString().padStart(3, '0')}`,
        status: 'ACTIVE',
        vip_level: 'GOLD',
        currency: 'USD',
        tags: [
            {
                tag_name: 'VIP',
                tag_color: '#FFD700',
            },
        ],
        remarks: 'Frequent player, prefers slots',
        address: '123 Street, City, Country',
        bank_info: {
            bank_name: 'Bank Example',
            bank_account_name: 'John Doe',
            bank_account_number: '1234567890',
        },
        affiliate: {
            affiliate_id: '770e8400-e29b-41d4-a716-446655440002',
            affiliate_code: 'AFF123',
        },
        referred_by: null,
        financial_summary: {
            total_deposit: 5000.0,
            total_withdraw: 3750.0,
            win_loss: -250.0,
        },
        registration_time: Math.floor(Date.now() / 1000) - 100000,
        last_login_time: Math.floor(Date.now() / 1000) - 3600,
        registration_ip: '192.168.1.100',
        registration_domain: 'example.com',
        last_login_ip: '192.168.1.101',
        risk_level: include_risk === 'true' ? 'LOW' : undefined,
        risk_score: include_risk === 'true' ? 25 : undefined,
        wallet_balance: include_balance === 'true' ? 1250.5 : undefined,
    }));

    // Filtering based on q (username, email, or phone)
    const filteredUsers = allMockUsers.filter((user) => {
        const lowerQ = q.toLowerCase();
        return (
            user.username.toLowerCase().includes(lowerQ) ||
            user.email.toLowerCase().includes(lowerQ) ||
            user.phone.includes(lowerQ)
        );
    });

    // Pagination on filtered result
    const start = (pageNumber - 1) * pageSize;
    const paginatedUsers = filteredUsers.slice(start, start + pageSize);

    const response = {
        users: paginatedUsers,
        page: pageNumber,
        page_size: pageSize,
        total_count: filteredUsers.length,
        total_pages: Math.ceil(filteredUsers.length / pageSize),
        timestamp: Math.floor(Date.now() / 1000),
        request_id: 'req-mock-1234',
    };

    return NextResponse.json(response, { status: 200 });
}
