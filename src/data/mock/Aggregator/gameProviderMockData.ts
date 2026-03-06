import { GameProvider, ListGameProvidersResponse } from '@/types/gameProviderTypes';

// Mock data for game providers
export const gameProvidersMockData: GameProvider[] = [
    {
        id: '1',
        name: 'Provider 1',
        code: 'VPLUS',
        provider_name: 'V PLUS',
        aggregator_id: 'amb',
        aggregator_name: 'AMB Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'GLOBAL',
        status: 'ACTIVE',
        is_active: true,
        created_by: 'John Doe',
        created_at: '2025-06-26 20:00',
        updated_by: 'Jane Smith',
        updated_at: '2025-06-26 20:00',
    },
    {
        id: '2',
        name: 'Provider 2',
        code: 'EVO',
        provider_name: 'Evolution Gaming',
        aggregator_id: 'seamless',
        aggregator_name: 'Seamless Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'GLOBAL',
        status: 'ACTIVE',
        is_active: true,
        created_by: 'John Doe',
        created_at: '2025-06-25 15:30',
        updated_by: 'John Doe',
        updated_at: '2025-06-26 10:00',
    },
    {
        id: '3',
        name: 'Provider 3',
        code: 'PRAGMATIC',
        provider_name: 'Pragmatic Play',
        aggregator_id: 'amb',
        aggregator_name: 'AMB Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'PER_CURRENCY',
        status: 'INACTIVE',
        is_active: false,
        created_by: 'Admin User',
        created_at: '2025-06-20 09:00',
        updated_by: 'Jane Smith',
        updated_at: '2025-06-24 14:30',
    },
    {
        id: '4',
        name: 'Provider 4',
        code: 'NETENT',
        provider_name: 'NetEnt',
        aggregator_id: 'seamless',
        aggregator_name: 'Seamless Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'GLOBAL',
        status: 'ACTIVE',
        is_active: true,
        created_by: 'Jane Smith',
        created_at: '2025-06-18 11:00',
        updated_by: 'Admin User',
        updated_at: '2025-06-23 16:45',
    },
    {
        id: '5',
        name: 'Provider 5',
        code: 'MICRO',
        provider_name: 'Microgaming',
        aggregator_id: 'amb',
        aggregator_name: 'AMB Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'GLOBAL',
        status: 'INACTIVE',
        is_active: false,
        created_by: 'John Doe',
        created_at: '2025-06-15 08:30',
        updated_by: 'John Doe',
        updated_at: '2025-06-22 12:00',
    },
    {
        id: '6',
        name: 'Provider 6',
        code: 'PLAYTECH',
        provider_name: 'Playtech',
        aggregator_id: 'seamless',
        aggregator_name: 'Seamless Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'PER_CURRENCY',
        status: 'ACTIVE',
        is_active: true,
        created_by: 'Admin User',
        created_at: '2025-06-10 14:00',
        updated_by: 'Jane Smith',
        updated_at: '2025-06-21 09:30',
    },
    {
        id: '7',
        name: 'Provider 7',
        code: 'BETSOFT',
        provider_name: 'Betsoft',
        aggregator_id: 'amb',
        aggregator_name: 'AMB Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'GLOBAL',
        status: 'ACTIVE',
        is_active: true,
        created_by: 'Jane Smith',
        created_at: '2025-06-08 10:00',
        updated_by: 'Admin User',
        updated_at: '2025-06-20 17:00',
    },
    {
        id: '8',
        name: 'Provider 8',
        code: 'HABANERO',
        provider_name: 'Habanero',
        aggregator_id: 'seamless',
        aggregator_name: 'Seamless Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'GLOBAL',
        status: 'INACTIVE',
        is_active: false,
        created_by: 'John Doe',
        created_at: '2025-06-05 16:30',
        updated_by: 'John Doe',
        updated_at: '2025-06-19 11:15',
    },
    {
        id: '9',
        name: 'Provider 9',
        code: 'SPRIBE',
        provider_name: 'Spribe',
        aggregator_id: 'amb',
        aggregator_name: 'AMB Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'PER_CURRENCY',
        status: 'ACTIVE',
        is_active: true,
        created_by: 'Admin User',
        created_at: '2025-06-01 09:00',
        updated_by: 'Jane Smith',
        updated_at: '2025-06-18 14:00',
    },
    {
        id: '10',
        name: 'Provider 10',
        code: 'REDTIGER',
        provider_name: 'Red Tiger',
        aggregator_id: 'seamless',
        aggregator_name: 'Seamless Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'GLOBAL',
        status: 'ACTIVE',
        is_active: true,
        created_by: 'Jane Smith',
        created_at: '2025-05-28 13:00',
        updated_by: 'Admin User',
        updated_at: '2025-06-17 10:30',
    },
    {
        id: '11',
        name: 'Provider 11',
        code: 'PUSH',
        provider_name: 'Push Gaming',
        aggregator_id: 'amb',
        aggregator_name: 'AMB Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'GLOBAL',
        status: 'INACTIVE',
        is_active: false,
        created_by: 'John Doe',
        created_at: '2025-05-25 11:30',
        updated_by: 'John Doe',
        updated_at: '2025-06-16 15:45',
    },
    {
        id: '12',
        name: 'Provider 12',
        code: 'YGGDRASIL',
        provider_name: 'Yggdrasil',
        aggregator_id: 'seamless',
        aggregator_name: 'Seamless Aggregator',
        is_using_aggregator: true,
        configuration_mode: 'PER_CURRENCY',
        status: 'ACTIVE',
        is_active: true,
        created_by: 'Admin User',
        created_at: '2025-05-20 08:00',
        updated_by: 'Jane Smith',
        updated_at: '2025-06-15 09:00',
    },
];

// Helper to simulate API delay
export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to filter and paginate mock data
export const getMockGameProviders = async (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'ALL' | 'ACTIVE' | 'INACTIVE';
}): Promise<ListGameProvidersResponse> => {
    await delay(500); // Simulate network delay

    let filtered = [...gameProvidersMockData];

    // Filter by status
    if (params.status && params.status !== 'ALL') {
        filtered = filtered.filter((p) => p.status === params.status);
    }

    // Filter by search
    if (params.search) {
        const searchLower = params.search.toLowerCase();
        filtered = filtered.filter(
            (p) =>
                p.provider_name.toLowerCase().includes(searchLower) ||
                p.aggregator_name?.toLowerCase().includes(searchLower) ||
                p.status.toLowerCase().includes(searchLower),
        );
    }

    const page = params.page || 1;
    const limit = params.limit || 10;
    const total = filtered.length;
    const total_pages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);

    return {
        data,
        total,
        page,
        limit,
        total_pages,
    };
};
