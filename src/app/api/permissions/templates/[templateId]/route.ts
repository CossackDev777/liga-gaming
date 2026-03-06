import { NextRequest, NextResponse } from 'next/server';
import {
    getMockPermissionTemplateById,
    updateMockPermissionTemplate,
    deleteMockPermissionTemplate,
    validatePermissions,
    getMockPermissionTemplates,
} from '@/data/mock/User/permissionTemplateTableData';

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ templateId: string }> },
) {
    const { templateId } = await params;

    const response = {
        template_id: templateId,
        template_name: 'Updating Template Name',
        description: 'Template for customer support team with limited access',
        categories: [
            {
                category: 'user_management',
                features: [
                    {
                        feature_id: 'feature_id',
                        feature_code: 'user_profile',
                        feature_name: 'User Profile Management',
                        is_allowed: true,
                        permission_keys: ['user_profile:read', 'user_profile:update'],
                    },
                    {
                        feature_id: 'feature_id_1',
                        feature_code: 'user_list',
                        feature_name: 'User List & Search',
                        is_allowed: true,
                        permission_keys: ['user_list:read'],
                    },
                    {
                        feature_id: 'feature_id_2',
                        feature_code: 'user_verification',
                        feature_name: 'User Verification',
                        is_allowed: false,
                        permission_keys: ['user_verification:read', 'user_verification:update'],
                    },
                    {
                        feature_id: 'feature_id_3',
                        feature_code: 'user_suspension',
                        feature_name: 'User Suspension',
                        is_allowed: true,
                        permission_keys: ['user_suspension:read', 'user_suspension:update'],
                    },
                ],
            },
            {
                category: 'audit_reporting',
                features: [
                    {
                        feature_id: 'feature_id_4',
                        feature_code: 'audit_logs',
                        feature_name: 'Audit Logs',
                        is_allowed: true,
                        permission_keys: ['audit_logs:read'],
                    },
                ],
            },
        ],
        created_at: 1763507410,
        created_by: 'admin_id',
        updated_at: 1763507410,
        updated_by: '',
    };

    return NextResponse.json(response);
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ templateId: string }> },
) {
    const { templateId } = await params;
    const updates = await req.json();

    const existingTemplate = getMockPermissionTemplateById(templateId);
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

        const existingTemplates = getMockPermissionTemplates();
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
            {
                error: 'Description must not exceed 200 characters',
                error_code: 'INVALID_DESCRIPTION',
            },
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
        const updated = updateMockPermissionTemplate(templateId, updates);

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
    { params }: { params: Promise<{ templateId: string }> },
) {
    const { templateId } = await params;
    const searchParams = req.nextUrl.searchParams;
    console.log(searchParams);

    const template = getMockPermissionTemplateById(templateId);

    if (!template) {
        return NextResponse.json(
            { error: 'Permission template not found', error_code: 'TEMPLATE_NOT_FOUND' },
            { status: 404 },
        );
    }

    const success = deleteMockPermissionTemplate(templateId);

    if (!success) {
        return NextResponse.json(
            { error: 'Failed to delete permission template', error_code: 'INTERNAL_ERROR' },
            { status: 500 },
        );
    }

    return NextResponse.json({
        template_id: templateId,
        template_name: template.template_name,
        message: `Permission template deleted successfully.`,
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).slice(2)}`,
    });
}
