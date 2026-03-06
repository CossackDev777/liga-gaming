import { getMockProviders } from "@/data/mock/Tenant/ptTableData";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_: NextRequest, { params }: { params: { categoryCode: string } }) {
    const { categoryCode } = await params;
    const providers = getMockProviders();
    
    return NextResponse.json({
        category: {
            category_code: categoryCode,
            category_name: "Slot Games"
        },
        providers: providers[categoryCode as keyof typeof providers]
    })
}