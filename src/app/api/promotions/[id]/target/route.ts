import { NextRequest, NextResponse } from 'next/server';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;

        if (!id) {
            return NextResponse.json({ error: 'Promotion ID is required' }, { status: 400 });
        }

        // Mock response
        const targetDetails = {
            is_new_user_only: true,
            vip_levels: ['BRONZE', 'SILVER', 'GOLD'],
            total_claims_allowed: 1000,
            claims_per_user: 1,
            frequency_restriction: 'ONCE_PER_LIFE_TIME',
        };

        return NextResponse.json(targetDetails);
    } catch (error) {
        console.error('Error in GET /promotions/[id]/target:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
