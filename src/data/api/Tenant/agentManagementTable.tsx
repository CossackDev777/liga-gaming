import { USER_API_BASE_URL } from '@/lib/config';
import {
    AgentAddDataType,
    FetchAgentsParams,
    TransactionTableDate,
    AgentEditFormValues,
    AgentAddReponse,
    AgentGetByIdResponse,
} from '@/types/agentTypes';

export const fetchAgents = async ({
    page,
    page_size,
    search,
    status,
    parent_id,
    min_balance,
    max_balance,
    sort_by,
    sort_dir,
}: FetchAgentsParams) => {
    const params = new URLSearchParams();

    // List of all possible parameters
    const paramMap = {
        search,
        page,
        page_size,
        status,
        min_balance,
        max_balance,
        sort_by,
        sort_dir,
        parent_id,
    };

    // Loop through the parameters and append them if they are defined
    Object.entries(paramMap).forEach(([key, value]) => {
        if (value !== undefined) {
            params.append(key, value.toString());
        }
    });

    try {
        const res = await fetch(`${USER_API_BASE_URL}/agents?${params.toString()}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
        });

        if (!res.ok) {
            throw new Error(`Failed to fetch agents: ${res.statusText}`);
        }

        const data = await res.json();
        return data;
    } catch (error: unknown) {
        console.error('Error fetching agents:', error);
        if (error instanceof Error) {
            throw new Error(error.message || 'Failed to fetch agents');
        }
        throw new Error('Failed to fetch agents');
    }
};
export const submitAgent = async (
    payload: Partial<AgentAddDataType>,
): Promise<{ success: boolean; data?: AgentAddReponse; error?: string }> => {
    try {
        const res = await fetch(`${USER_API_BASE_URL}/agents`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const errorText = await res.text();
            return { success: false, error: errorText || 'API Error' };
        }
        const data = await res.json();
        return { success: true, data };
    } catch (error: unknown) {
        console.error('Submit tenant failed:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
};
export const getAgentById = async (
    agentId: string,
): Promise<{ success: boolean; data?: AgentGetByIdResponse; error?: string }> => {
    try {
        const response = await fetch(`${USER_API_BASE_URL}/agents/${agentId}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) {
            const errorText = await response.text();
            return { success: false, error: errorText || 'API Error' };
        }
        const data = await response.json();
        return { success: true, data };
    } catch (error: unknown) {
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
};
export const getAgentTransactions = async (agentId: string): Promise<TransactionTableDate> => {
    try {
        const response = await fetch(`${USER_API_BASE_URL}/agents/${agentId}/transactions`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) {
            throw new Error('Failed to agent transactions');
        }
        const data = await response.json();
        return data;
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.log(error.message);
        } else {
            console.log(error);
        }
        throw new Error('Failed to agent transactions');
    }
};
export const putAgentInformation = async (payload: AgentEditFormValues) => {
    try {
        const res = await fetch(`${USER_API_BASE_URL}/agents`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const errorText = await res.text();
            return { success: false, error: errorText || 'API Error' };
        }
        const data = await res.json();
        return { success: true, data };
    } catch (error: unknown) {
        console.error('Submit tenant failed:', error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: 'Unknown error occurred' };
    }
};
