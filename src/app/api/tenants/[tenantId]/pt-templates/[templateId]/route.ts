import { NextRequest, NextResponse } from 'next/server';
import { getMockPtTemplates } from "@/data/mock/Tenant/ptTableData";

export async function GET(req: NextRequest, { params }: { params: { tenantId: string, templateId: string } }) {
    const { tenantId, templateId } = await params;
    console.log(tenantId, templateId);
    const basePtTemplates = getMockPtTemplates();
    const ptTemplateById = basePtTemplates.find(t => t.id === templateId)
    if (!ptTemplateById) {
        return NextResponse.json({ error: 'PT Template not found' }, { status: 404 });
    }
    return Response.json(ptTemplateById ? ptTemplateById : null)
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ templateId: string }> }) {
    const { templateId } = await params;
    const updates = await req.json()

    return NextResponse.json({
        id: templateId,
        name: updates.name,
        description: updates.description,
        pt_percentage_by_category: updates.pt_percentage_by_category,
        updated_at: Date.now()
    });
}