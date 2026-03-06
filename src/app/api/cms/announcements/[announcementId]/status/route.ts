import { NextRequest, NextResponse } from "next/server";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ announcementId: string }> }) {
    const { announcementId } = await params;
    const body = await req.json();
    return NextResponse.json({
        announcement_id: announcementId,
        status: body.status,
        previous_status: "inactive",
        effective_date: body.effective_date,
        message: "Announcement status updated successfully",
    })
}