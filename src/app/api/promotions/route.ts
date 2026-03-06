import { NextRequest, NextResponse } from 'next/server';
import {
    PromotionApi,
    PromotionStatusType,
    SortByField,
    CreatePromotionRequest,
    CreatePromotionResponse,
    PromotionContentResponse,
    BonusConfigResponse,
    TypeSpecificConfig,
    GameEligibilityResponse,
    TargetAudienceResponse,
} from '@/types/promotionManagementTypes';

import { getMockPromotions } from '@/data/mock/PromotionAndReward/promotionTableMockData';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const tenantId = searchParams.get('tenant_id') || '';
        const page = Number(searchParams.get('page') || 1);
        const pageSize = Math.min(Number(searchParams.get('page_size') || 20), 100);
        const statusParam = searchParams.get('status');
        const statuses = statusParam ? (statusParam.split(',') as PromotionStatusType[]) : [];
        const category = searchParams.get('category') || '';
        const start_date_from = searchParams.get('start_date_from')
            ? Number(searchParams.get('start_date_from'))
            : null;
        const start_date_to = searchParams.get('start_date_to')
            ? Number(searchParams.get('start_date_to'))
            : null;
        const search = searchParams.get('search')?.toLowerCase() || '';
        const sort_by = (searchParams.get('sort_by') || 'created_at') as SortByField;
        const sort_order = (searchParams.get('sort_order') || 'desc') as 'asc' | 'desc';

        let promotions: PromotionApi[] = getMockPromotions(tenantId);

        if (!promotions) {
            return NextResponse.json({ error: 'Promotions are not found' }, { status: 404 });
        }

        // Apply filters
        promotions = promotions.filter((promo: PromotionApi) => {
            const matchesStatus = statuses.length === 0 || statuses.includes(promo.status);
            const matchesCategory = !category || promo.categories.includes(category);
            const matchesStartDateFrom = !start_date_from || promo.start_date >= start_date_from;
            const matchesStartDateTo = !start_date_to || promo.start_date <= start_date_to;
            const matchesSearch =
                !search ||
                promo.name.toLowerCase().includes(search) ||
                promo.description.toLowerCase().includes(search);

            return (
                matchesStatus &&
                matchesCategory &&
                matchesStartDateFrom &&
                matchesStartDateTo &&
                matchesSearch
            );
        });

        // Apply sorting
        promotions.sort((a, b) => {
            const aVal = a[sort_by as keyof PromotionApi];
            const bVal = b[sort_by as keyof PromotionApi];

            if (typeof aVal === 'number' && typeof bVal === 'number') {
                return sort_order === 'desc' ? bVal - aVal : aVal - bVal;
            }

            const aStr = String(aVal).toLowerCase();
            const bStr = String(bVal).toLowerCase();
            return sort_order === 'desc' ? bStr.localeCompare(aStr) : aStr.localeCompare(bStr);
        });

        // Pagination
        const total_count = promotions.length;
        const total_pages = Math.ceil(total_count / pageSize);
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        const paginated = promotions.slice(start, end);

        return NextResponse.json({
            data: paginated,
            pagination: {
                total_count,
                page,
                page_size: pageSize,
                total_pages,
                has_next_page: page < total_pages,
                has_previous_page: page > 1,
            },
        });
    } catch (e) {
        return NextResponse.json({ error: e }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const body: CreatePromotionRequest = await request.json();

        // Generate mock IDs and timestamps
        const promotion_id = crypto.randomUUID();
        const created_at = new Date().toISOString();
        const updated_at = created_at;
        const timestamp = Date.now();
        const created_by = 'mock-user-uuid';

        // Process contents with content_id
        const contents: PromotionContentResponse[] = body.contents.map((content) => ({
            content_id: crypto.randomUUID(),
            created_at: timestamp,
            updated_at: timestamp,
            ...content,
        }));

        // Process bonus_config
        let type_specific_configs: TypeSpecificConfig[] = [];
        if (body.bonus_config.percentage_configs) {
            type_specific_configs = body.bonus_config.percentage_configs.map((config) => ({
                config_id: crypto.randomUUID(),
                ...config,
            }));
        } else if (body.bonus_config.fixed_configs) {
            type_specific_configs = body.bonus_config.fixed_configs.map((config) => ({
                config_id: crypto.randomUUID(),
                ...config,
            }));
        } else if (body.bonus_config.tier_configs) {
            type_specific_configs = body.bonus_config.tier_configs.map((config) => ({
                config_id: crypto.randomUUID(),
                ...config,
            }));
        }

        const bonus_config: BonusConfigResponse = {
            bonus_id: crypto.randomUUID(),
            bonus_structure_type: body.bonus_config.bonus_structure_type,
            turnover_multiplier: body.bonus_config.turnover_multiplier,
            expiry_days: body.bonus_config.expiry_days,
            apply_to_deposit: body.bonus_config.apply_to_deposit,
            type_specific_configs,
        };

        // Process game_eligibility
        const game_eligibility: GameEligibilityResponse[] = body.game_eligibility.map(
            (eligibility) => ({
                eligibility_id: eligibility.eligibility_id || crypto.randomUUID(),
                ...eligibility,
            }),
        );

        // Process target_audience
        const target_audience: TargetAudienceResponse = {
            audience_id: crypto.randomUUID(),
            ...body.target_audience,
        };

        // Construct response
        const response: CreatePromotionResponse = {
            promotion_id,
            tenant_id: body.tenant_id,
            code: body.code,
            title: body.title,
            description: body.description,
            promotion_type: body.promotion_type,
            banner_position: body.banner_position,
            start_date: body.start_date,
            end_date: body.end_date,
            status: body.status,
            categories: body.categories,
            display_order: body.display_order,
            created_at,
            updated_at,
            created_by,
            timestamp,
            contents,
            bonus_config,
            game_eligibility,
            target_audience,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error in POST /promotions:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
