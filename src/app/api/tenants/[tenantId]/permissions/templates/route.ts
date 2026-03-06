import { NextRequest, NextResponse } from 'next/server';
import {
  getMockPermissionTemplates,
  createMockPermissionTemplate,
  validatePermissions,
} from '@/data/mock/User/permissionTableData';

interface PermissionTemplateListItem {
  template_id: string;
  template_name: string;
  description: string;
  permission_count: number;
  created_at: number;
  created_by: string;
  updated_at: number;
  remarks?: string;
  admin_count?: number;
  permissions?: string[];
}

interface CreatePermissionTemplateRequest {
  template_name: string;
  description: string;
  permissions: string[];
  remarks?: string;
}

type SortableField = 'template_name' | 'admin_count' | 'created_at';

export async function GET(req: NextRequest, { params }: { params: Promise<{ tenantId: string }> }) {
  const { tenantId } = await params;
  const searchParams = req.nextUrl.searchParams;

  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const pageSize = Math.min(100, Math.max(1, parseInt(searchParams.get('page_size') || '20', 10)));
  const search = searchParams.get('search') || '';
  const includePermissions = searchParams.get('include_permissions') === 'true';
  const sortBy = (searchParams.get('sort_by') || 'created_at') as SortableField;
  const sortOrder = searchParams.get('sort_order') === 'asc' ? 'asc' : 'desc';

  let templates = getMockPermissionTemplates(tenantId);

  if (search.length >= 3) {
    templates = templates.filter(
      (t) =>
        t.template_name.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase()),
    );
  }

  templates.sort((a, b) => {
    let aVal: string | number;
    let bVal: string | number;

    switch (sortBy) {
      case 'template_name':
        aVal = a.template_name;
        bVal = b.template_name;
        break;
      case 'admin_count':
        aVal = a.admin_count || 0;
        bVal = b.admin_count || 0;
        break;
      case 'created_at':
      default:
        aVal = a.created_at;
        bVal = b.created_at;
        break;
    }

    if (sortOrder === 'asc') {
      return aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
    } else {
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    }
  });

  const total = templates.length;
  const paginated = templates.slice((page - 1) * pageSize, page * pageSize);

  const items: PermissionTemplateListItem[] = paginated.map((template) => {
    const item: PermissionTemplateListItem = {
      template_id: template.template_id,
      template_name: template.template_name,
      description: template.description,
      permission_count: template.permission_count,
      created_at: template.created_at,
      created_by: template.created_by,
      updated_at: template.updated_at,
      remarks: template.remarks,
      admin_count: template.admin_count,
    };

    if (includePermissions) {
      item.permissions = template.permissions;
    }

    return item;
  });

  return NextResponse.json({
    items,
    page,
    page_size: pageSize,
    total_count: total,
    total_pages: Math.ceil(total / pageSize),
    timestamp: Math.floor(Date.now() / 1000),
    request_id: `req-${Math.random().toString(36).slice(2)}`,
  });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  const { tenantId } = await params;
  const body: CreatePermissionTemplateRequest = await req.json();

  const requiredFields: (keyof CreatePermissionTemplateRequest)[] = [
    'template_name',
    'description',
    'permissions',
  ];
  for (const field of requiredFields) {
    if (!body[field]) {
      return NextResponse.json(
        { error: `Missing required field: ${field}`, error_code: 'MISSING_FIELD' },
        { status: 400 },
      );
    }
  }

  if (body.template_name.length < 3 || body.template_name.length > 50) {
    return NextResponse.json(
      {
        error: 'Template name must be between 3-50 characters',
        error_code: 'INVALID_TEMPLATE_NAME',
      },
      { status: 400 },
    );
  }

  if (body.description.length > 200) {
    return NextResponse.json(
      { error: 'Description must not exceed 200 characters', error_code: 'INVALID_DESCRIPTION' },
      { status: 400 },
    );
  }

  if (!Array.isArray(body.permissions) || body.permissions.length === 0) {
    return NextResponse.json(
      { error: 'Must include at least one permission', error_code: 'NO_PERMISSIONS' },
      { status: 400 },
    );
  }

  const validation = validatePermissions(body.permissions);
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

  const existingTemplates = getMockPermissionTemplates(tenantId);
  if (existingTemplates.some((t) => t.template_name === body.template_name)) {
    return NextResponse.json(
      { error: 'Template name already exists', error_code: 'TEMPLATE_NAME_EXISTS' },
      { status: 409 },
    );
  }

  if (body.remarks && body.remarks.length > 500) {
    return NextResponse.json(
      { error: 'Remarks must not exceed 500 characters', error_code: 'INVALID_REMARKS' },
      { status: 400 },
    );
  }

  try {
    const created = createMockPermissionTemplate(tenantId, body);

    return NextResponse.json({
      template_id: created.template_id,
      template_name: created.template_name,
      message: 'Permission template created successfully',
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
