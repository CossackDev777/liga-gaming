import { getMockProviders } from "@/data/mock/Tenant/ptTableData";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_: NextRequest) {
    const providers = getMockProviders();
    
    return NextResponse.json({
        providers_by_category: providers
    })
}