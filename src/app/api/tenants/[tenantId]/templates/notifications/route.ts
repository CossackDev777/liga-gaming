import { NextRequest, NextResponse } from 'next/server';
import {
  getMockNotificationTemplates,
  createMockNotificationTemplate,
} from '@/data/mock/User/notificationTemplateData';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  const searchParams = req.nextUrl.searchParams;

  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('page_size') || '20', 10)));
  const language = searchParams.get('language') || undefined;
  const channel = searchParams.get('channel') || undefined;
  const templateCode = searchParams.get('template_code') || undefined;
  const isActive = searchParams.get('is_active')
    ? searchParams.get('is_active') === 'true'
    : undefined;
  const query = searchParams.get('query') || '';
  const category = searchParams.get('category') || undefined;

  let templates = getMockNotificationTemplates(tenantId);

  // Apply filters
  if (language) {
    templates = templates.filter((t) => t.language === language);
  }

  if (channel && ['email', 'sms', 'push'].includes(channel)) {
    templates = templates.filter((t) => t.channel === channel);
  }

  if (templateCode) {
    templates = templates.filter((t) => t.template_code === templateCode);
  }

  if (isActive !== undefined) {
    templates = templates.filter((t) => t.is_active === isActive);
  }

  if (category && ['authentication', 'security', 'profile', 'access'].includes(category)) {
    templates = templates.filter((t) => t.category === category);
  }

  // Apply search query (minimum 3 characters as per docs)
  if (query && query.length >= 3) {
    const searchLower = query.toLowerCase();
    templates = templates.filter((t) => {
      const templateCodeMatch = t.template_code.toLowerCase().includes(searchLower);
      const subjectMatch = t.subject ? t.subject.toLowerCase().includes(searchLower) : false;
      const contentMatch = t.content.toLowerCase().includes(searchLower);

      // Search in variables (keys and descriptions)
      const variablesMatch = Object.entries(t.variables).some(
        ([key, description]) =>
          key.toLowerCase().includes(searchLower) ||
          description.toLowerCase().includes(searchLower),
      );

      return templateCodeMatch || subjectMatch || contentMatch || variablesMatch;
    });

    // Sort by relevance when search is used (templates with more matches rank higher)
    templates.sort((a, b) => {
      const getMatchCount = (template: typeof a) => {
        let count = 0;
        if (template.template_code.toLowerCase().includes(searchLower)) count++;
        if (template.subject && template.subject.toLowerCase().includes(searchLower)) count++;
        if (template.content.toLowerCase().includes(searchLower)) count++;

        Object.entries(template.variables).forEach(([key, description]) => {
          if (key.toLowerCase().includes(searchLower)) count++;
          if (description.toLowerCase().includes(searchLower)) count++;
        });

        return count;
      };

      return getMatchCount(b) - getMatchCount(a);
    });
  } else {
    // Sort by created_at descending when no search
    templates.sort((a, b) => b.created_at - a.created_at);
  }

  const total = templates.length;
  const paginated = templates.slice((page - 1) * pageSize, page * pageSize);

  return NextResponse.json(
    {
      templates: paginated,
      page,
      page_size: pageSize,
      total_count: total,
      total_pages: Math.ceil(total / pageSize),
      timestamp: Math.floor(Date.now() / 1000),
      request_id: `req-${Math.random().toString(36).slice(2)}`,
    },
    {
      headers: {
        'Cache-Control': 'private, max-age=300',
        Vary: 'Accept-Encoding, X-Tenant-ID',
      },
    },
  );
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  const { tenantId } = await params;
  const body = await req.json();

  // Validate required fields
  const requiredFields = ['template_code', 'language', 'channel', 'content', 'variables'];
  for (const field of requiredFields) {
    if (!body[field]) {
      return NextResponse.json(
        { error: `Missing required field: ${field}`, error_code: 'INVALID_PARAMETERS' },
        { status: 400 },
      );
    }
  }

  // Validate template_code format (alphanumeric + underscore)
  if (!/^[a-zA-Z0-9_]+$/.test(body.template_code) || body.template_code.length > 50) {
    return NextResponse.json(
      {
        error: 'Template code must be alphanumeric with underscores only, max 50 characters',
        error_code: 'INVALID_PARAMETERS',
      },
      { status: 400 },
    );
  }

  // Validate language (ISO 639-1)
  if (!/^[a-z]{2}$/.test(body.language)) {
    return NextResponse.json(
      { error: 'Language must be a valid ISO 639-1 code', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  // Validate channel
  if (!['email', 'sms', 'push'].includes(body.channel)) {
    return NextResponse.json(
      { error: 'Channel must be email, sms, or push', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  // Validate subject is required for email
  if (body.channel === 'email' && !body.subject) {
    return NextResponse.json(
      { error: 'Subject is required for email templates', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  // Validate content length
  if (body.content.length > 10000) {
    return NextResponse.json(
      { error: 'Content must not exceed 10000 characters', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  // Validate subject length
  if (body.subject && body.subject.length > 200) {
    return NextResponse.json(
      { error: 'Subject must not exceed 200 characters', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  // Validate variables object
  if (typeof body.variables !== 'object' || Array.isArray(body.variables)) {
    return NextResponse.json(
      { error: 'Variables must be an object', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  if (Object.keys(body.variables).length > 20) {
    return NextResponse.json(
      { error: 'Maximum 20 variables allowed', error_code: 'INVALID_PARAMETERS' },
      { status: 400 },
    );
  }

  // Extract variables from content using regex
  const variablePattern = /\{\{(\w+)\}\}/g;
  const contentVariables = new Set<string>();
  let match;
  while ((match = variablePattern.exec(body.content)) !== null) {
    contentVariables.add(match[1]);
  }

  // Validate all variables in content are defined
  for (const variable of contentVariables) {
    if (!body.variables[variable]) {
      return NextResponse.json(
        {
          error: `Variable "${variable}" used in content but not defined in variables object`,
          error_code: 'INVALID_VARIABLES',
        },
        { status: 400 },
      );
    }
  }

  // Check for template_code uniqueness within tenant/language/channel combination
  const existingTemplates = getMockNotificationTemplates(tenantId);
  const duplicateExists = existingTemplates.some(
    (t) =>
      t.template_code === body.template_code &&
      t.language === body.language &&
      t.channel === body.channel &&
      t.is_active,
  );

  if (duplicateExists) {
    return NextResponse.json(
      {
        error: 'Template code already exists for this language and channel combination',
        error_code: 'TEMPLATE_CODE_EXISTS',
      },
      { status: 409 },
    );
  }

  try {
    const created = createMockNotificationTemplate(tenantId, body);

    return NextResponse.json({
      template_id: created.template_id,
      template_code: created.template_code,
      message: 'Notification template created successfully',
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
