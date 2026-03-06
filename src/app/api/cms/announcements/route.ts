import { NextRequest, NextResponse } from "next/server";
import { getMockAnnouncements } from "@/data/mock/cms/announcements/announcementTableData";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") || "";
    const status = searchParams.get("status") || "";
    const position = searchParams.get("position") || "";
    const date_from = searchParams.get("date_from") || "";
    const date_to = searchParams.get("date_to") || "";
    const search = searchParams.get("search") || "";
    const sort_by = searchParams.get("sort_by") || 'created_at';
    const sort_order = searchParams.get("sort_order") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("page_size") || "10");

    console.log(search, page, pageSize, '---');

    const allAnnouncements = getMockAnnouncements();

    // Filter
    const filtered = allAnnouncements.filter((item) => {
        const matchedScope = scope ? item.scope.toLowerCase().includes(scope.toLowerCase()) : true;
        const matchedStatus = status ? item.status.toLowerCase() === status.toLowerCase() : true;
        const matchedPosition = position ? item.position.toLowerCase().includes(position.toLowerCase()) : true;
        const matchedDateFrom = date_from ? item.schedule.start_date >= parseInt(date_from) : true;
        const matchedDateTo = date_to ? item.schedule.end_date && item.schedule.end_date <= parseInt(date_to) : true;
        return (
            matchedScope && matchedStatus && matchedPosition && matchedDateFrom && matchedDateTo
        )
    })

    // Sort
    type SortableFields =
        | "announcement_id"
        | "type"
        | "scope"
        | "position"
        | "priority"
        | "status"
        | "created_at"
        | "updated_at"
        | "schedule.start_date"
        | "schedule.end_date";

    const sortField = sort_by as SortableFields;

    const sorted = filtered.sort((a, b) => {
        let aValue: number | string = "";
        let bValue: number | string = "";

        switch (sortField) {
            case "schedule.start_date":
                aValue = a.schedule.start_date;
                bValue = b.schedule.start_date;
                break;
            case "schedule.end_date":
                aValue = a.schedule.end_date ?? 0;
                bValue = b.schedule.end_date ?? 0;
                break;
            default:
                aValue = a[sortField];
                bValue = b[sortField];
        }

        if (aValue < bValue) return sort_order === "asc" ? -1 : 1;
        if (aValue > bValue) return sort_order === "asc" ? 1 : -1;
        return 0;
    });

    // Pagination
    const totalCount = sorted.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const paginatedItems = sorted.slice(start, end);

    return NextResponse.json({
        announcements: paginatedItems,
        page,
        page_size: pageSize,
        total_count: totalCount,
        total_pages: totalPages,
    });
}
export async function POST(req: NextRequest) {
    const body = await req.json();
    return NextResponse.json({
        ...body,
        announcement_id: "ann-" + crypto.randomUUID().split("-")[0],
        created_at: Date.now(),
        updated_at: Date.now(),
        message: "Announcement created successfully"
    });
}