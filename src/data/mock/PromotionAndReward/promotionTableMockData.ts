import { v4 as uuid } from 'uuid';
import { PromotionApi, PromotionStatusType } from '@/types/promotionManagementTypes';

declare global {
    var mockPromotionsGlobal: PromotionApi[];
}

if (!globalThis.mockPromotionsGlobal) {
    globalThis.mockPromotionsGlobal = [];
}

const dateNow = () => Math.floor(Date.now() / 1000);

export const getMockPromotions = (_tenantId: string): PromotionApi[] => {
    const now = dateNow();

    const statuses: PromotionStatusType[] = ['ACTIVE', 'INACTIVE', 'DRAFT', 'EXPIRED'];
    const allCategories = ['CASINO', 'SLOT', 'SPORTS', 'ALL GAMES'];

    const getRandomCategories = (index: number): string[] => {
        const numCategories = (index % 3) + 1;
        const shuffled = [...allCategories].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, numCategories);
    };

    return Array.from({ length: 22 }, (_, i) => {
        const status = statuses[i % statuses.length];

        return {
            promotion_id: `promo-${uuid()}`,
            position: String(i + 1),
            name: `Promotion ${i + 1}`,
            description: `Get amazing rewards with promotion ${i + 1}`,
            categories: getRandomCategories(i),
            status,
            start_date: now + i * 86400,
            end_date: now + (i + 30) * 86400,
            created_at: now - (22 - i) * 86400,
            updated_at: now - (22 - i) * 43200,
        };
    });
};
