import { NextRequest, NextResponse } from 'next/server';
import { GetPromotionDetailResponse } from '@/types/promotionManagementTypes';

export async function GET(
    _request: NextRequest,
    { params: _params }: { params: { id: string } },
): Promise<NextResponse<GetPromotionDetailResponse>> {
    // Mock response data
    const mockData: GetPromotionDetailResponse = {
        promotion_id: 'promo-uuid-12345',
        name: 'Unbranded Ceramic Towels Promotion',
        code: 'WELCOME100',
        promotion_type: 'DEPOSIT_BONUS',
        description: 'Join us today and double your first deposit!',
        banner_position: 'TOP',
        start_date: 1704067200,
        end_date: 1735689600,
        categories: ['SLOT', 'CASINO'],
        contents: [
            {
                content_id: 'content-uuid-001',
                language_code: 'en',
                name: 'Welcome Bonus 100%',
                short_description: 'Get 100% bonus on your first deposit',
                full_description: 'New players receive 100% match bonus up to $500...',
                terms_and_conditions:
                    '<p><strong>Eligibility:</strong> This promotion is available to newly registered users only and is limited to one account per person, household, or IP address.</p><p><strong>Promotion Details:</strong> Users must make a minimum first deposit of $10 to qualify. The bonus is 100% of the first deposit, up to a maximum of $100.</p><p><strong>Wagering Requirement:</strong> The bonus is subject to a 10x wagering requirement before it can be withdrawn.</p>',
                banner_image_url: 'https://placehold.co/300x100?text=Banner-EN',
                thumbnail_image_url: 'https://placehold.co/300x100?text=Thumbnail-EN',
                created_at: 1704067200,
                updated_at: 1704067200,
            },
            {
                content_id: 'content-uuid-002',
                language_code: 'zh',
                name: '欢迎奖金100%',
                short_description: '首次存款可获100%奖金',
                full_description: '新玩家首次存款可获100%配对奖金...',
                terms_and_conditions:
                    '<p><strong>资格:</strong> 此促销活动仅适用于新注册用户，每人、每户或每个IP地址仅限一个账户。</p><p><strong>促销详情:</strong> 用户必须首次存款至少$10才能获得资格。奖金为首次存款的100%，最高$100。</p><p><strong>投注要求:</strong> 奖金需要满足10倍投注要求才能提现。</p>',
                banner_image_url: 'https://placehold.co/300x100?text=Banner-ZH',
                thumbnail_image_url: 'https://placehold.co/300x100?text=Thumbnail-ZH',
                created_at: 1704067200,
                updated_at: 1704153600,
            },
        ],
    };

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    return NextResponse.json(mockData);
}
