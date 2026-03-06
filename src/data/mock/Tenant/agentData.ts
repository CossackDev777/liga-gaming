const baseAgents = [
    {
        id: "990e8400-e29b-41d4-a716-446655440003",
        code: "AG001",
        name: "Premium Agent 1",
        username: "premium_agent_1",
        type: "credit_agent",
        status: "active",
        parent: {
            id: "880e8400-e29b-41d4-a716-446655440002",
            name: "Whitelabel Partner 1",
            type: "whitelabel"
        },
        contact: {
            email: "agent1@example.com",
            phone: "+1234567890"
        },
        balance: 75000.00,
        balance_currency: "USD",
        total_players: 450,
        pt_template_name: "Template B",
        created_at: 1731503883,
        last_login: 1742503883
    },
    {
        id: "990e8400-e29b-41d4-a716-446655440004",
        code: "AG001",
        name: "Premium Agent 1",
        username: "premium_agent_1",
        type: "credit_agent",
        status: "active",
        parent: {
            id: "880e8400-e29b-41d4-a716-446655440002",
            name: "Whitelabel Partner 1",
            type: "whitelabel"
        },
        contact: {
            email: "agent1@example.com",
            phone: "+1234567890"
        },
        balance: 75000.00,
        balance_currency: "USD",
        total_players: 450,
        pt_template_name: "Template B",
        created_at: 1731503883,
        last_login: 1742503883
    },
    {
        id: "990e8400-e29b-41d4-a716-446655440005",
        code: "AG001",
        name: "Premium Agent 1",
        username: "premium_agent_1",
        type: "credit_agent",
        status: "active",
        parent: {
            id: "880e8400-e29b-41d4-a716-446655440002",
            name: "Whitelabel Partner 1",
            type: "whitelabel"
        },
        contact: {
            email: "agent1@example.com",
            phone: "+1234567890"
        },
        balance: 75000.00,
        balance_currency: "USD",
        total_players: 450,
        pt_template_name: "Template B",
        created_at: 1731503883,
        last_login: 1742503883
    },
    {
        id: "990e8400-e29b-41d4-a716-446655440006",
        code: "AG001",
        name: "Premium Agent 1",
        username: "premium_agent_1",
        type: "credit_agent",
        status: "active",
        parent: {
            id: "880e8400-e29b-41d4-a716-446655440002",
            name: "Whitelabel Partner 1",
            type: "whitelabel"
        },
        contact: {
            email: "agent1@example.com",
            phone: "+1234567890"
        },
        balance: 75000.00,
        balance_currency: "USD",
        total_players: 450,
        pt_template_name: "Template B",
        created_at: 1731503883,
        last_login: 1742503883
    },
    {
        id: "990e8400-e29b-41d4-a716-446655440007",
        code: "AG001",
        name: "Premium Agent 1",
        username: "premium_agent_1",
        type: "credit_agent",
        status: "active",
        parent: {
            id: "880e8400-e29b-41d4-a716-446655440002",
            name: "Whitelabel Partner 1",
            type: "whitelabel"
        },
        contact: {
            email: "agent1@example.com",
            phone: "+1234567890"
        },
        balance: 75000.00,
        balance_currency: "USD",
        total_players: 450,
        pt_template_name: "Template B",
        created_at: 1731503883,
        last_login: 1742503883
    },
    {
        id: "990e8400-e29b-41d4-a716-446655440008",
        code: "AG001",
        name: "Premium Agent 1",
        username: "premium_agent_1",
        type: "credit_agent",
        status: "active",
        parent: {
            id: "880e8400-e29b-41d4-a716-446655440002",
            name: "Whitelabel Partner 1",
            type: "whitelabel"
        },
        contact: {
            email: "agent1@example.com",
            phone: "+1234567890"
        },
        balance: 75000.00,
        balance_currency: "USD",
        total_players: 450,
        pt_template_name: "Template B",
        created_at: 1731503883,
        last_login: 1742503883
    },
    {
        id: "990e8400-e29b-41d4-a716-446655440009",
        code: "AG001",
        name: "Premium Agent 1",
        username: "premium_agent_1",
        type: "credit_agent",
        status: "active",
        parent: {
            id: "880e8400-e29b-41d4-a716-446655440002",
            name: "Whitelabel Partner 1",
            type: "whitelabel"
        },
        contact: {
            email: "agent1@example.com",
            phone: "+1234567890"
        },
        balance: 75000.00,
        balance_currency: "USD",
        total_players: 450,
        pt_template_name: "Template B",
        created_at: 1731503883,
        last_login: 1742503883
    },
    {
        id: "990e8400-e29b-41d4-a716-446655440010",
        code: "AG001",
        name: "Premium Agent 1",
        username: "premium_agent_1",
        type: "credit_agent",
        status: "active",
        parent: {
            id: "880e8400-e29b-41d4-a716-446655440002",
            name: "Whitelabel Partner 1",
            type: "whitelabel"
        },
        contact: {
            email: "agent1@example.com",
            phone: "+1234567890"
        },
        balance: 75000.00,
        balance_currency: "USD",
        total_players: 450,
        pt_template_name: "Template B",
        created_at: 1731503883,
        last_login: 1742503883
    }
]

const baseAgentTransactions = [
    {
      transaction_id: "txn-001",
      type: "credit_in",
      amount: 100000.00,
      currency: "USD",
      balance_before: 0.00,
      balance_after: 100000.00,
      reference: "Initial credit allocation from parent",
      related_entity: {
        id: "880e8400-e29b-41d4-a716-446655440002",
        name: "Whitelabel Partner 1",
        type: "whitelabel"
      },
      status: 'Successful',
      created_at: 1731503883,
      created_by: "admin-user-123"
    },
    {
      transaction_id: "txn-002",
      type: "transfer_to_player",
      amount: 5000.00,
      currency: "USD",
      balance_before: 100000.00,
      balance_after: 95000.00,
      reference: "Credit transfer to player PL001",
      related_entity: {
        id: "player-456",
        name: "John Player",
        type: "player"
      },
      status: 'Failed',
      created_at: 1741503883,
      created_by: "agent-user-456"
    },
    {
      transaction_id: "txn-003",
      type: "credit_out",
      amount: 20000.00,
      currency: "USD",
      balance_before: 95000.00,
      balance_after: 75000.00,
      reference: "Settlement with parent tenant",
      related_entity: {
        id: "880e8400-e29b-41d4-a716-446655440002",
        name: "Whitelabel Partner 1",
        type: "whitelabel"
      },
      status: 'Successful',
      created_at: 1742503883,
      created_by: "admin-user-123"
    }
]

export const getMockAgents = () => {
    return baseAgents
}
export const getMockAgentByAgentId = (
    agentId: string,
    // include?: string[],
    // period?: string,
    // transaction_type?: string,
    // transaction_date_from?: number,
    // transaction_date_to?: number,
    // transaction_limit?: number
) => {
    const baseAllAgents = getMockAgents()
    const agent = baseAllAgents.find((baseAgent) => baseAgent.id === agentId);
    return agent
}
export const getMockAgentTransactions = () => {
    return baseAgentTransactions
}