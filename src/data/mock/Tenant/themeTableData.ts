import { Theme, ThemeById } from "@/types/themeTypes";

const baseThemes = [
    {
        id: "sports-pro",
        name: "Sports Pro Theme",
        description: "Professional sports betting theme with live scores",
        application_endpoint: "sports-theme.liga-apps.com",
        created_at: 1731503883,
        updated_at: 1742503883
    },
    {
        id: "casino-deluxe",
        name: "Casino Deluxe Theme",
        description: "Premium casino theme with live dealer focus",
        application_endpoint: "casino-theme.liga-apps.com",
        created_at: 1732503883,
        updated_at: 1742403883
    }
];
export const getMockThemes = (): Theme[] => {
    return baseThemes
}
export const getMockThemeByThemeId = (themeId: string): ThemeById => {
    return {
        id: themeId,
        name: "Sports Pro Theme",
        description: "Optimized theme for sports betting",
        status: "active",
        version: "v2.0.1",
        cloudfront_origin_domain: "sports-pro-origin.elb.amazonaws.com",
        cloudfront_distribution_id: "E3SPRTS123ABC",
        created_at: 1742500000,
        updated_at: 1742503000,
    }
}