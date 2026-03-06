import { addMockUser, getMockUsers, User } from '@/data/mock/User/userTableData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);

    const page = Number(searchParams.get('page') || 1);
    const pageSize = Number(searchParams.get('pageSize') || 10);
    const status = searchParams.get('status')?.split(',') ?? [];
    const search = searchParams.get('search')?.toLowerCase() || '';
    const currency = searchParams.get('currency')?.split(',') ?? [];
    const riskLevel = searchParams.get('riskLevel')?.split(',') ?? [];
    const referred = searchParams.get('referred'); // "true" | "false"
    const regFrom = Number(searchParams.get('registrationTimeFrom') || 0);
    const lastLoginFrom = Number(searchParams.get('lastLoginTimeFrom') || 0);
    const sort = searchParams.get('sort'); // "username"
    const order = searchParams.get('order') || 'asc';

    let users = getMockUsers();

    users = users.filter((user) => {
        const matchesStatus = status.length === 0 || status.includes(user.status.toUpperCase());

        const matchesCurrency =
            currency.length === 0 || currency.includes(user.currency.toUpperCase());

        const matchesRisk =
            riskLevel.length === 0 || riskLevel.includes(user.risk_level.toUpperCase());

        const matchesReferred =
            referred === null ||
            (referred === 'true' && user.referred_by) ||
            (referred === 'false' && !user.referred_by);

        const matchesSearch =
            user.username.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search) ||
            user.phone.toLowerCase().includes(search);

        const matchesRegistrationTime = user.registration_time >= regFrom;
        const matchesLastLoginTime = user.last_login_time >= lastLoginFrom;

        return (
            matchesStatus &&
            matchesCurrency &&
            matchesRisk &&
            matchesReferred &&
            matchesSearch &&
            matchesRegistrationTime &&
            matchesLastLoginTime
        );
    });

    if (sort === 'username') {
        users.sort((a, b) => {
            const aName = a.username.toLowerCase();
            const bName = b.username.toLowerCase();
            return order === 'desc' ? bName.localeCompare(aName) : aName.localeCompare(bName);
        });
    }

    const total_count = users.length;
    const total_pages = Math.ceil(total_count / pageSize);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginated = users.slice(start, end);

    return NextResponse.json({
        items: paginated,
        total_count,
        page,
        pageSize,
        total_pages,
    });
}

export async function POST(req: NextRequest) {
    try {
        const userData = await req.json();

        const users = getMockUsers();

        let newUserId: string;
        let idCounter = users.length + 1;
        do {
            newUserId = `user-${idCounter}`;
            idCounter++;
        } while (users.some((u) => u.user_id === newUserId));

        const newUser: User = {
            user_id: newUserId,
            username: userData.username,
            email: userData.email,
            phone: userData.phone,
            status: 'ACTIVE' as const,
            vip_level: userData.vip_level,
            currency: userData.currency,
            tags: userData.tags || [],
            remarks: userData.remarks,
            address: userData.address,
            bank_info: userData.bank_info,
            affiliate: {
                affiliate_id: `affiliate-${idCounter - 1}`,
                affiliate_code: `AFF${idCounter - 1}`,
            },
            referred_by: null,
            registration_time: Date.now(),
            last_login_time: Date.now(),
            registration_ip: '192.168.1.1',
            registration_domain: 'example.com',
            last_login_ip: '192.168.1.1',
            risk_level: userData.risk_level,
            risk_score: Math.floor(Math.random() * 100),
            wallet_balance: 0,
            kyc_status: 'PENDING' as const,
            kyc_verified_at: Date.now(),
            total_deposits: 0,
            total_withdrawals: 0,
            total_turnover: 0,
            total_winloss: 0,
            login_attempts: [],
            security_settings: {
                two_factor_enabled: false,
                login_alerts_enabled: true,
                allowed_ips: [],
            },
        };

        addMockUser(newUser);

        return NextResponse.json(newUser, { status: 201 });
    } catch (error) {
        console.error('Error creating user:', error);
        return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }
}
