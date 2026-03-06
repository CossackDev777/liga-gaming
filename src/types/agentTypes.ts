export interface AgentAddModalState {
    isOpen: boolean,
    loading: boolean
    isDirty: boolean,
    error: string | null,
    agentData: Partial<AgentAddDataType>
}
export interface AgentAddDataType {
    code: string,
    name: string,
    parent_id?: string,
    contact: {
        email?: string,
        phone?: string,
    },
    whitelist_ips?: string[],
    initial_credit_transfer?: number,
    initial_balance_currency: string,
    pt_template_id: string,
    agent_username: string,
    agent_password: string
}
export interface AgentDataType {
    id: string,
    code: string,
    name: string,
    type: string,
    status: string,
    parent: {
        id: string,
        name: string,
        type: string
    },
    contact: {
        email: string,
        phone: string
    },
    balance: number,
    balance_currency: string,
    total_players: number,
    pt_template_name: string,
    created_at: number,
    last_login: number
}
export interface GetAgentResponseType {
    agents: AgentDataType[]
    summary: {
        total_agents: number,
        total_balance: number,
        total_players: number
    },
    page: number,
    page_size: number,
    total_count: number,
    total_pages: number,
}
export interface FetchAgentsParams {
    page?: number,
    page_size?: number,
    search?: string,
    status?: string,
    parent_id?: string,
    min_balance?: number,
    max_balance?: number,
    sort_by?: string,
    sort_dir?: string,
    include?: []
}
export interface AgentAddRequestType {
    code: string,
    name: string,
    contact: {
        email: string,
        phone: string,
    },
    whitelist_ips: string[],
    initial_credit_transfer: number,
    initial_credit_transfer_currency: string,
    pt_template_id: string,
    agent_username: string,
    agent_password: string
}
export interface PtCategoryDetail {
    provider: string;
    pt: number;
}
export interface PtPercentageDetails {
    template_name: string;
    [category: string]: PtCategoryDetail[] | string;
}
export interface AgentFullInfoType {
    id: string,
    code: string,
    name: string,
    username: string,
    type: string,
    status: string,
    parent: {
        id: string,
        name: string,
        type: string,
    }
    contact: {
        email: string,
        phone: string,
        primary_contact: string,
        address: string,
    },
    whitelist_ips: string[],
    balance: {
        balances: { currency: string, amount: number }[]
    },
    total_players: number,
    pt_template_id: string,
    pt_template_name: string,
    created_at: number,
    updated_at: number,
    last_login: number,
}
export interface AgentConfigurationState {
    isDirty: boolean,
    isOnBack: boolean,
    ptTemplateId: string,
    ptTemplateName: string,
}
export interface Transaction {
    transaction_id: string,
    type: string,
    amount: number,
    currency: string,
    balance_before: number,
    balance_after: number,
    reference: string,
    related_entity: {
        id: string,
        name: string,
        type: string,
    },
    created_at: number,
    created_by: string
}
export interface TransactionTableDate {
    transactions: Transaction[],
    summary: {
        total_credit_in: number,
        total_credit_out: number,
        total_transfers_to_players: number,
        total_transfers_from_players: number,
        net_change: number
    },
    page: number,
    page_size: number,
    total_count: number,
    total_pages: number,
}
export interface AgentEditFormValues {
    name: string;
    username: string;
    status: string;
    contact: {
        email: string;
        phone: string;
    };
    whitelist_ips: string[];            // <-- matches your initial values key
    pt_template_id: string;
    agent_password: string;
    pt_template_name?: string;          // <-- you reference values.pt_template_name later
}
export interface AgentAddReponse {
    id: string;
    code: string;
    name: string;
    type: string;
    status: string;
    parent: {
        id: string;
        name: string;
        type: string;
    };
    contact: {
        email: string;
        phone: string;
    };
    balance: number;
    balance_currency: string;
    total_players: number;
    pt_template_name: string;
    created_at: number;
    last_login: number;
}
export interface AgentGetByIdResponse {
    id: string,
    code: string,
    name: string,
    username: string,
    type: string,
    status: string,
    parent: {
        id: string,
        name: string,
        type: string,
    },
    contact: {
        email: string,
        phone: string,
        primary_contact: string,
        address: string,
    },
    whitelist_ips: string[],
    balance: {
        balances: { currency: string, amount: number }[]
    },
    total_players: number,
    pt_template_id: string,
    pt_template_name: string,
    created_at: number,
    updated_at: number,
    last_login: number,
}