import { NextRequest, NextResponse } from 'next/server';
import { fixcontentDetail } from '@/types/announcementCmsTypes';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const fixcontentDetail: fixcontentDetail = {
        id: id,
        page: 'support',
        pageId: 'PI3908',
        languages: ['en', 'th'],
        selectedLanguage: 'en',
        title: {
            en: 'Weekend Mega Bonus - 200% Match!',
            th: 'โบนัสสุดสัปดาห์ - แมตช์ 200%!',
        },
        content: {
            en: 'We will be performing scheduled maintenance on our servers.',
            th: 'ในใจกลางของป่าลึกที่เงียบสงบ มีสายน้ำใสเย็นไหลรินผ่านโขดหินและต้นไม้น้อยใหญ่ แสงแดดยามเช้าสาดส่องลงมาต้องผิวน้ำระยิบระยับ ',
        },
    };
    return NextResponse.json(fixcontentDetail);
}
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await req.json();
    return NextResponse.json({
        ...body,
        id: id,
        page: 'support',
        pageId: 'PI3908',
        languages: ['en', 'th'],
        selectedLanguage: 'en',
        title: {
            en: 'Weekend Mega Bonus - 200% Match!',
            th: 'โบนัสสุดสัปดาห์ - แมตช์ 200%!',
        },
        content: {
            en: 'We will be performing scheduled maintenance on our servers.',
            th: 'ในใจกลางของป่าลึกที่เงียบสงบ มีสายน้ำใสเย็นไหลรินผ่านโขดหินและต้นไม้น้อยใหญ่ แสงแดดยามเช้าสาดส่องลงมาต้องผิวน้ำระยิบระยับ ',
        },
        created_at: 1742503883,
        updated_at: 1742507483,
        message: 'Fix-Content updated successfully',
    });
}
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
) {
    const { id } = await params;
    const { reason } = await request.json();
    const response = {
        id: id,
        deleted_at: Math.floor(Date.now() / 1000),
        reason: reason || 'No reason provided',
        message: 'Fix-Content deleted successfully.',
    };
    return NextResponse.json(response);
}
