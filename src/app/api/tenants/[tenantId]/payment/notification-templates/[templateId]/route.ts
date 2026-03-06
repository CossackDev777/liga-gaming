import {
  getMockNotificationTemplate,
  updateMockNotificationTemplate,
  deleteMockNotificationTemplate,
} from '@/data/mock/Payment/notificationPaymentData';
import { NextRequest, NextResponse } from 'next/server';

interface UpdateTemplateRequest {
  template_name?: string;
  subject?: string;
  content?: string;
  variables?: string[];
  is_active?: boolean;
  priority?: number;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; templateId: string }> },
) {
  const { tenantId, templateId } = await params;

  try {
    const template = getMockNotificationTemplate(tenantId, templateId);

    if (!template) {
      return NextResponse.json(
        { error: 'Template not found', error_code: 'TEMPLATE_NOT_FOUND' },
        { status: 404 },
      );
    }

    const response = {
      ...template,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching notification template:', error);
    return NextResponse.json(
      { error: 'Server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; templateId: string }> },
) {
  const { tenantId, templateId } = await params;

  try {
    const body: UpdateTemplateRequest = await req.json();
    const { template_name, subject, content, variables, is_active, priority } = body;

    // Check if template exists
    const existingTemplate = getMockNotificationTemplate(tenantId, templateId);
    if (!existingTemplate) {
      return NextResponse.json(
        { error: 'Template not found', error_code: 'TEMPLATE_NOT_FOUND' },
        { status: 404 },
      );
    }

    // Validate at least one field is being updated
    if (
      !template_name &&
      !subject &&
      !content &&
      !variables &&
      is_active === undefined &&
      !priority
    ) {
      return NextResponse.json(
        { error: 'At least one field must be updated', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate template name length
    if (template_name && template_name.length > 200) {
      return NextResponse.json(
        { error: 'Template name cannot exceed 200 characters', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate subject length and requirement for EMAIL
    if (subject !== undefined) {
      if (existingTemplate.channel === 'EMAIL' && (!subject || subject.trim().length === 0)) {
        return NextResponse.json(
          { error: 'Subject cannot be empty for EMAIL channel', error_code: 'INVALID_PARAMETERS' },
          { status: 400 },
        );
      }
      if (subject && subject.length > 200) {
        return NextResponse.json(
          { error: 'Subject cannot exceed 200 characters', error_code: 'INVALID_PARAMETERS' },
          { status: 400 },
        );
      }
    }

    // Validate content length
    if (content && content.length > 10000) {
      return NextResponse.json(
        { error: 'Content cannot exceed 10000 characters', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate variables and content match
    if (content || variables) {
      const finalContent = content || existingTemplate.content;
      const finalVariables = variables || existingTemplate.variables;
      const finalSubject = subject !== undefined ? subject : existingTemplate.subject;

      // Extract variables from content and subject
      const contentVariables =
        finalContent.match(/\{\{(\w+)\}\}/g)?.map((v: string) => v.slice(2, -2)) || [];
      const subjectVariables = finalSubject
        ? finalSubject.match(/\{\{(\w+)\}\}/g)?.map((v: string) => v.slice(2, -2)) || []
        : [];
      const allContentVariables = [...new Set([...contentVariables, ...subjectVariables])];

      // Check if all variables in content are defined in variables array
      const missingVariables = allContentVariables.filter(
        (v: string) => !finalVariables.includes(v),
      );
      if (missingVariables.length > 0) {
        return NextResponse.json(
          {
            error: `Template contains undefined variables: ${missingVariables.join(', ')}`,
            error_code: 'VARIABLE_MISMATCH',
          },
          { status: 400 },
        );
      }
    }

    // Validate priority range
    if (priority !== undefined && (priority < 1 || priority > 100)) {
      return NextResponse.json(
        { error: 'Priority must be between 1 and 100', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Update the template
    const updateData: Partial<UpdateTemplateRequest> = {};
    if (template_name !== undefined) updateData.template_name = template_name;
    if (subject !== undefined) updateData.subject = subject;
    if (content !== undefined) updateData.content = content;
    if (variables !== undefined) updateData.variables = variables;
    if (is_active !== undefined) updateData.is_active = is_active;
    if (priority !== undefined) updateData.priority = priority;

    const success = updateMockNotificationTemplate(tenantId, templateId, updateData);

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to update template', error_code: 'INTERNAL_ERROR' },
        { status: 500 },
      );
    }

    const response = {
      message: 'Template updated successfully',
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating notification template:', error);
    return NextResponse.json(
      { error: 'Server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string; templateId: string }> },
) {
  const { tenantId, templateId } = await params;

  try {
    // Check if template exists
    const existingTemplate = getMockNotificationTemplate(tenantId, templateId);
    if (!existingTemplate) {
      return NextResponse.json(
        { error: 'Template not found', error_code: 'TEMPLATE_NOT_FOUND' },
        { status: 404 },
      );
    }

    // Check if template is already deleted (inactive)
    if (!existingTemplate.is_active) {
      return NextResponse.json(
        { error: 'Template is already deleted', error_code: 'TEMPLATE_NOT_FOUND' },
        { status: 404 },
      );
    }

    // Simulate checking if this is the last template for event/channel/language
    // In a real implementation, you would query the database for other active templates
    // For this mock, we'll allow deletion unless it's a specific template

    // Soft delete the template
    const success = deleteMockNotificationTemplate(tenantId, templateId);

    if (!success) {
      return NextResponse.json(
        { error: 'Failed to delete template', error_code: 'INTERNAL_ERROR' },
        { status: 500 },
      );
    }

    const response = {
      message: 'Template deleted successfully',
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting notification template:', error);
    return NextResponse.json(
      { error: 'Server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
