import { NextRequest, NextResponse } from 'next/server';
import { VipSystem } from '@/types/vipSystemTypes';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ vip_config_id: string }> },
) {
    const { vip_config_id } = await params;
    const vipSystemDetail: VipSystem = {
        vip_config_id: vip_config_id,
        tenant_id: true,
        page_name: 'FAQ',
        vip_tier: 'GOLD',
        page_id: 'VIP_PROMO_001',
        meta_title: 'FAQ Page',
        meta_description: 'Frequently Asked Questions',
        status: 'ACTIVE',
        created_by: 'Admin',
        updated_by: 'Joseph',
        created_at: 1673797800,
        updated_at: 1673797800,
    };
    return NextResponse.json(vipSystemDetail);
}
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ vip_config_id: string }> },
) {
    const { vip_config_id } = await params;
    const body = await req.json();
    return NextResponse.json({
        vip_config_id: vip_config_id,
        tenant_id: true,
        page_name: 'FAQ',
        vip_tier: 'GOLD',
        page_id: 'VIP_PROMO_001',
        meta_title: body.meta_title,
        meta_description: body.meta_description,
        status: body.status,
        created_by: 'Admin',
        updated_by: body.updated_by,
        created_at: 1742503883,
        updated_at: 1742507483,
    });
}
