export type GameCategory = {
    id: string;
    name: string;
    isActive: boolean;
    featuredPosition: 'none' | 'top1' | 'top2' | 'top3';
};

export type GameProvider = {
    id: string;
    aggregatorName: string;
    name: string;
    gamesAvailable: number;
    isActive: boolean;
    status: 'active' | 'inactive';
    hasCredential: boolean;
};

export type LocalizedGameContent = {
    languageCode: string;
    languageName: string;
    thumbnail: string;
    gameTitle: string;
};

export type Game = {
    id: string;
    gameId: string;
    name: string;
    categoryId: string;
    providerId: string;
    providerName: string;
    providerLogo: string;
    isPopular: boolean;
    isHot: boolean;
    order: number;
    status: 'active' | 'inactive';
    lastUpdated: string;
    updatedBy: string;
    localizedContent?: LocalizedGameContent[];
};

// AC2: Category Name (Slots, Live Casino, Table Games, Sports, Classic Gambling, New Gambling)
export const mockGameCategories: GameCategory[] = [
    { id: 'slots', name: 'Slots', isActive: true, featuredPosition: 'top1' },
    { id: 'live_casino', name: 'Live Casino', isActive: true, featuredPosition: 'top2' },
    { id: 'table_games', name: 'Table Games', isActive: false, featuredPosition: 'none' },
    { id: 'sports', name: 'Sports Betting', isActive: true, featuredPosition: 'top3' },
    { id: 'old_gambling', name: 'Old Gambling', isActive: false, featuredPosition: 'none' },
    { id: 'new_gambling', name: 'New Gambling', isActive: false, featuredPosition: 'none' },
];

// AC2: Provider list with aggregator name, provider name, games available, status
export const mockGameProviders: GameProvider[] = [
    {
        id: 'evolution',
        aggregatorName: 'Evolution Gaming',
        name: 'Evolution Gaming',
        gamesAvailable: 245,
        isActive: true,
        status: 'active',
        hasCredential: true,
    },
    {
        id: 'asia_gaming',
        aggregatorName: 'Asia Gaming',
        name: 'Asia Gaming',
        gamesAvailable: 120,
        isActive: true,
        status: 'active',
        hasCredential: true,
    },
    {
        id: 'platypus',
        aggregatorName: 'Platypus Gaming',
        name: 'Platypus',
        gamesAvailable: 89,
        isActive: false,
        status: 'active',
        hasCredential: false,
    },
    {
        id: 'vplus',
        aggregatorName: 'V PLUS Entertainment',
        name: 'V PLUS',
        gamesAvailable: 156,
        isActive: true,
        status: 'active',
        hasCredential: true,
    },
    {
        id: 'pega_sub',
        aggregatorName: 'PEGA Gaming',
        name: 'PEGA SUB',
        gamesAvailable: 67,
        isActive: false,
        status: 'active',
        hasCredential: false,
    },
    {
        id: 'pragmatic',
        aggregatorName: 'Pragmatic Play',
        name: 'Pragmatic Play',
        gamesAvailable: 312,
        isActive: true,
        status: 'active',
        hasCredential: true,
    },
    {
        id: 'microgaming',
        aggregatorName: 'Microgaming',
        name: 'Microgaming',
        gamesAvailable: 198,
        isActive: true,
        status: 'active',
        hasCredential: true,
    },
    {
        id: 'netent',
        aggregatorName: 'NetEnt',
        name: 'NetEnt',
        gamesAvailable: 175,
        isActive: false,
        status: 'active',
        hasCredential: true,
    },
    {
        id: 'playtech',
        aggregatorName: 'Playtech',
        name: 'Playtech',
        gamesAvailable: 234,
        isActive: true,
        status: 'active',
        hasCredential: true,
    },
    {
        id: 'betsoft',
        aggregatorName: 'Betsoft Gaming',
        name: 'Betsoft',
        gamesAvailable: 145,
        isActive: false,
        status: 'active',
        hasCredential: false,
    },
];

// Featured position options per AC2
export const featuredPositionOptions = [
    { value: 'none', label: 'None' },
    { value: 'top1', label: 'Top 1' },
    { value: 'top2', label: 'Top 2' },
    { value: 'top3', label: 'Top 3' },
];

// Helper functions
export const getMockCategories = (): GameCategory[] => {
    return [...mockGameCategories];
};

export const getMockProviders = (): GameProvider[] => {
    return [...mockGameProviders];
};

// Get counts for toggle/active games
export const getCategoryCounts = (categories: GameCategory[]) => {
    const total = categories.length;
    const active = categories.filter((c) => c.isActive).length;
    return { total, active };
};

export const getProviderCounts = (providers: GameProvider[]) => {
    const total = providers.length;
    const active = providers.filter((p) => p.isActive).length;
    return { total, active };
};

// Mock games data for Individual Games Activation tab
export const mockGames: Game[] = [
    // Slots games
    {
        id: '1',
        gameId: 'G001',
        name: 'Starburst',
        categoryId: 'slots',
        providerId: 'netent',
        providerName: 'NetEnt',
        providerLogo: '/providers/netent.png',
        isPopular: true,
        isHot: true,
        order: 1,
        status: 'active',
        lastUpdated: '2024-11-04 14:32',
        updatedBy: 'john.doe',
    },
    {
        id: '2',
        gameId: 'G002',
        name: 'Book of Dead',
        categoryId: 'slots',
        providerId: 'pragmatic',
        providerName: 'Pragmatic Play',
        providerLogo: '/providers/pragmatic.png',
        isPopular: true,
        isHot: false,
        order: 2,
        status: 'active',
        lastUpdated: '2024-11-03 10:15',
        updatedBy: 'jane.smith',
    },
    {
        id: '3',
        gameId: 'G003',
        name: "Gonzo's Quest",
        categoryId: 'slots',
        providerId: 'netent',
        providerName: 'NetEnt',
        providerLogo: '/providers/netent.png',
        isPopular: false,
        isHot: false,
        order: 3,
        status: 'active',
        lastUpdated: '2024-11-02 09:45',
        updatedBy: 'john.doe',
    },
    {
        id: '4',
        gameId: 'G004',
        name: 'Sweet Bonanza',
        categoryId: 'slots',
        providerId: 'pragmatic',
        providerName: 'Pragmatic Play',
        providerLogo: '/providers/pragmatic.png',
        isPopular: true,
        isHot: true,
        order: 4,
        status: 'active',
        lastUpdated: '2024-11-01 16:20',
        updatedBy: 'admin',
    },
    {
        id: '5',
        gameId: 'G005',
        name: 'Big Bass Bonanza',
        categoryId: 'slots',
        providerId: 'pragmatic',
        providerName: 'Pragmatic Play',
        providerLogo: '/providers/pragmatic.png',
        isPopular: false,
        isHot: false,
        order: 5,
        status: 'inactive',
        lastUpdated: '2024-10-30 11:00',
        updatedBy: 'jane.smith',
    },
    {
        id: '6',
        gameId: 'G006',
        name: 'Gates of Olympus',
        categoryId: 'slots',
        providerId: 'pragmatic',
        providerName: 'Pragmatic Play',
        providerLogo: '/providers/pragmatic.png',
        isPopular: true,
        isHot: true,
        order: 6,
        status: 'active',
        lastUpdated: '2024-10-29 14:45',
        updatedBy: 'john.doe',
    },
    {
        id: '7',
        gameId: 'G007',
        name: 'Wolf Gold',
        categoryId: 'slots',
        providerId: 'pragmatic',
        providerName: 'Pragmatic Play',
        providerLogo: '/providers/pragmatic.png',
        isPopular: false,
        isHot: false,
        order: 7,
        status: 'active',
        lastUpdated: '2024-10-28 08:30',
        updatedBy: 'admin',
    },
    {
        id: '8',
        gameId: 'G008',
        name: 'Immortal Romance',
        categoryId: 'slots',
        providerId: 'microgaming',
        providerName: 'Microgaming',
        providerLogo: '/providers/microgaming.png',
        isPopular: true,
        isHot: false,
        order: 8,
        status: 'active',
        lastUpdated: '2024-10-27 13:15',
        updatedBy: 'jane.smith',
    },
    {
        id: '9',
        gameId: 'G009',
        name: 'Thunderstruck II',
        categoryId: 'slots',
        providerId: 'microgaming',
        providerName: 'Microgaming',
        providerLogo: '/providers/microgaming.png',
        isPopular: false,
        isHot: false,
        order: 9,
        status: 'inactive',
        lastUpdated: '2024-10-26 17:00',
        updatedBy: 'john.doe',
    },
    {
        id: '10',
        gameId: 'G010',
        name: 'Mega Moolah',
        categoryId: 'slots',
        providerId: 'microgaming',
        providerName: 'Microgaming',
        providerLogo: '/providers/microgaming.png',
        isPopular: true,
        isHot: true,
        order: 10,
        status: 'active',
        lastUpdated: '2024-10-25 10:30',
        updatedBy: 'admin',
    },
    {
        id: '11',
        gameId: 'G011',
        name: 'Dead or Alive 2',
        categoryId: 'slots',
        providerId: 'netent',
        providerName: 'NetEnt',
        providerLogo: '/providers/netent.png',
        isPopular: false,
        isHot: false,
        order: 11,
        status: 'active',
        lastUpdated: '2024-10-24 15:45',
        updatedBy: 'jane.smith',
    },
    {
        id: '12',
        gameId: 'G012',
        name: 'Reactoonz',
        categoryId: 'slots',
        providerId: 'pragmatic',
        providerName: 'Pragmatic Play',
        providerLogo: '/providers/pragmatic.png',
        isPopular: true,
        isHot: false,
        order: 12,
        status: 'active',
        lastUpdated: '2024-10-23 09:00',
        updatedBy: 'john.doe',
    },

    // Live Casino games
    {
        id: '13',
        gameId: 'G013',
        name: 'Lightning Roulette',
        categoryId: 'live_casino',
        providerId: 'evolution',
        providerName: 'Evolution Gaming',
        providerLogo: '/providers/evolution.png',
        isPopular: true,
        isHot: true,
        order: 1,
        status: 'active',
        lastUpdated: '2024-11-04 12:00',
        updatedBy: 'admin',
    },
    {
        id: '14',
        gameId: 'G014',
        name: 'Crazy Time',
        categoryId: 'live_casino',
        providerId: 'evolution',
        providerName: 'Evolution Gaming',
        providerLogo: '/providers/evolution.png',
        isPopular: true,
        isHot: true,
        order: 2,
        status: 'active',
        lastUpdated: '2024-11-03 14:30',
        updatedBy: 'john.doe',
    },
    {
        id: '15',
        gameId: 'G015',
        name: 'Blackjack VIP',
        categoryId: 'live_casino',
        providerId: 'evolution',
        providerName: 'Evolution Gaming',
        providerLogo: '/providers/evolution.png',
        isPopular: false,
        isHot: false,
        order: 3,
        status: 'active',
        lastUpdated: '2024-11-02 11:15',
        updatedBy: 'jane.smith',
    },
    {
        id: '16',
        gameId: 'G016',
        name: 'Dream Catcher',
        categoryId: 'live_casino',
        providerId: 'evolution',
        providerName: 'Evolution Gaming',
        providerLogo: '/providers/evolution.png',
        isPopular: true,
        isHot: false,
        order: 4,
        status: 'active',
        lastUpdated: '2024-11-01 09:45',
        updatedBy: 'admin',
    },
    {
        id: '17',
        gameId: 'G017',
        name: 'Speed Baccarat',
        categoryId: 'live_casino',
        providerId: 'asia_gaming',
        providerName: 'Asia Gaming',
        providerLogo: '/providers/asia_gaming.png',
        isPopular: false,
        isHot: false,
        order: 5,
        status: 'inactive',
        lastUpdated: '2024-10-31 16:00',
        updatedBy: 'john.doe',
    },
    {
        id: '18',
        gameId: 'G018',
        name: 'Dragon Tiger',
        categoryId: 'live_casino',
        providerId: 'asia_gaming',
        providerName: 'Asia Gaming',
        providerLogo: '/providers/asia_gaming.png',
        isPopular: true,
        isHot: false,
        order: 6,
        status: 'active',
        lastUpdated: '2024-10-30 13:20',
        updatedBy: 'jane.smith',
    },
    {
        id: '19',
        gameId: 'G019',
        name: 'Monopoly Live',
        categoryId: 'live_casino',
        providerId: 'evolution',
        providerName: 'Evolution Gaming',
        providerLogo: '/providers/evolution.png',
        isPopular: true,
        isHot: true,
        order: 7,
        status: 'active',
        lastUpdated: '2024-10-29 10:00',
        updatedBy: 'admin',
    },
    {
        id: '20',
        gameId: 'G020',
        name: 'Deal or No Deal',
        categoryId: 'live_casino',
        providerId: 'evolution',
        providerName: 'Evolution Gaming',
        providerLogo: '/providers/evolution.png',
        isPopular: false,
        isHot: false,
        order: 8,
        status: 'active',
        lastUpdated: '2024-10-28 14:45',
        updatedBy: 'john.doe',
    },

    // Sports Betting games
    {
        id: '21',
        gameId: 'G021',
        name: 'Virtual Football',
        categoryId: 'sports',
        providerId: 'playtech',
        providerName: 'Playtech',
        providerLogo: '/providers/playtech.png',
        isPopular: true,
        isHot: false,
        order: 1,
        status: 'active',
        lastUpdated: '2024-11-04 08:00',
        updatedBy: 'admin',
    },
    {
        id: '22',
        gameId: 'G022',
        name: 'Virtual Horse Racing',
        categoryId: 'sports',
        providerId: 'playtech',
        providerName: 'Playtech',
        providerLogo: '/providers/playtech.png',
        isPopular: false,
        isHot: false,
        order: 2,
        status: 'active',
        lastUpdated: '2024-11-03 11:30',
        updatedBy: 'jane.smith',
    },
    {
        id: '23',
        gameId: 'G023',
        name: 'Virtual Tennis',
        categoryId: 'sports',
        providerId: 'playtech',
        providerName: 'Playtech',
        providerLogo: '/providers/playtech.png',
        isPopular: true,
        isHot: true,
        order: 3,
        status: 'active',
        lastUpdated: '2024-11-02 15:00',
        updatedBy: 'john.doe',
    },
    {
        id: '24',
        gameId: 'G024',
        name: 'Virtual Basketball',
        categoryId: 'sports',
        providerId: 'playtech',
        providerName: 'Playtech',
        providerLogo: '/providers/playtech.png',
        isPopular: false,
        isHot: false,
        order: 4,
        status: 'inactive',
        lastUpdated: '2024-11-01 12:45',
        updatedBy: 'admin',
    },
    {
        id: '25',
        gameId: 'G025',
        name: 'Virtual Greyhounds',
        categoryId: 'sports',
        providerId: 'playtech',
        providerName: 'Playtech',
        providerLogo: '/providers/playtech.png',
        isPopular: false,
        isHot: false,
        order: 5,
        status: 'active',
        lastUpdated: '2024-10-31 09:15',
        updatedBy: 'jane.smith',
    },

    // Table Games
    {
        id: '26',
        gameId: 'G026',
        name: 'European Roulette',
        categoryId: 'table_games',
        providerId: 'microgaming',
        providerName: 'Microgaming',
        providerLogo: '/providers/microgaming.png',
        isPopular: true,
        isHot: false,
        order: 1,
        status: 'active',
        lastUpdated: '2024-11-04 10:00',
        updatedBy: 'john.doe',
    },
    {
        id: '27',
        gameId: 'G027',
        name: 'Blackjack Classic',
        categoryId: 'table_games',
        providerId: 'microgaming',
        providerName: 'Microgaming',
        providerLogo: '/providers/microgaming.png',
        isPopular: true,
        isHot: true,
        order: 2,
        status: 'active',
        lastUpdated: '2024-11-03 13:30',
        updatedBy: 'admin',
    },
    {
        id: '28',
        gameId: 'G028',
        name: 'Baccarat Pro',
        categoryId: 'table_games',
        providerId: 'netent',
        providerName: 'NetEnt',
        providerLogo: '/providers/netent.png',
        isPopular: false,
        isHot: false,
        order: 3,
        status: 'active',
        lastUpdated: '2024-11-02 16:15',
        updatedBy: 'jane.smith',
    },
    {
        id: '29',
        gameId: 'G029',
        name: "Casino Hold'em",
        categoryId: 'table_games',
        providerId: 'playtech',
        providerName: 'Playtech',
        providerLogo: '/providers/playtech.png',
        isPopular: false,
        isHot: false,
        order: 4,
        status: 'inactive',
        lastUpdated: '2024-11-01 11:00',
        updatedBy: 'john.doe',
    },
    {
        id: '30',
        gameId: 'G030',
        name: 'Craps',
        categoryId: 'table_games',
        providerId: 'microgaming',
        providerName: 'Microgaming',
        providerLogo: '/providers/microgaming.png',
        isPopular: false,
        isHot: false,
        order: 5,
        status: 'active',
        lastUpdated: '2024-10-31 14:30',
        updatedBy: 'admin',
    },
];

export const getMockGames = (): Game[] => {
    return [...mockGames];
};

export const getGamesByCategory = (categoryId: string): Game[] => {
    return mockGames.filter((game) => game.categoryId === categoryId);
};

export const getGameCounts = (games: Game[]) => {
    const total = games.length;
    const active = games.filter((g) => g.status === 'active').length;
    return { total, active };
};
