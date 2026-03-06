import { NextRequest, NextResponse } from 'next/server';
import { GetPromotionBanners } from '@/types/promotionManagementTypes';

export async function GET(request: NextRequest): Promise<NextResponse<GetPromotionBanners[]>> {
    const searchParams = request.nextUrl.searchParams;
    const promotionId = searchParams.get('promotion_id');

    if (!promotionId) {
        return NextResponse.json({ error: 'promotion_id is required' } as never, { status: 400 });
    }

    // Mock response data with multiple language versions
    const mockData: GetPromotionBanners[] = [
        {
            name: 'Welcome Bonus 100%',
            short_description: 'Get 100% bonus on your first deposit',
            language: 'en',
            banner_image_url: 'https://placehold.co/214x100/10B981/white?text=EN+Banner',
        },
        {
            name: 'โบนัสต้อนรับ 100%',
            short_description: 'รับโบนัส 100% สำหรับการฝากครั้งแรกของคุณ',
            language: 'th',
            banner_image_url: 'https://placehold.co/214x100/10B981/white?text=TH+Banner',
        },
        {
            name: '欢迎奖金 100%',
            short_description: '首次存款即可获得 100% 奖金',
            language: 'zh',
            banner_image_url: 'https://placehold.co/214x100/10B981/white?text=ZH+Banner',
        },
    ];

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    return NextResponse.json(mockData);
}
