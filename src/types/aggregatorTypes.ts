import {
    CREDENTIAL_STATUS,
    PROVIDER_STATUS,
    FEATURED_POSITIONS,
    GAME_SORT_OPTIONS,
    SORT_ORDER,
    BETTING_PACKAGES,
    SUPPORTED_CURRENCIES,
    GAME_CATEGORIES,
} from '@/utils/constants/aggregator';

// ============ ENUMS / KEY TYPES ============

export type CredentialStatusType = keyof typeof CREDENTIAL_STATUS;
export type ProviderStatusType = keyof typeof PROVIDER_STATUS;
export type FeaturedPositionType = keyof typeof FEATURED_POSITIONS | null;
export type GameSortOptionType = keyof typeof GAME_SORT_OPTIONS;
export type SortOrderType = keyof typeof SORT_ORDER;
export type BettingPackageType = keyof typeof BETTING_PACKAGES;
export type CurrencyCodeType = keyof typeof SUPPORTED_CURRENCIES;
export type GameCategoryType = keyof typeof GAME_CATEGORIES;

// ============ GAME CATEGORY TYPES ============

export interface GameCategory {
    tenant_category_config_id: string;
    category_name: string;
    category_value: string;
    is_active: boolean;
    selected_level: FeaturedPositionType;
}

export interface ActiveCategory {
    category_name: string;
    category_value: string;
}

export interface Category {
    category_code: string;
    category_name: string;
}

// ============ GAME PROVIDER TYPES ============

export interface GameProvider {
    tenant_game_provider_config_id: string;
    provider_name: string;
    total_game: number;
    is_active: boolean;
    disabled: boolean;
}

export interface Provider {
    provider: string;
    provider_name: string;
    status: string;
}

export interface ProvidersByCategory {
    slots: Provider[];
    casino: Provider[];
    sports: Provider[];
    lottery: Provider[];
    cockfight: Provider[];
}

// ============ CREDENTIAL TYPES ============

export interface ProviderCredential {
    id: string;
    aggregator_id: string;
    currency: string;
    api_key: string | null;
    api_secret: string | null;
    api_endpoint: string;
    status: CredentialStatusType;
}

export interface CredentialInput {
    id: string;
    api_key: string;
    secret_key: string;
}

// ============ GAME TYPES ============

export interface GameLanguage {
    language_code: string;
    language_name: string;
    title: string | null;
    image_url: string | null;
    is_active: boolean;
}

export interface Game {
    provider_name: string;
    game_name: string;
    status: boolean;
    order: string | null;
    popular: boolean;
    hot: boolean;
    languages: GameLanguage[];
}

export interface GameThumbnail {
    desktop: string;
    mobile: string;
}

export interface FeaturedGame {
    game_id: string;
    game_name: string;
    thumbnail: GameThumbnail;
    is_new: boolean;
    is_hot: boolean;
}

export interface PopularGame {
    rank: number;
    game_id: string;
    game_name: string;
    provider_name: string;
    category: string;
    thumbnail: GameThumbnail;
    launch_url: string;
}

// ============ API REQUEST TYPES ============

export interface CreateGameProviderRequest {
    provider_name: string;
    aggregator_id: string;
    is_active: boolean;
    credentials: CredentialInput[];
}

export interface UpdateCategoryConfigRequest {
    tenant_category_config_id: string;
    is_active: boolean;
    selected_level: FeaturedPositionType;
}

export interface UpdateProviderConfigRequest {
    tenant_game_provider_config_id: string;
    is_active: boolean;
}

export interface UpdateGameConfigRequest {
    is_active: boolean;
    is_popular?: boolean;
    is_hot?: boolean;
    order?: string;
    languages?: {
        language_code: string;
        title?: string;
        is_active: boolean;
    }[];
}

export interface UpdateCredentialsRequest {
    id: string;
    api_key: string;
    api_secret: string;
}

export interface ProviderCurrencyConfigRequest {
    provider_id: string;
    currency: string;
    betting_package: BettingPackageType;
}

export interface GetGamesParams {
    page?: number;
    page_size?: number;
    supplier?: string;
    sort_by?: GameSortOptionType;
    sort_order?: SortOrderType;
    is_active?: boolean;
}

// ============ API RESPONSE TYPES ============

export interface GameProviderInitResponse {
    aggregators: { value: string; label: string }[];
    game_providers: { value: string; label: string; aggregator_id: string }[];
    credentials: ProviderCredential[];
}

export interface GameListResponse {
    data: Game[];
    meta: {
        page: number;
        page_size: number;
        total_count: number;
        total_pages: number;
        total_active: number;
    };
}

export interface ProvidersByCategoryResponse {
    providers_by_category: ProvidersByCategory;
    timestamp: number;
    request_id: string;
}

export interface CategoriesResponse {
    categories: Category[];
    timestamp: number;
    request_id: string;
}

export interface CategoryProvidersResponse {
    category: Category;
    providers: Provider[];
    timestamp: number;
    request_id: string;
}

export interface ActiveCategoriesResponse {
    categories: ActiveCategory[];
}

export interface ApiSuccessResponse {
    success: boolean;
}

export interface ApiErrorResponse {
    success: boolean;
    errors?: string[];
}

// ============ UI / COMPONENT TYPES ============

export interface CurrencyOption {
    code: CurrencyCodeType;
    name: string;
}

export interface BettingPackageOption {
    value: BettingPackageType;
    label: string;
}

export interface FeaturedPositionOption {
    value: FeaturedPositionType | '';
    label: string;
}

// ============ TABLE / FILTER TYPES ============

export interface GameConfigurationTableProps {
    isLoading: boolean;
    games: Game[];
    currentPage: number;
    totalCount: number;
    rowsPerPage: number;
    onPageChange: (page: number) => void;
    onGameUpdate: (providerName: string, gameName: string, data: UpdateGameConfigRequest) => void;
}

export interface GameCategoryTabProps {
    categories: GameCategory[];
    isLoading: boolean;
    onSave: (categories: UpdateCategoryConfigRequest[]) => Promise<void>;
}

export interface GameProviderTabProps {
    providers: GameProvider[];
    isLoading: boolean;
    onSave: (providers: UpdateProviderConfigRequest[]) => Promise<void>;
}
