import { Announcement } from "@/types/announcementTypes";

const baseAnnouncements: Announcement[] = [
    {
        announcement_id: "ann-550e8400",
        type: "popup",
        scope: "USER_FACING",
        position: "modal",
        priority: 1,
        status: "active",
        title: {
            en: "Weekend Mega Bonus - 200% Match!",
            th: "โบนัสสุดสัปดาห์ - แมตช์ 200%!"
        },
        schedule: {
            start_date: 1742600000,
            end_date: 1742800000
        },
        created_at: 1742000000,
        updated_at: 1742400000
    },
    {
        announcement_id: "ann-660e8400",
        type: "banner",
        scope: "USER_FACING",
        position: "header",
        priority: 2,
        status: "active",
        title: {
            en: "New Game Release - Dragon's Fortune",
            th: "เกมใหม่ - Dragon's Fortune"
        },
        schedule: {
            start_date: 1742500000,
            end_date: null
        },
        created_at: 1742100000,
        updated_at: 1742100000
    },
    {
        announcement_id: "ann-770e8400",
        type: "notice",
        scope: "ADMIN_PANEL",
        position: "top",
        priority: 0,
        status: "inactive",
        title: {
            en: "Scheduled Maintenance Notice",
            th: "แจ้งปิดปรับปรุงระบบ"
        },
        schedule: {
            start_date: 1742700000,
            end_date: 1742707200
        },
        created_at: 1742200000,
        updated_at: 1742200000
    }
];

export const getMockAnnouncements = (): Announcement[] => {
    return baseAnnouncements
}