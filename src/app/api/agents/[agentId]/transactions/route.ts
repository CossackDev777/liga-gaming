import { getMockAgentTransactions } from '@/data/mock/Tenant/agentData';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest, { params }: { params: { agentId: string } }) {
    const { agentId } = await params;
    console.log(agentId)
    const { searchParams } = new URL(req.url);
    // const type = searchParams.get("type")?.split(",") ?? [];
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("page_size") || "20");
    // const currency = parseInt(searchParams.get("currency") || "1");
    // const date_from = parseInt(searchParams.get("date_from") || "1");
    // const date_to = parseInt(searchParams.get("date_to") || "1");
    // const minAmount = parseInt(searchParams.get("minAmount") || "1");
    // const maxAmount = parseInt(searchParams.get("maxAmount") || "1");
    const sort_by = searchParams.get("sort_by") || 'created_at';
    const sort_dir = searchParams.get("sort_dir") || "desc";

    const allTransactions = await getMockAgentTransactions();
    // Sort
    if (sort_by === "created_at") {
        allTransactions.sort((a, b) => {
            const aDate = a.created_at;
            const bDate = b.created_at;
            return sort_dir === "desc"
                ? bDate - aDate
                : aDate - bDate;
        });
    }

    // Pagination
    const totalCount = allTransactions.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const paginatedItems = allTransactions.slice(start, end);

    if (!paginatedItems) {
        return NextResponse.json({ error: 'Agent not found' }, { status: 404 });
    }
    return NextResponse.json({
        transactions: paginatedItems,
        summary: {
            total_credit_in: 100000.00,
            total_credit_out: 20000.00,
            total_transfers_to_players: 5000.00,
            total_transfers_from_players: 0.00,
            net_change: 75000.00
        },
        page: page,
        page_size: pageSize,
        total_count: totalCount,
        total_pages: totalPages,
    });
}