import { NextRequest, NextResponse } from 'next/server';
import { GetPromotionBonusDetailsResponse } from '@/types/promotionManagementTypes';

export async function GET(
    _request: NextRequest,
    { params: _params }: { params: { id: string } },
): Promise<NextResponse<GetPromotionBonusDetailsResponse>> {
    // Mock response data with different bonus types

    // Example 1: Percentage bonus type
    const percentageMockData: GetPromotionBonusDetailsResponse = {
        bonus_id: '004678ea-32b9-4716-b918-043fabd65ae1',
        bonus_structure_type: 'PERCENTAGE',
        config: {
            bonus_type: 'PERCENTAGE',
            bonus_percentage: '83.00',
            turnover_multiplier: '13.00',
            expiry_days: 20,
            apply_to_deposit: 'FIRST_DEPOSIT_ONLY',
            max_claim_count: 5,
            currency_limits: [
                {
                    currency_code: 'EUR',
                    min_deposit: '21.00',
                    is_active: true,
                    max_bonus_amount: '192.00',
                    max_deposit: '1550.00',
                },
                {
                    currency_code: 'USD',
                    min_deposit: '25.00',
                    is_active: true,
                    max_bonus_amount: '200.00',
                    max_deposit: '1600.00',
                },
            ],
        },
    };

    // Example 2: Fixed bonus type
    // const fixedMockData: GetPromotionBonusDetailsResponse = {
    //     bonus_id: '021e4919-8bdc-4daf-ae07-a5d6858ee5af',
    //     bonus_structure_type: 'FIXED',
    //     config: {
    //         bonus_type: 'FIXED',
    //         turnover_multiplier: '28.00',
    //         expiry_days: 40,
    //         apply_to_deposit: 'ALL_DEPOSITS',
    //         max_claim_count: 7,
    //         currency_limits: [
    //             {
    //                 currency_code: 'EUR',
    //                 min_deposit: '23.00',
    //                 is_active: true,
    //                 bonus_amount: '474.00',
    //             },
    //             {
    //                 currency_code: 'USD',
    //                 min_deposit: '25.00',
    //                 is_active: false,
    //                 bonus_amount: '500.00',
    //             },
    //         ],
    //     },
    // };

    // Example 3: Tier bonus type with percentage method
    // const tierPercentageMockData: GetPromotionBonusDetailsResponse = {
    //     bonus_id: '054d2c79-5503-4b2c-80cf-1ffc749d8669',
    //     bonus_structure_type: 'TIER',
    //     config: {
    //         bonus_type: 'TIER',
    //         expiry_days: 72,
    //         apply_to_deposit: 'FIRST_DEPOSIT_ONLY',
    //         bonus_method: 'PERCENTAGE',
    //         max_claim_count: 6,
    //         tier_levels: [
    //             {
    //                 currency_code: 'GBP',
    //                 tier_level: 1,
    //                 min_deposit: '10.00',
    //                 max_deposit: '100.00',
    //                 bonus_percentage: '85.00',
    //                 is_active: true,
    //             },
    //             {
    //                 currency_code: 'GBP',
    //                 tier_level: 2,
    //                 min_deposit: '101.00',
    //                 max_deposit: '500.00',
    //                 bonus_percentage: '100.00',
    //                 is_active: true,
    //             },
    //             {
    //                 currency_code: 'USD',
    //                 tier_level: 1,
    //                 min_deposit: '15.00',
    //                 max_deposit: '150.00',
    //                 bonus_percentage: '85.00',
    //                 is_active: false,
    //             },
    //         ],
    //     },
    // };

    // Example 4: Tier bonus type with fixed method
    // const tierFixedMockData: GetPromotionBonusDetailsResponse = {
    //     bonus_id: '054d2c79-5503-4b2c-80cf-1ffc749d8670',
    //     bonus_structure_type: 'TIER',
    //     config: {
    //         bonus_type: 'TIER',
    //         expiry_days: 72,
    //         apply_to_deposit: 'FIRST_DEPOSIT_ONLY',
    //         bonus_method: 'FIXED',
    //         max_claim_count: 6,
    //         tier_levels: [
    //             {
    //                 currency_code: 'GBP',
    //                 tier_level: 1,
    //                 min_deposit: '10.00',
    //                 max_deposit: '100.00',
    //                 bonus_amount: '346.00',
    //                 is_active: true,
    //             },
    //             {
    //                 currency_code: 'GBP',
    //                 tier_level: 2,
    //                 min_deposit: '101.00',
    //                 max_deposit: '500.00',
    //                 bonus_amount: '500.00',
    //                 is_active: true,
    //             },
    //         ],
    //     },
    // };

    // Return the percentage example by default
    // You can switch between different examples by uncommenting the desired one
    const mockData = percentageMockData;

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    return NextResponse.json(mockData);
}
