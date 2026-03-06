export interface fixContentType {
    id: string;
    page: string;
    page_id: string;
    title_eng: string;
    title_th: string;
    eng_status: 'Configured' | 'Not Configured';
    th_status: 'Configured' | 'Not Configured';
    updated_at: string;
    updated_by: string;
}
export interface CmsFixContentFormValues {
    page?: string;
    pageId: string;
    languages: string[];
    selectedLanguage: string;
    title: Record<string, string>;
    content: Record<string, string>;
}
export interface AddFixContentRequest {
    id?: string;
    page?: string;
    pageId: string;
    languages: string[];
    selectedLanguage: string;
    title: Record<string, string>;
    content: Record<string, string>;
}
export interface fixcontentDetail {
    id: string;
    page?: string;
    pageId: string;
    languages: string[];
    selectedLanguage: string;
    title: Record<string, string>;
    content: Record<string, string>;
}
export interface EditFixContentRequest {
    id?: string;
    page?: string;
    pageId: string;
    languages: string[];
    selectedLanguage: string;
    title: Record<string, string>;
    content: Record<string, string>;
}
