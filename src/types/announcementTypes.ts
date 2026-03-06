import {
    ANNOUNCEMENT_LANGUAGES,
    ANNOUNCEMENT_POSITIONS,
    ANNOUNCEMENT_SCOPES,
    ANNOUNCEMENT_TYPES,
    ANNOUNCEMENT_STATUSES,
} from '@/utils/constants/announcement';

export interface Announcement {
    announcement_id: string;
    type: AnnouncementTypeKey;
    scope: string;
    position: AnnouncementPositionKey;
    priority: number;
    status: AnnouncementStatusType;
    title: Record<string, string>;
    schedule: {
        start_date: number;
        end_date: number | null;
    };
    created_at: number;
    updated_at: number;
}
export interface AnnouncementDetail extends Announcement {
    visibility_scope: string;
    content: Record<string, string>;
    image: Record<string, string>;
    button: Record<string, { text: string; url: string }>;
    created_by_tenant_id: string;
    created_by: string;
}
export type AnnouncementStatusType = keyof typeof ANNOUNCEMENT_STATUSES;
export type AnnouncementDateRange = 'start_date' | 'end_date';
export type AnnouncementTypeKey = keyof typeof ANNOUNCEMENT_TYPES;
export type AnnouncementScopeKey = keyof typeof ANNOUNCEMENT_SCOPES;
export type AnnouncementPositionKey = keyof typeof ANNOUNCEMENT_POSITIONS;
export type AnnouncementLanguageKey = keyof typeof ANNOUNCEMENT_LANGUAGES;

export interface GetAnnouncementsResponse {
    announcements: Announcement[];
    page: number;
    page_size: number;
    total_count: number;
    total_pages: number;
}
export interface GetAnnouncementsParams {
    page: number;
    page_size: number;
    statuses: AnnouncementStatusType[];
    end_date: number | undefined;
    start_date: number | undefined;
    types: AnnouncementTypeKey[];
    scopes: AnnouncementScopeKey[];
    positions: AnnouncementPositionKey[];
    languages: AnnouncementLanguageKey[];
}
export interface AnnouncementManagementTableProps {
    isLoading: boolean;
    setEditView: () => void;
    setEditAnnouncementId: (id: string) => void;
    currentPage?: number;
    totalCount?: number;
    rowsPerPage?: number;
    onPageChange?: (page: number, data: number) => void;
    language?: Record<string, boolean>;
}
export interface AnnouncementFormValues {
    type: string;
    scope?: string;
    visibilityOfScope?: string;
    position?: string;
    priority?: number;
    status?: string;
    languages: string[];
    selectedLanguage: string;
    title: Record<string, string>;
    content: Record<string, string>;
    image?: Record<string, string>;
    button?: Record<string, { text: string; url: string }>;
    schedule: { start_date: Date | null; end_date: Date | null };
}
export interface EditAnnouncementFormValues {
    position: string;
    priority: number;
    display_order: number;
    schedule: {
        start_date: number;
        end_date: number | null;
    };
    title: Record<string, string>;
    content: Record<string, string>;
    languages: string[];
    selectedLanguage: string;
    button: Record<string, { text: string; url: string }>;
    image: Record<string, string>;
    reason?: string;
    status?: string;
}
export interface AddAnnouncementRequest {
    type: string;
    scope?: string;
    visibilityOfScope?: string;
    position?: string;
    priority?: number;
    status?: string;
    title: Record<string, string>;
    content: Record<string, string>;
    image?: Record<string, string>;
    button?: Record<string, { text: string; url: string }>;
    schedule: { start_date: Date | null; end_date: Date | null };
}
export interface EditAnnouncementRequest {
    title?: Record<string, string>;
    content?: Record<string, string>;
    image?: Record<string, string>;
    button?: Record<string, { text: string; url: string }>;
    position?: string;
    display_order?: number;
    priority?: number;
    schedule?: { start_date: number | null; end_date: number | null };
    reason?: string;
}
export interface EditAnnouncementStatusRequest {
    status: string;
    reason?: string;
    effective_date?: number;
}
