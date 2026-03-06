import { NextRequest, NextResponse } from "next/server";
import { getMockThemes } from "@/data/mock/Tenant/themeTableData";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("page_size") || "10");
    const sort_by = searchParams.get("sort_by") || 'created_at';
    const sort_dir = searchParams.get("sort_dir") || "desc";

    const allThemes = getMockThemes();

    // Filter
    const filtered = allThemes.filter((item) => {
        const matchedSearch = item.name.toLowerCase().includes(search)
        return (
            matchedSearch
        )
    })

    // Sort
    if (sort_by === "created_at") {
        filtered.sort((a, b) => {
            const aDate = a.created_at;
            const bDate = b.created_at;
            return sort_dir === "desc"
                ? bDate - aDate
                : aDate - bDate;
        });
    }

    // Pagination
    const totalCount = filtered.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const paginatedItems = filtered.slice(start, end);


    return NextResponse.json({
        themes: paginatedItems,
        total_count: totalCount,
        total_pages: totalPages,
        page,
        page_size: pageSize,
        timestamp: Date.now(),
        request_id: req.headers.get("x-request-id") || "N/A",
    });
}
export async function POST(req: NextRequest) {
    const body = await req.json();

    return NextResponse.json({
        id: body.cloudfrontDistributionId,
        name: body.name,
        description: body.description,
        status: "active",
        message: "Theme registered successfully",
        cloudfront_url: body.cloudfrontOriginDomain,
        created_at: 1742503883,
    })
}