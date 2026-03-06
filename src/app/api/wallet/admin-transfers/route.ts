import { AdminWalletTransfer } from '@/types/adminWalletOperationTypes';
import { NextRequest, NextResponse } from 'next/server';

const currencies = ['USD', 'EUR', 'MYR', 'SGD'];
const directions: Array<'TENANT_TO_ADMIN' | 'ADMIN_TO_TENANT'> = [
    'TENANT_TO_ADMIN',
    'ADMIN_TO_TENANT',
];
const statuses = ['PENDING', 'COMPLETED', 'FAILED'];

const TOTAL_COUNT = 80;
const BASE_TS = Math.floor(Date.now() / 1000) - 3600;

interface InternalTransfer extends AdminWalletTransfer {
    admin_id: string;
    tenant_id: string;
}

const MOCK_TRANSFERS: InternalTransfer[] = Array.from({
    length: TOTAL_COUNT,
}).map((_, i) => {
    const idx = i + 1;
    const currency = currencies[idx % currencies.length];
    const direction = directions[idx % directions.length];
    const amount = parseFloat((((idx * 137.91) % 5000) + 50).toFixed(2));
    const created_at = BASE_TS - (TOTAL_COUNT - idx) * 120;
    const baseBalance = parseFloat((10000 + ((idx * 873.45) % 50000)).toFixed(2));
    const balance_before = direction === 'TENANT_TO_ADMIN' ? baseBalance : baseBalance + amount;
    const balance_after = direction === 'TENANT_TO_ADMIN' ? baseBalance + amount : baseBalance;

    return {
        transfer_id: `atf-${idx.toString().padStart(8, '0')}`,
        direction,
        tenant_id: `ten-${(idx % 7).toString().padStart(3, '0')}`,
        tenant_name: `Tenant ${(idx % 7) + 1}`,
        admin_id: `adm-${(idx % 9).toString().padStart(3, '0')}`,
        admin_name: `Admin ${(idx % 9) + 1}`,
        amount,
        currency,
        balance_before,
        balance_after,
        status: statuses[idx % statuses.length],
        created_by: `admin-manager-${(idx % 5) + 1}`,
        created_at,
    };
});

export async function GET(req: NextRequest) {
    const sp = req.nextUrl.searchParams;
    const page = Math.max(parseInt(sp.get('page') || '1', 10), 1);
    const pageSize = Math.min(Math.max(parseInt(sp.get('page_size') || '20', 10), 1), 100);
    const directionParam = sp.get('direction') || '';
    const directionsFilter = directionParam
        ? directionParam.split(',').map((d) => d.toUpperCase())
        : [];
    const currencyParam = sp.get('currency') || '';
    const currencyFilter = currencyParam
        ? currencyParam.split(',').map((c) => c.toUpperCase())
        : [];
    const adminNameParam = sp.get('admin_name')?.toLowerCase() || '';
    const dateFrom = sp.get('date_from') ? parseInt(sp.get('date_from')!, 10) : null;
    const dateTo = sp.get('date_to') ? parseInt(sp.get('date_to')!, 10) : null;

    const filtered = MOCK_TRANSFERS.filter((t) => {
        if (directionsFilter.length && !directionsFilter.includes(t.direction)) return false;
        if (currencyFilter.length && !currencyFilter.includes(t.currency)) return false;
        if (adminNameParam && !(t.admin_name || '').toLowerCase().includes(adminNameParam))
            return false;
        if (dateFrom && t.created_at < dateFrom) return false;
        if (dateTo && t.created_at > dateTo) return false;
        return true;
    });

    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    // Summary
    const total_to_admins = {
        USD: 25000.0,
        EUR: 15000.0,
    };
    const total_to_tenants = {
        USD: 5000.0,
        EUR: 2000.0,
    };

    const transfers: AdminWalletTransfer[] = items.map((t) => {
        const { admin_id: _adminId, tenant_id: _tenantId, ...rest } = t;
        void _adminId;
        void _tenantId;
        return rest;
    });

    return NextResponse.json({
        transfers,
        summary: {
            total_to_admins,
            total_to_tenants,
        },
        page,
        page_size: pageSize,
        total_count: filtered.length,
        total_pages: Math.ceil(filtered.length / pageSize),
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).slice(2, 8)}`,
    });
}
