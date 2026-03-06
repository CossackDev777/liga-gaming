import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface AdminSession {
    session_id: string;
    ip_address: string;
    user_agent: string;
    device_info: {
        browser: string;
        browser_version: string;
        os: string;
        os_version: string;
        device: string;
    };
    location: {
        country: string;
        city: string;
    };
    created_at: number;
    last_activity: number;
    expires_at: number;
    is_mobile: boolean;
    is_suspicious: boolean;
}

export interface ProcessedAdminSession {
    id: string;
    sessionId: string;
    ip: string;
    userAgent: string;
    device: string;
    browser: string;
    location: string;
    createdAt: number;
    lastActivity: number;
    expiresAt: number;
    isMobile: boolean;
    isSuspicious: boolean;
}

interface AdminSessionState {
    sessions: ProcessedAdminSession[];
    loading: boolean;
    error: string | null;
    currentAdminId: string;
}

const initialState: AdminSessionState = {
    sessions: [],
    loading: false,
    error: null,
    currentAdminId: '',
};

export const processSessionData = (sessions: AdminSession[]): ProcessedAdminSession[] => {
    return sessions.map((s: AdminSession) => ({
        id: s.session_id,
        sessionId: s.session_id,
        ip: s.ip_address,
        userAgent: s.user_agent,
        device: `${s.device_info?.device || 'Unknown'} (${s.device_info?.os || 'Unknown'} ${s.device_info?.os_version || ''})`.trim(),
        browser:
            `${s.device_info?.browser || 'Unknown'} ${s.device_info?.browser_version || ''}`.trim(),
        location: s.location
            ? `${s.location.city || 'Unknown'}, ${s.location.country || 'Unknown'}`
            : 'Unknown',
        createdAt: s.created_at > 10000000000 ? s.created_at : s.created_at * 1000,
        lastActivity: s.last_activity > 10000000000 ? s.last_activity : s.last_activity * 1000,
        expiresAt: s.expires_at > 10000000000 ? s.expires_at : s.expires_at * 1000,
        isMobile: s.is_mobile,
        isSuspicious: s.is_suspicious,
    }));
};

const adminSessionSlice = createSlice({
    name: 'adminSessions',
    initialState,
    reducers: {
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setCurrentAdmin: (state, action: PayloadAction<{ adminId: string }>) => {
            state.currentAdminId = action.payload.adminId;
            state.sessions = [];
            state.error = null;
        },
        clearSessions: (state) => {
            state.sessions = [];
            state.error = null;
            state.currentAdminId = '';
        },
        setSessions: (
            state,
            action: PayloadAction<{
                sessions: ProcessedAdminSession[];
                adminId: string;
            }>,
        ) => {
            state.sessions = action.payload.sessions;
            state.currentAdminId = action.payload.adminId;
            state.error = null;
        },
        removeSession: (state, action: PayloadAction<string>) => {
            state.sessions = state.sessions.filter((session) => session.id !== action.payload);
        },
        removeSessionOptimistic: (state, action: PayloadAction<string>) => {
            state.sessions = state.sessions.filter((session) => session.id !== action.payload);
        },
    },
});

export const {
    setLoading,
    setError,
    setCurrentAdmin,
    clearSessions,
    setSessions,
    removeSession,
    removeSessionOptimistic,
} = adminSessionSlice.actions;

export default adminSessionSlice.reducer;
