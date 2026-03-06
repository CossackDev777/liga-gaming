import { NextRequest, NextResponse } from "next/server";
import { AnnouncementDetail } from "@/types/announcementTypes";

export async function GET(req: NextRequest, { params }: { params: Promise<{ announcementId: string }> }) {
    const { announcementId } = await params;
    const announcementDetail: AnnouncementDetail = {
        announcement_id: announcementId,
        type: "popup",
        scope: "USER_FACING",
        visibility_scope: "TENANT_ONLY",
        position: "modal",
        priority: 1,
        status: "active",
        title: {
            en: "Weekend Mega Bonus - 200% Match!",
            th: "โบนัสสุดสัปดาห์ - แมตช์ 200%!"
        },
        content: {
            en: "We will be performing scheduled maintenance on our servers.",
            th: "ในใจกลางของป่าลึกที่เงียบสงบ มีสายน้ำใสเย็นไหลรินผ่านโขดหินและต้นไม้น้อยใหญ่ แสงแดดยามเช้าสาดส่องลงมาต้องผิวน้ำระยิบระยับ "
        },
        image: {
            en: "https://placehold.co/214x100?text=Thumbnail(English)",
            th: "https://placehold.co/214x100?text=Thumbnail(Thailand)"
        },
        button: {
            en: {
                text: "Get Started",
                url: "http://www.placeholder.org"
            },
            th: {
                text: "เริ่มต้นใช้งาน",
                url: "http://www.placeholder.org"
            }
        },
        schedule: {
            start_date: 1742600000,
            end_date: 1742800000
        },
        created_by_tenant_id: "tenant-456-def",
        created_by: "user-789-ghi",
        created_at: 1742000000,
        updated_at: 1742400000,
    }
    return NextResponse.json(announcementDetail);
}
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ announcementId: string }> }) {
    const { announcementId } = await params;
    const { reason } = await request.json();
    const response = {
        announcement_id: announcementId,
        deleted_at: Math.floor(Date.now() / 1000),
        reason: reason || "No reason provided",
        message: "Announcement deleted successfully.",
    }
    return NextResponse.json(response);
}
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ announcementId: string }> }) {
    const { announcementId } = await params;
    const body = await req.json();
    return NextResponse.json({
        ...body,
        announcement_id: announcementId,
        type: "popup",
        scope: "USER_FACING",
        visibility_scope: "TENANT_ONLY",
        created_at: 1742503883,
        updated_at: 1742507483,
        message: "Announcement updated successfully"
    })
}