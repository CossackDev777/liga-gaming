import { NextRequest, NextResponse } from 'next/server';
import { GetPromotionsUsageResponse } from '@/types/promotionManagementTypes';

export async function GET(request: NextRequest): Promise<NextResponse<GetPromotionsUsageResponse>> {
    const searchParams = request.nextUrl.searchParams;
    const promotionId = searchParams.get('promotion_id');
    const tenantId = request.headers.get('X-Tenant-ID');

    if (!promotionId) {
        return NextResponse.json({ error: 'promotion_id is required' } as never, { status: 400 });
    }

    if (!tenantId) {
        return NextResponse.json({ error: 'X-Tenant-ID header is required' } as never, {
            status: 400,
        });
    }

    // Mock response data
    const mockData: GetPromotionsUsageResponse = {
        unique_user_claims: 120,
        active_bonuses: 45,
        total_completed: 80,
        conversion: 12000,
        expired: 15,
        bonus_issued: [
            {
                currency: 'MYR',
                total_amount: 20000,
            },
            {
                currency: 'USD',
                total_amount: 2000,
            },
            {
                currency: 'THB',
                total_amount: 3000,
            },
        ],
        total_turnover: [
            {
                currency: 'MYR',
                total_amount: 50000,
            },
            {
                currency: 'USD',
                total_amount: 5000,
            },
            {
                currency: 'THB',
                total_amount: 7500,
            },
        ],
    };

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    return NextResponse.json(mockData);
}
