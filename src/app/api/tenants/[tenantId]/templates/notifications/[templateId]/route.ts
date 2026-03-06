import { NextRequest, NextResponse } from 'next/server';
import {
  getMockNotificationTemplateById,
  updateMockNotificationTemplate,
  deleteMockNotificationTemplate,
} from '@/data/mock/User/notificationTemplateData';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; templateId: string }> },
) {
  const { tenantId, templateId } = await params;
  const updates = await req.json();

  const existingTemplate = getMockNotificationTemplateById(tenantId, templateId);
  if (!existingTemplate) {
    return NextResponse.json(
      {
        error: 'Template not found or belongs to different tenant',
        error_code: 'TEMPLATE_NOT_FOUND',
      },
      { status: 404 },
    );
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: 'No valid fields provided to update', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  // Validate template_code format if being updated
  if (updates.template_code) {
    if (!/^[a-zA-Z0-9_]+$/.test(updates.template_code) || updates.template_code.length > 50) {
      return NextResponse.json(
        {
          error: 'Template code must be alphanumeric with underscores only, max 50 characters',
          error_code: 'INVALID_PARAMETERS',
        },
        { status: 400 },
      );
    }
  }

  // Validate subject length if being updated
  if (updates.subject && updates.subject.length > 200) {
    return NextResponse.json(
      { error: 'Subject must not exceed 200 characters', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  // Validate content length if being updated
  if (updates.content && updates.content.length > 10000) {
    return NextResponse.json(
      { error: 'Content must not exceed 10000 characters', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  // Validate content_format if being updated
  if (updates.content_format && !['plain', 'markdown', 'html'].includes(updates.content_format)) {
    return NextResponse.json(
      {
        error: 'Content format must be plain, markdown, or html',
        error_code: 'INVALID_PARAMETERS',
      },
      { status: 400 },
    );
  }

  // Validate category if being updated
  if (
    updates.category &&
    !['authentication', 'security', 'profile', 'access'].includes(updates.category)
  ) {
    return NextResponse.json(
      {
        error: 'Category must be authentication, security, profile, or access',
        error_code: 'INVALID_PARAMETERS',
      },
      { status: 400 },
    );
  }

  // If content or variables are being updated, validate they match
  const newContent = updates.content || existingTemplate.content;
  const newVariables = updates.variables || existingTemplate.variables;

  if (updates.content || updates.variables) {
    // Extract variables from content
    const variablePattern = /\{\{(\w+)\}\}/g;
    const contentVariables = new Set<string>();
    let match;
    while ((match = variablePattern.exec(newContent)) !== null) {
      contentVariables.add(match[1]);
    }

    // Validate all variables in content are defined
    for (const variable of contentVariables) {
      if (!newVariables[variable]) {
        return NextResponse.json(
          {
            error: `Variable "${variable}" used in content but not defined in variables object`,
            error_code: 'INVALID_VARIABLES',
          },
          { status: 400 },
        );
      }
    }
  }

  try {
    const updated = updateMockNotificationTemplate(tenantId, templateId, updates);

    if (!updated) {
      return NextResponse.json(
        { error: 'Template not found', error_code: 'TEMPLATE_NOT_FOUND' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      template_id: templateId,
      message: 'Notification template updated successfully',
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

  const template = getMockNotificationTemplateById(tenantId, templateId);
  if (!template) {
    return NextResponse.json(
      {
        error: 'Template not found or belongs to different tenant',
        error_code: 'TEMPLATE_NOT_FOUND',
      },
      { status: 404 },
    );
  }

  // Check if template is in use (mock check - in real implementation would check notification queue)
  if (
    template.template_code === 'password_reset' ||
    template.template_code === 'email_verification'
  ) {
    return NextResponse.json(
      {
        error: 'Template is currently in use and cannot be deleted',
        error_code: 'TEMPLATE_IN_USE',
      },
      { status: 409 },
    );
  }

  const success = deleteMockNotificationTemplate(tenantId, templateId);

  if (!success) {
    return NextResponse.json(
      { error: 'Failed to delete template', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }

  return NextResponse.json({
    message: 'Notification template deleted successfully',
    template_id: templateId,
    timestamp: Math.floor(Date.now() / 1000),
    request_id: `req-${Math.random().toString(36).slice(2)}`,
  });
}
