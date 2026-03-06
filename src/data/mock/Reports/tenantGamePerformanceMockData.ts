import { BaseFilterState } from '@/components/Sheet/FilterWrapper';

export interface TenantGamePerformance {
    report_date: string;
    game_name: string;
    provider_name: string;
    game_category: string;
    currency: string;
    total_bet_count: number;
    total_bet_amount: number;
    total_pending_bet_amount: number;
    total_win_amount: number;
    actual_rtp: number;
    total_ggr: number;
}

export interface GamePerformanceFilterState extends BaseFilterState {
    gameName?: string;
    gameCategory?: string;
    providerName?: string;
    startDate?: number;
    endDate?: number;
}

export const tenantGamePerformanceMockData: TenantGamePerformance[] = [
    {
        report_date: '2025-12-01',
        game_name: 'Mega Slots',
        provider_name: 'PlayTech',
        game_category: 'Slots',
        currency: 'USD',
        total_bet_count: 1200,
        total_bet_amount: 25000,
        total_pending_bet_amount: 1500,
        total_win_amount: 22000,
        actual_rtp: 88.0,
        total_ggr: 3000,
    },
    {
        report_date: '2025-12-01',
        game_name: 'Roulette Pro',
        provider_name: 'Evolution',
        game_category: 'Table Games',
        currency: 'EUR',
        total_bet_count: 540,
        total_bet_amount: 18000,
        total_pending_bet_amount: 800,
        total_win_amount: 16500,
        actual_rtp: 91.7,
        total_ggr: 1500,
    },
    {
        report_date: '2025-12-02',
        game_name: 'Blackjack Classic',
        provider_name: 'NetEnt',
        game_category: 'Card Games',
        currency: 'USD',
        total_bet_count: 760,
        total_bet_amount: 19500,
        total_pending_bet_amount: 600,
        total_win_amount: 18200,
        actual_rtp: 93.3,
        total_ggr: 1300,
    },
];
