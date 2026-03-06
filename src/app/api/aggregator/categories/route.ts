import { NextRequest, NextResponse } from 'next/server';

export async function GET(_: NextRequest) {
    return NextResponse.json({
        categories: [
            {
                category_code: 'sports',
                category_name: 'Sports',
            },
            {
                category_code: 'casino',
                category_name: 'Casino',
            },
            {
                category_code: 'slots',
                category_name: 'Slots',
            },
            {
                category_code: 'lottery',
                category_name: 'Poker',
            },
            {
                category_code: 'cockfight',
                category_name: 'Cockfight',
            },
        ],
    });
}
