export interface LoginPayload {
    login_type: string;
    credentials: {
        username: string;
        password: string;
    };
}
export type User = {
    id: string;
    username: string;
    tenant_id: string;
    role_name: string | null;
    is_admin: boolean;
    permissions: string[];
};
export interface LoginResult {
    success: boolean;
    error?: string;
}
export interface LoginApiResponse {
    status: string;
    message?: string;
    access_token: string;
    refresh_token: string;
    expires_at: number;
    user_id: string;
    username: string;
    tenant_id: string;
    role_name: string | null;
    is_admin: boolean;
    permissions: string[];
    session_id: string;
    timestamp: number;
    request_id: string;
}
