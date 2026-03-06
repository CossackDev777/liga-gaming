import { NextRequest, NextResponse } from "next/server";
import { getMockPtTemplates } from "@/data/mock/Tenant/ptTableData";

export async function GET(req: NextRequest, { params }: { params: { tenantId: string } }) {
    const { tenantId } = await params;
    const basePtTemplates = getMockPtTemplates();
    const ptTemplateById = basePtTemplates.find(t => t.id === tenantId);

    if (!ptTemplateById) {
        return NextResponse.json({ error: "PT Template not found" }, { status: 404 });
    }

    return NextResponse.json(ptTemplateById);
}