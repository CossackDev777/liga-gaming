import {
  getMockNotificationTemplates,
  createMockNotificationTemplate,
  paymentEventTypes,
} from '@/data/mock/Payment/notificationPaymentData';
import { NextRequest, NextResponse } from 'next/server';

interface CreateTemplateRequest {
  template_code: string;
  template_name: string;
  event_type: string;
  channel: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  language: string;
  subject?: string;
  content: string;
  variables: string[];
  is_active?: boolean;
  priority?: number;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  const searchParams = req.nextUrl.searchParams;

  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('page_size') || '20');
  const eventTypeFilter = searchParams.get('event_type');
  const channelFilter = searchParams.get('channel');
  const languageFilter = searchParams.get('language');
  const isActiveFilter = searchParams.get('is_active');
  const searchQuery = searchParams.get('search');

  try {
    if (page < 1) {
      return NextResponse.json(
        { error: 'Page must be greater than 0', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    if (pageSize < 1 || pageSize > 50) {
      return NextResponse.json(
        { error: 'Page size must be between 1 and 50', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Get templates
    let templates = getMockNotificationTemplates(tenantId);

    // Validate event type filter
    if (eventTypeFilter) {
      const validEventTypes = paymentEventTypes.map((et) => et.event_type);
      if (!validEventTypes.includes(eventTypeFilter)) {
        return NextResponse.json(
          { error: 'Invalid event type', error_code: 'INVALID_PARAMETERS' },
          { status: 400 },
        );
      }
    }

    // Validate channel filter
    if (channelFilter && !['EMAIL', 'SMS', 'PUSH', 'IN_APP'].includes(channelFilter)) {
      return NextResponse.json(
        {
          error: 'Invalid channel. Must be EMAIL, SMS, PUSH, or IN_APP',
          error_code: 'INVALID_PARAMETERS',
        },
        { status: 400 },
      );
    }

    // Validate language filter (basic ISO format check)
    if (languageFilter && !/^[a-z]{2}(-[A-Z]{2})?$/.test(languageFilter)) {
      return NextResponse.json(
        { error: 'Invalid language code format', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate search query
    if (searchQuery && searchQuery.length < 3) {
      return NextResponse.json(
        { error: 'Search query must be at least 3 characters', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Apply filters
    if (eventTypeFilter) {
      templates = templates.filter((template) => template.event_type === eventTypeFilter);
    }

    if (channelFilter) {
      templates = templates.filter((template) => template.channel === channelFilter);
    }

    if (languageFilter) {
      templates = templates.filter((template) => template.language === languageFilter);
    }

    if (isActiveFilter !== null) {
      const isActive = isActiveFilter === 'true';
      templates = templates.filter((template) => template.is_active === isActive);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      templates = templates.filter(
        (template) =>
          template.template_name.toLowerCase().includes(query) ||
          template.template_code.toLowerCase().includes(query) ||
          template.content.toLowerCase().includes(query),
      );
    }

    // Sort templates by priority, then by name
    templates.sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      return a.template_name.localeCompare(b.template_name);
    });

    // Apply pagination
    const totalCount = templates.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedTemplates = templates.slice(startIndex, endIndex);

    const response = {
      notifications: paginatedTemplates,
      page,
      page_size: pageSize,
      total_count: totalCount,
      total_pages: totalPages,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching notification templates:', error);
    return NextResponse.json(
      { error: 'Server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  const { tenantId } = await params;

  try {
    const body: CreateTemplateRequest = await req.json();
    const {
      template_code,
      template_name,
      event_type,
      channel,
      language,
      subject,
      content,
      variables,
      is_active = true,
      priority = 10,
    } = body;

    // Validate required fields
    if (
      !template_code ||
      !template_name ||
      !event_type ||
      !channel ||
      !language ||
      !content ||
      !variables
    ) {
      return NextResponse.json(
        { error: 'Missing required fields', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate template code format
    if (
      !/^[A-Z0-9_]+$/.test(template_code) ||
      template_code.length < 10 ||
      template_code.length > 100
    ) {
      return NextResponse.json(
        {
          error:
            'Template code must be 10-100 characters, uppercase alphanumeric and underscore only',
          error_code: 'INVALID_PARAMETERS',
        },
        { status: 400 },
      );
    }

    // Validate event type
    const validEventTypes = paymentEventTypes.map((et) => et.event_type);
    if (!validEventTypes.includes(event_type)) {
      return NextResponse.json(
        { error: 'Invalid event type', error_code: 'INVALID_EVENT_TYPE' },
        { status: 400 },
      );
    }

    // Validate channel
    if (!['EMAIL', 'SMS', 'PUSH', 'IN_APP'].includes(channel)) {
      return NextResponse.json(
        {
          error: 'Invalid channel. Must be EMAIL, SMS, PUSH, or IN_APP',
          error_code: 'INVALID_PARAMETERS',
        },
        { status: 400 },
      );
    }

    // Validate language format
    if (!/^[a-z]{2}(-[A-Z]{2})?$/.test(language)) {
      return NextResponse.json(
        { error: 'Invalid language code format', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate subject for EMAIL channel
    if (channel === 'EMAIL' && (!subject || subject.trim().length === 0)) {
      return NextResponse.json(
        { error: 'Subject is required for EMAIL channel', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate content length
    if (content.length > 10000) {
      return NextResponse.json(
        { error: 'Content cannot exceed 10000 characters', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate variables array
    if (!Array.isArray(variables) || variables.length === 0) {
      return NextResponse.json(
        { error: 'Variables must be a non-empty array', error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }

    // Validate template content variables
    const contentVariables =
      content.match(/\{\{(\w+)\}\}/g)?.map((v: string) => v.slice(2, -2)) || [];
    const subjectVariables = subject
      ? subject.match(/\{\{(\w+)\}\}/g)?.map((v: string) => v.slice(2, -2)) || []
      : [];
    const allContentVariables = [...new Set([...contentVariables, ...subjectVariables])];

    // Check if all variables in content are defined in variables array
    const missingVariables = allContentVariables.filter((v: string) => !variables.includes(v));
    if (missingVariables.length > 0) {
      return NextResponse.json(
        {
          error: `Template contains undefined variables: ${missingVariables.join(', ')}`,
          error_code: 'INVALID_TEMPLATE_SYNTAX',
        },
        { status: 400 },
      );
    }

    // Check for duplicate template code
    const existingTemplates = getMockNotificationTemplates(tenantId);
    const duplicateTemplate = existingTemplates.find(
      (t) => t.template_code === template_code && t.is_active,
    );
    if (duplicateTemplate) {
      return NextResponse.json(
        { error: 'Template code already exists', error_code: 'TEMPLATE_CODE_EXISTS' },
        { status: 400 },
      );
    }

    // Create the template
    const newTemplate = createMockNotificationTemplate(tenantId, {
      template_code,
      template_name,
      event_type,
      channel,
      language,
      subject,
      content,
      variables,
      is_active,
      priority,
    });

    const response = {
      template_id: newTemplate.template_id,
      template_code: newTemplate.template_code,
      created_at: newTemplate.created_at,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error creating notification template:', error);
    return NextResponse.json(
      { error: 'Server error', error_code: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}
