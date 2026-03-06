export const getMockColorsByTenantId = (tenantId: string) => {
    return {
        tenant_id: tenantId,
        theme_id: "sports-pro",
        colors: {
            primary: "#1E40AF",
            secondary: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            accent: "#F59E0B",
            background: "#F9FAFB",
            text: "#111827"
        },
        colors_configured: true,
        updated_at: 1742503883,
    };
};