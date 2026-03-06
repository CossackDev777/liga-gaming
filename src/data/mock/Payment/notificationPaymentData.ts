import { v4 as uuid } from 'uuid';

export interface NotificationTemplateResponse {
  template_id: string;
  template_code: string;
  template_name: string;
  event_type: string;
  channel: string;
  language: string;
  subject?: string;
  content: string;
  variables: string[];
  is_active: boolean;
  priority: number;
  usage_stats?: {
    last_used: number;
    usage_count: number;
  };
  created_at: number;
  updated_at: number;
  created_by: string;
  updated_by?: string;
}

export interface CreateTemplateParams {
  template_code: string;
  template_name: string;
  event_type: string;
  channel: string;
  language: string;
  subject?: string;
  content: string;
  variables: string[];
  is_active?: boolean;
  priority?: number;
}

export interface UpdateTemplateParams {
  template_name?: string;
  subject?: string;
  content?: string;
  variables?: string[];
  is_active?: boolean;
  priority?: number;
}

export interface EventTypeInfo {
  event_type: string;
  description: string;
  category: string;
  variables: string[];
  channels: string[];
}

export interface VariableInfo {
  name: string;
  type: string;
  description: string;
  example: string;
  category: string;
}

// Payment Event Types
export const paymentEventTypes: EventTypeInfo[] = [
  {
    event_type: "DEPOSIT_APPROVED",
    description: "Sent when a deposit is successfully processed",
    category: "deposit",
    variables: [
      "transaction_id",
      "amount",
      "currency",
      "payment_method",
      "reference_number",
      "deposit_date",
      "user_name",
      "company_name"
    ],
    channels: ["EMAIL", "SMS", "PUSH", "IN_APP"]
  },
  {
    event_type: "DEPOSIT_REJECTED",
    description: "Sent when a deposit fails or is rejected",
    category: "deposit",
    variables: [
      "transaction_id",
      "amount",
      "currency",
      "payment_method",
      "rejection_reason",
      "deposit_date",
      "user_name",
      "company_name"
    ],
    channels: ["EMAIL", "SMS", "PUSH", "IN_APP"]
  },
  {
    event_type: "WITHDRAWAL_APPROVED",
    description: "Sent when a withdrawal request is approved",
    category: "withdrawal",
    variables: [
      "transaction_id",
      "amount",
      "currency",
      "bank_name",
      "account_number_masked",
      "reference_number",
      "withdrawal_date",
      "processing_time",
      "user_name",
      "company_name"
    ],
    channels: ["EMAIL", "SMS", "PUSH", "IN_APP"]
  },
  {
    event_type: "WITHDRAWAL_REJECTED",
    description: "Sent when a withdrawal request is rejected",
    category: "withdrawal",
    variables: [
      "transaction_id",
      "amount",
      "currency",
      "rejection_reason",
      "withdrawal_date",
      "user_name",
      "company_name"
    ],
    channels: ["EMAIL", "SMS", "PUSH", "IN_APP"]
  },
  {
    event_type: "RECEIPT_UPLOADED",
    description: "Sent when player uploads payment receipt",
    category: "deposit",
    variables: [
      "transaction_id",
      "amount",
      "currency",
      "upload_date",
      "user_name",
      "company_name"
    ],
    channels: ["EMAIL", "SMS", "PUSH", "IN_APP"]
  },
  {
    event_type: "MANUAL_APPROVAL_REQUIRED",
    description: "Sent when transaction needs admin review",
    category: "review",
    variables: [
      "transaction_id",
      "amount",
      "currency",
      "transaction_type",
      "review_reason",
      "user_name",
      "company_name"
    ],
    channels: ["EMAIL", "SMS", "PUSH", "IN_APP"]
  },
  {
    event_type: "DISPUTE_OPENED",
    description: "Sent when payment dispute is initiated",
    category: "dispute",
    variables: [
      "transaction_id",
      "dispute_id",
      "amount",
      "currency",
      "dispute_reason",
      "dispute_date",
      "user_name",
      "company_name"
    ],
    channels: ["EMAIL", "SMS", "PUSH", "IN_APP"]
  },
  {
    event_type: "DISPUTE_RESOLVED",
    description: "Sent when dispute resolution is completed",
    category: "dispute",
    variables: [
      "transaction_id",
      "dispute_id",
      "amount",
      "currency",
      "resolution",
      "resolution_date",
      "user_name",
      "company_name"
    ],
    channels: ["EMAIL", "SMS", "PUSH", "IN_APP"]
  }
];

// Variable definitions by event type
export const variableDefinitions: Record<string, VariableInfo[]> = {
  "DEPOSIT_APPROVED": [
    {
      name: "transaction_id",
      type: "string",
      description: "Unique transaction identifier",
      example: "TXN-123456789",
      category: "transaction"
    },
    {
      name: "amount",
      type: "number",
      description: "Transaction amount",
      example: "100.00",
      category: "transaction"
    },
    {
      name: "currency",
      type: "string",
      description: "Currency code",
      example: "USD",
      category: "transaction"
    },
    {
      name: "payment_method",
      type: "string",
      description: "Payment method used",
      example: "Credit Card - Visa ****1234",
      category: "payment"
    },
    {
      name: "reference_number",
      type: "string",
      description: "Payment reference number",
      example: "REF-987654321",
      category: "payment"
    },
    {
      name: "deposit_date",
      type: "string",
      description: "Date of deposit",
      example: "2025-01-20 14:30:00",
      category: "transaction"
    },
    {
      name: "user_name",
      type: "string",
      description: "Player username",
      example: "john_doe",
      category: "user"
    },
    {
      name: "company_name",
      type: "string",
      description: "Tenant company name",
      example: "Gaming Platform Ltd",
      category: "tenant"
    }
  ]
  // Other event types would have similar variable definitions
};

// Sample templates
const sampleTemplates: NotificationTemplateResponse[] = [
  {
    template_id: "tpl-123e4567",
    template_code: "DEPOSIT_CONFIRMATION_EMAIL_EN",
    template_name: "Deposit Confirmation Email (English)",
    event_type: "DEPOSIT_APPROVED",
    channel: "EMAIL",
    language: "en-US",
    subject: "Your deposit of {{amount}} {{currency}} is confirmed",
    content: `Dear {{user_name}},

We are pleased to confirm that your deposit has been successfully processed.

Transaction Details:
- Amount: {{amount}} {{currency}}
- Transaction ID: {{transaction_id}}
- Date: {{deposit_date}}
- Payment Method: {{payment_method}}

The funds are now available in your account.

Thank you for choosing our platform.

Best regards,
{{company_name}}`,
    variables: ["amount", "currency", "transaction_id", "user_name", "deposit_date", "payment_method", "company_name"],
    is_active: true,
    priority: 1,
    usage_stats: {
      last_used: 1742503000,
      usage_count: 1523
    },
    created_at: 1741899083,
    updated_at: 1742400000,
    created_by: "admin@tenant.com"
  },
  {
    template_id: "tpl-234e5678",
    template_code: "WITHDRAWAL_APPROVED_SMS_EN",
    template_name: "Withdrawal Approved SMS (English)",
    event_type: "WITHDRAWAL_APPROVED",
    channel: "SMS",
    language: "en-US",
    content: "Your withdrawal of {{amount}} {{currency}} has been approved. Ref: {{transaction_id}}. It will be processed within {{processing_time}}.",
    variables: ["amount", "currency", "transaction_id", "processing_time"],
    is_active: true,
    priority: 1,
    usage_stats: {
      last_used: 1742502000,
      usage_count: 892
    },
    created_at: 1741899083,
    updated_at: 1742300000,
    created_by: "admin@tenant.com"
  },
  {
    template_id: "tpl-345e6789",
    template_code: "DEPOSIT_REJECTED_EMAIL_EN",
    template_name: "Deposit Rejected Email (English)",
    event_type: "DEPOSIT_REJECTED",
    channel: "EMAIL",
    language: "en-US",
    subject: "Deposit Failed - {{transaction_id}}",
    content: `Dear {{user_name}},

We regret to inform you that your deposit could not be processed.

Transaction Details:
- Amount: {{amount}} {{currency}}
- Transaction ID: {{transaction_id}}
- Date: {{deposit_date}}
- Reason: {{rejection_reason}}

Please contact our support team for assistance or try again with a different payment method.

Best regards,
{{company_name}}`,
    variables: ["user_name", "amount", "currency", "transaction_id", "deposit_date", "rejection_reason", "company_name"],
    is_active: true,
    priority: 1,
    usage_stats: {
      last_used: 1742501000,
      usage_count: 234
    },
    created_at: 1741899083,
    updated_at: 1742200000,
    created_by: "admin@tenant.com"
  }
];

declare global {
  var mockNotificationPaymentTemplatesGlobal: Record<string, NotificationTemplateResponse[]> | undefined;
}

if (!globalThis.mockNotificationPaymentTemplatesGlobal) {
  globalThis.mockNotificationPaymentTemplatesGlobal = {};
}

const mockTenantPaymentTemplates = globalThis.mockNotificationPaymentTemplatesGlobal;

export function getMockNotificationTemplates(tenantId: string): NotificationTemplateResponse[] {
  
  if (!mockTenantPaymentTemplates[tenantId]) {
    mockTenantPaymentTemplates[tenantId] = sampleTemplates.map(template => ({
      ...template,
      template_id: `tpl-${uuid()}`,
    }));
  } else {
  }
  
  return mockTenantPaymentTemplates[tenantId];
}

export function createMockNotificationTemplate(
  tenantId: string,
  templateData: CreateTemplateParams
): NotificationTemplateResponse {
  if (!mockTenantPaymentTemplates[tenantId]) {
    mockTenantPaymentTemplates[tenantId] = [];
  }
  
  const now = Math.floor(Date.now() / 1000);
  
  const newTemplate: NotificationTemplateResponse = {
    template_id: `tpl-${uuid()}`,
    template_code: templateData.template_code,
    template_name: templateData.template_name,
    event_type: templateData.event_type,
    channel: templateData.channel,
    language: templateData.language,
    subject: templateData.subject,
    content: templateData.content,
    variables: templateData.variables,
    is_active: templateData.is_active ?? true,
    priority: templateData.priority ?? 10,
    created_at: now,
    updated_at: now,
    created_by: "admin@tenant.com"
  };
  
  mockTenantPaymentTemplates[tenantId].push(newTemplate);
  return newTemplate;
}

export function updateMockNotificationTemplate(
  tenantId: string,
  templateId: string,
  updateData: UpdateTemplateParams
): boolean {
  if (!mockTenantPaymentTemplates[tenantId]) {
    return false;
  }
  
  const templateIndex = mockTenantPaymentTemplates[tenantId].findIndex(t => t.template_id === templateId);
  if (templateIndex === -1) {
    return false;
  }
  
  const now = Math.floor(Date.now() / 1000);
  
  mockTenantPaymentTemplates[tenantId][templateIndex] = {
    ...mockTenantPaymentTemplates[tenantId][templateIndex],
    ...updateData,
    updated_at: now,
    updated_by: "admin@tenant.com"
  };
  
  return true;
}

export function deleteMockNotificationTemplate(
  tenantId: string,
  templateId: string
): boolean {
  if (!mockTenantPaymentTemplates[tenantId]) {
    return false;
  }
  
  const templateIndex = mockTenantPaymentTemplates[tenantId].findIndex(t => t.template_id === templateId);
  if (templateIndex === -1) {
    return false;
  }
  
  const now = Math.floor(Date.now() / 1000);
  mockTenantPaymentTemplates[tenantId][templateIndex] = {
    ...mockTenantPaymentTemplates[tenantId][templateIndex],
    is_active: false,
    updated_at: now,
    updated_by: "admin@tenant.com"
  };
  
  return true;
}

export function getMockNotificationTemplate(
  tenantId: string,
  templateId: string
): NotificationTemplateResponse | null {
  if (!mockTenantPaymentTemplates[tenantId]) {
    return null;
  }
  
  return mockTenantPaymentTemplates[tenantId].find(t => t.template_id === templateId) || null;
}

export function getEventTypeVariables(eventType: string): VariableInfo[] {
  return variableDefinitions[eventType] || [];
}