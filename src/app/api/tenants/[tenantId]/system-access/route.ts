import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: { tenantId: string } }) {
    const { tenantId } = await params;
    const system_access = {
        tenant_id: tenantId,
        system_access: {
            promotion_enabled: true,
            vip_system_enabled: true,
            affiliate_enabled: false,
            achievement_enabled: true,
            rebate_enabled: true,
            cashback_enabled: true,
            referral_enabled: true
        },
        parent_restrictions: {
            affiliate_enabled: false,
            reason: "Parent tenant has affiliate system disabled"
        },
        created_at: Date.now(),
        updated_at: Date.now(),
    }

    if (!system_access) {
        return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
    }
    return NextResponse.json(system_access, { status: 200 });
}
export async function PUT(
    req: NextRequest,
    { params }: { params: { tenantId: string; } }
) {
    const { tenantId } = await params;
    const body = await req.json();

    return NextResponse.json({
        tenant_id: tenantId,
        system_access: {
            promotion_enabled: body.promotion_enabled,
            vip_system_enabled: body.vip_system_enabled,
            affiliate_enabled: body.affiliate_enabled,
            achievement_enabled: body.achievement_enabled,
            rebate_enabled: body.rebate_enabled,
            cashback_enabled: body.cashback_enabled,
            referral_enabled: body.referral_enabled
        },
        validation_warnings: [''],
        updated_at: 1742503883,
        updated_by: "admin-123",
    });
}