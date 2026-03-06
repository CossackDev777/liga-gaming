import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Announcement } from '@/types/announcementTypes';

const initialValue: Announcement = {
    announcement_id: "",
    type: "popup",
    scope: "",
    position: "top",
    priority: 0,
    status: "inactive",
    title: {},
    schedule: {
        start_date: 0,
        end_date: null,
    },
    created_at: 0,
    updated_at: 0,
};

const initialState: Record<string, Announcement[]> = {
    announcements: [initialValue],
};

const announcementManagementTableSlice = createSlice({
    name: 'announcementManagementTable',
    initialState,
    reducers: {
        setAnnouncementManagementTable(
            state,
            action: PayloadAction<Announcement[]>
        ) {
            state.announcements = action.payload;
        },
        addAnnouncement(
            state,
            action: PayloadAction<Announcement>
        ) {
            state.announcements.push(action.payload);
        },
        deleteAnnouncement(
            state,
            action: PayloadAction<string>
        ) {
            state.announcements = state.announcements.filter(
                (announcement) => announcement.announcement_id !== action.payload
            );
        },
        editAnnouncement(
            state,
            action: PayloadAction<Announcement>
        ) {
            const index = state.announcements.findIndex(
                (announcement) => announcement.announcement_id === action.payload.announcement_id
            );
            if (index !== -1) {
                state.announcements[index] = action.payload;
            }
        },
        editAnnouncementStatus(
            state,
            action: PayloadAction<{ announcement_id: string, status: string }>
        ) {
            const index = state.announcements.findIndex(
                (announcement) => announcement.announcement_id === action.payload.announcement_id
            );
            if (index !== -1) {
                state.announcements[index].status = action.payload.status == 'active' ? 'active' : 'inactive';
            }
        }
    },
});

export const {
    setAnnouncementManagementTable,
    deleteAnnouncement,
    addAnnouncement,
    editAnnouncement,
    editAnnouncementStatus
} = announcementManagementTableSlice.actions;

export default announcementManagementTableSlice.reducer;
