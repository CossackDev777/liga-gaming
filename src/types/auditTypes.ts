export interface Audit {
    id: string;
    tenant_id: string;
    event_type: string;
    operator_id: string;
    operator_name: string;
    operator_role: string;
    before: Record<string, unknown>;
    after: Record<string, unknown>;
    metadata: {
        reason: string;
        ticket_id: string;
    };
    ip_address: string;
    user_agent: string;
    created_at: number;
}
