import { NextRequest, NextResponse } from 'next/server';
import {
  getMockPermissionTemplateById,
  updateMockPermissionTemplate,
  deleteMockPermissionTemplate,
  validatePermissions,
  getMockPermissionTemplates,
} from '@/data/mock/User/permissionTableData';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; templateId: string }> },
) {
  const { tenantId, templateId } = await params;

  const template = getMockPermissionTemplateById(tenantId, templateId);

  if (!template) {
    return NextResponse.json(
      { error: 'Permission template not found', error_code: 'TEMPLATE_NOT_FOUND' },
      { status: 404 },
    );
  }

  const response = {
    template_id: template.template_id,
    template_name: template.template_name,
    description: template.description,
    permissions: template.permissions,
    permission_count: template.permission_count,
    created_at: template.created_at,
    created_by: template.created_by,
    updated_at: template.updated_at,
    updated_by: template.updated_by,
    remarks: template.remarks,
    admin_count: template.admin_count,
    timestamp: Math.floor(Date.now() / 1000),
    request_id: `req-${Math.random().toString(36).slice(2)}`,
  };

  return NextResponse.json(response);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; templateId: string }> },
) {
  const { tenantId, templateId } = await params;
  const updates = await req.json();

  const existingTemplate = getMockPermissionTemplateById(tenantId, templateId);
  if (!existingTemplate) {
    return NextResponse.json(
      { error: 'Permission template not found', error_code: 'TEMPLATE_NOT_FOUND' },
      { status: 404 },
    );
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: 'No valid fields provided to update', error_code: 'NO_FIELDS_TO_UPDATE' },
      { status: 400 },
    );
  }

  if (updates.template_name) {
    if (updates.template_name.length < 3 || updates.template_name.length > 50) {
      return NextResponse.json(
        {
          error: 'Template name must be between 3-50 characters',
          error_code: 'INVALID_TEMPLATE_NAME',
        },
        { status: 400 },
      );
    }

    const existingTemplates = getMockPermissionTemplates(tenantId);
    if (
      existingTemplates.some(
        (t) => t.template_name === updates.template_name && t.template_id !== templateId,
      )
    ) {
      return NextResponse.json(
        { error: 'Template name already exists', error_code: 'TEMPLATE_NAME_EXISTS' },
        { status: 409 },
      );
    }
  }

  if (updates.description && updates.description.length > 200) {
    return NextResponse.json(
      { error: 'Description must not exceed 200 characters', error_code: 'INVALID_DESCRIPTION' },
      { status: 400 },
    );
  }

  if (updates.permissions) {
    if (!Array.isArray(updates.permissions) || updates.permissions.length === 0) {
      return NextResponse.json(
        { error: 'Must include at least one permission', error_code: 'NO_PERMISSIONS' },
        { status: 400 },
      );
    }

    const validation = validatePermissions(updates.permissions);
    if (!validation.valid) {
      if (validation.invalidPermissions.length > 0) {
        return NextResponse.json(
          {
            error: `Invalid permission keys: ${validation.invalidPermissions.join(', ')}`,
            error_code: 'INVALID_PERMISSIONS',
          },
          { status: 400 },
        );
      }
      if (validation.missingDependencies.length > 0) {
        return NextResponse.json(
          {
            error: `Missing dependencies: ${validation.missingDependencies.join(', ')}`,
            error_code: 'MISSING_DEPENDENCIES',
          },
          { status: 400 },
        );
      }
    }
  }

  if (updates.remarks && updates.remarks.length > 500) {
    return NextResponse.json(
      { error: 'Remarks must not exceed 500 characters', error_code: 'INVALID_REMARKS' },
      { status: 400 },
    );
  }

  try {
    const updated = updateMockPermissionTemplate(tenantId, templateId, updates);

    if (!updated) {
      return NextResponse.json(
        { error: 'Permission template not found', error_code: 'TEMPLATE_NOT_FOUND' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Permission template updated successfully',
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    });
  } catch {
    return NextResponse.json(
      { error: 'Internal server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; templateId: string }> },
) {
  const { tenantId, templateId } = await params;
  const searchParams = req.nextUrl.searchParams;
  const force = searchParams.get('force') === 'true';

  const template = getMockPermissionTemplateById(tenantId, templateId);
  if (!template) {
    return NextResponse.json(
      { error: 'Permission template not found', error_code: 'TEMPLATE_NOT_FOUND' },
      { status: 404 },
    );
  }

  const adminsAffected = template.admin_count || 0;
  if (adminsAffected > 0 && !force) {
    return NextResponse.json(
      {
        error: `Template is in use by ${adminsAffected} admin(s). Use force=true to proceed.`,
        error_code: 'TEMPLATE_IN_USE',
        admins_affected: adminsAffected,
      },
      { status: 409 },
    );
  }

  const success = deleteMockPermissionTemplate(tenantId, templateId);

  if (!success) {
    return NextResponse.json(
      { error: 'Failed to delete permission template', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }

  return NextResponse.json({
    template_id: templateId,
    template_name: template.template_name,
    admins_affected: adminsAffected,
    message:
      adminsAffected > 0
        ? `Permission template deleted successfully. ${adminsAffected} admins now have NULL permissions and need new template assignment.`
        : 'Permission template deleted successfully.',
    timestamp: Math.floor(Date.now() / 1000),
    request_id: `req-${Math.random().toString(36).slice(2)}`,
  });
}
