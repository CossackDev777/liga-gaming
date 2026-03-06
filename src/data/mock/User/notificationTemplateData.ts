import { v4 as uuid } from 'uuid';
import { getMockAdmins } from './adminTableData';

export interface NotificationTemplate {
  template_id: string;
  template_code: string;
  language: string;
  channel: 'email' | 'sms' | 'push';
  category: 'authentication' | 'security' | 'profile' | 'access';
  subject: string | null;
  content: string;
  content_format: 'plain' | 'markdown' | 'html';
  variables: Record<string, string>;
  is_active: boolean;
  created_at: number;
  updated_at: number;
  created_by: string;
}

export interface NotificationVariable {
  description: string;
  sample_value: string;
  required_for: string[];
}

export interface NotificationVariables {
  user: Record<string, NotificationVariable>;
  system: Record<string, NotificationVariable>;
  context: Record<string, NotificationVariable>;
}

export interface CreateNotificationTemplateData {
  template_code: string;
  language: string;
  channel: 'email' | 'sms' | 'push';
  category?: 'authentication' | 'security' | 'profile' | 'access';
  subject?: string | null;
  content: string;
  content_format?: 'plain' | 'markdown' | 'html';
  variables: Record<string, string>;
  is_active?: boolean;
  created_by?: string;
}

// Template configurations for generation
const templateConfigs = [
  // Authentication templates
  {
    code: 'password_reset',
    category: 'authentication',
    channel: 'email',
    subject: 'Reset Your Password',
    content:
      'Hello {{first_name}}, click here to reset your password: {{reset_link}}. This link expires in {{expiry_time}}.',
    variables: ['first_name', 'reset_link', 'expiry_time'],
  },
  {
    code: 'email_verification',
    category: 'authentication',
    channel: 'email',
    subject: 'Verify Your Email Address',
    content: 'Hello {{username}}, please verify your email by clicking: {{verification_link}}',
    variables: ['username', 'verification_link'],
  },
  {
    code: 'two_factor_auth',
    category: 'authentication',
    channel: 'sms',
    subject: null,
    content:
      'Your {{site_name}} verification code is: {{verification_code}}. This code expires in 10 minutes.',
    variables: ['verification_code', 'site_name'],
  },
  {
    code: 'login_success',
    category: 'authentication',
    channel: 'push',
    subject: 'Login Successful',
    content: "Welcome back! You've successfully logged into {{site_name}} from {{login_device}}.",
    variables: ['site_name', 'login_device'],
  },
  {
    code: 'account_locked',
    category: 'authentication',
    channel: 'email',
    subject: 'Account Temporarily Locked',
    content:
      'Your account has been locked due to multiple failed attempts. Contact {{support_email}} if needed.',
    variables: ['support_email'],
  },

  // Security templates
  {
    code: 'suspicious_login',
    category: 'security',
    channel: 'email',
    subject: 'Suspicious Login Activity',
    content:
      "We detected a login from {{login_device}} at {{login_ip}} on {{current_time}}. If this wasn't you, contact support.",
    variables: ['login_device', 'login_ip', 'current_time'],
  },
  {
    code: 'password_changed',
    category: 'security',
    channel: 'sms',
    subject: null,
    content:
      "{{site_name}}: Your password was changed on {{current_date}}. Contact {{support_email}} if this wasn't you.",
    variables: ['site_name', 'current_date', 'support_email'],
  },
  {
    code: 'device_authorization',
    category: 'security',
    channel: 'email',
    subject: 'New Device Authorization',
    content:
      'A new device is trying to access your account. Click {{verification_link}} to authorize or ignore if not you.',
    variables: ['verification_link'],
  },
  {
    code: 'security_alert',
    category: 'security',
    channel: 'push',
    subject: 'Security Alert',
    content:
      'Unusual activity detected on your {{site_name}} account. Please review your security settings.',
    variables: ['site_name'],
  },
  {
    code: 'ip_whitelist_update',
    category: 'security',
    channel: 'email',
    subject: 'IP Whitelist Updated',
    content:
      'Your IP whitelist has been updated. New IP: {{login_ip}}. Contact {{support_email}} with questions.',
    variables: ['login_ip', 'support_email'],
  },

  // Profile templates
  {
    code: 'welcome_email',
    category: 'profile',
    channel: 'email',
    subject: 'Welcome to {{site_name}}!',
    content:
      'Hi {{first_name}}, welcome to {{site_name}}! Your account has been successfully created.',
    variables: ['first_name', 'site_name'],
  },
  {
    code: 'profile_updated',
    category: 'profile',
    channel: 'sms',
    subject: null,
    content:
      "{{site_name}}: Your profile was updated on {{current_date}}. Contact support if you didn't make these changes.",
    variables: ['site_name', 'current_date'],
  },
  {
    code: 'account_deletion_warning',
    category: 'profile',
    channel: 'email',
    subject: 'Account Deletion Warning',
    content:
      'Your {{site_name}} account will be deleted in 30 days due to inactivity. Login to keep it active.',
    variables: ['site_name'],
  },
  {
    code: 'birthday_wishes',
    category: 'profile',
    channel: 'push',
    subject: 'Happy Birthday!',
    content: 'Happy Birthday {{first_name}}! Enjoy a special gift from {{site_name}}.',
    variables: ['first_name', 'site_name'],
  },
  {
    code: 'newsletter_subscription',
    category: 'profile',
    channel: 'email',
    subject: 'Newsletter Subscription Confirmed',
    content: "Thanks {{first_name}}! You're now subscribed to {{site_name}} newsletters.",
    variables: ['first_name', 'site_name'],
  },

  // Access templates
  {
    code: 'permission_granted',
    category: 'access',
    channel: 'email',
    subject: 'New Permissions Granted',
    content:
      "Hi {{first_name}}, you've been granted new permissions on {{site_name}}. Contact {{support_email}} with questions.",
    variables: ['first_name', 'site_name', 'support_email'],
  },
  {
    code: 'access_revoked',
    category: 'access',
    channel: 'sms',
    subject: null,
    content: '{{site_name}}: Your access permissions have been updated. Login to view changes.',
    variables: ['site_name'],
  },
  {
    code: 'team_invitation',
    category: 'access',
    channel: 'email',
    subject: 'Team Invitation',
    content:
      "You've been invited to join {{site_name}}! Click {{verification_link}} to accept the invitation.",
    variables: ['site_name', 'verification_link'],
  },
  {
    code: 'role_changed',
    category: 'access',
    channel: 'push',
    subject: 'Role Updated',
    content: 'Your role on {{site_name}} has been updated. Check your account for new permissions.',
    variables: ['site_name'],
  },
  {
    code: 'api_key_generated',
    category: 'access',
    channel: 'email',
    subject: 'New API Key Generated',
    content: 'A new API key was generated for your {{site_name}} account on {{current_date}}.',
    variables: ['site_name', 'current_date'],
  },
];

const languages = ['en', 'zh', 'th', 'es', 'fr'];
const channels: ('email' | 'sms' | 'push')[] = ['email', 'sms', 'push'];
const contentFormats: ('plain' | 'markdown' | 'html')[] = ['plain', 'markdown', 'html'];

function getVariableDescriptions(variableNames: string[]): Record<string, string> {
  const descriptions: Record<string, string> = {
    first_name: "User's first name",
    last_name: "User's last name",
    username: "User's username",
    email: "User's email address",
    site_name: 'Platform name from tenant config',
    support_email: 'Support email address',
    current_date: "Current date in user's timezone",
    current_time: "Current time in user's timezone",
    reset_link: 'Password reset URL with token',
    verification_link: 'Email verification URL',
    verification_code: '6-digit verification code',
    expiry_time: 'Time until link/code expires',
    login_device: 'Device name of login attempt',
    login_ip: 'IP address of login attempt',
  };

  return variableNames.reduce(
    (acc, name) => {
      acc[name] = descriptions[name] || `${name} variable description`;
      return acc;
    },
    {} as Record<string, string>,
  );
}

function getRealAdminIds(tenantId: string): string[] {
  const admins = getMockAdmins(tenantId);
  return admins.map((admin) => admin.admin_id);
}

export function generateMockNotificationTemplates(
  tenantId: string,
  count: number = 30,
): NotificationTemplate[] {
  const now = Math.floor(Date.now() / 1000);
  const templates: NotificationTemplate[] = [];
  const adminIds = getRealAdminIds(tenantId);

  for (let i = 0; i < count; i++) {
    const config = templateConfigs[i % templateConfigs.length];
    const isVariant = i >= templateConfigs.length;

    const language = languages[i % languages.length];
    const channel = isVariant
      ? channels[Math.floor(i / templateConfigs.length) % channels.length]
      : (config.channel as 'email' | 'sms' | 'push');
    const contentFormat = contentFormats[Math.floor(i / 7) % contentFormats.length];

    const templateCode = isVariant ? `${config.code}_${language}_${channel}` : config.code;

    const isActive = Math.random() > 0.15; // 85% active
    const createdDaysAgo = Math.floor(Math.random() * 365) + 1;
    const updatedDaysAgo = Math.floor(Math.random() * createdDaysAgo);

    const createdBy = adminIds[i % adminIds.length];

    const template: NotificationTemplate = {
      template_id: uuid(),
      template_code: templateCode,
      language: language,
      channel: channel,
      category: config.category as 'authentication' | 'security' | 'profile' | 'access',
      subject: channel === 'sms' ? null : config.subject,
      content: config.content,
      content_format: contentFormat,
      variables: getVariableDescriptions(config.variables),
      is_active: isActive,
      created_at: now - createdDaysAgo * 86400,
      updated_at: now - updatedDaysAgo * 86400,
      created_by: createdBy,
    };

    templates.push(template);
  }
  return templates;
}

declare global {
  var mockNotificationTemplatesGlobal: Record<string, NotificationTemplate[]> | undefined;
}

if (!globalThis.mockNotificationTemplatesGlobal) {
  globalThis.mockNotificationTemplatesGlobal = {};
}

const mockNotificationTemplates = globalThis.mockNotificationTemplatesGlobal;

export function getMockNotificationTemplates(tenantId: string): NotificationTemplate[] {
  if (!mockNotificationTemplates[tenantId]) {
    mockNotificationTemplates[tenantId] = generateMockNotificationTemplates(tenantId, 30);
  }

  return mockNotificationTemplates[tenantId];
}

export function getMockNotificationTemplateById(
  tenantId: string,
  templateId: string,
): NotificationTemplate | null {
  const templates = getMockNotificationTemplates(tenantId);
  const template = templates.find((template) => template.template_id === templateId);
  return template || null;
}

export function createMockNotificationTemplate(
  tenantId: string,
  templateData: CreateNotificationTemplateData,
): NotificationTemplate {
  const templates = getMockNotificationTemplates(tenantId);

  const adminIds = getRealAdminIds(tenantId);
  const createdBy = templateData.created_by || adminIds[0];

  const newTemplate: NotificationTemplate = {
    template_id: uuid(),
    template_code: templateData.template_code,
    language: templateData.language,
    channel: templateData.channel,
    category: templateData.category || 'authentication',
    subject: templateData.subject || null,
    content: templateData.content,
    content_format: templateData.content_format || 'plain',
    variables: templateData.variables,
    is_active: templateData.is_active !== undefined ? templateData.is_active : true,
    created_at: Math.floor(Date.now() / 1000),
    updated_at: Math.floor(Date.now() / 1000),
    created_by: createdBy,
  };

  templates.push(newTemplate);
  return newTemplate;
}

export function updateMockNotificationTemplate(
  tenantId: string,
  templateId: string,
  updates: Partial<NotificationTemplate>,
): NotificationTemplate | null {
  const templates = getMockNotificationTemplates(tenantId);
  const index = templates.findIndex((t) => t.template_id === templateId);

  if (index === -1) {
    return null;
  }

  templates[index] = {
    ...templates[index],
    ...updates,
    updated_at: Math.floor(Date.now() / 1000),
  };

  return templates[index];
}

export function deleteMockNotificationTemplate(tenantId: string, templateId: string): boolean {
  const templates = getMockNotificationTemplates(tenantId);
  const index = templates.findIndex((t) => t.template_id === templateId);
  if (index === -1) return false;

  // Soft delete - just mark as inactive (following the API docs pattern)
  templates[index].is_active = false;
  templates[index].updated_at = Math.floor(Date.now() / 1000);
  return true;
}

export const notificationVariables: NotificationVariables = {
  user: {
    username: {
      description: "User's username",
      sample_value: 'john_doe',
      required_for: ['registration', 'login'],
    },
    email: {
      description: "User's email address",
      sample_value: 'john@example.com',
      required_for: ['email_verification', 'password_reset'],
    },
    first_name: {
      description: "User's first name",
      sample_value: 'John',
      required_for: [],
    },
    last_name: {
      description: "User's last name",
      sample_value: 'Doe',
      required_for: [],
    },
  },
  system: {
    site_name: {
      description: 'Platform name from tenant config',
      sample_value: 'Gaming Platform',
      required_for: ['all'],
    },
    support_email: {
      description: 'Support email address',
      sample_value: 'support@example.com',
      required_for: ['all'],
    },
    current_date: {
      description: "Current date in user's timezone",
      sample_value: '2024-01-29',
      required_for: [],
    },
    current_time: {
      description: "Current time in user's timezone",
      sample_value: '14:30',
      required_for: [],
    },
  },
  context: {
    reset_link: {
      description: 'Password reset URL with token',
      sample_value: 'https://example.com/reset/token123',
      required_for: ['password_reset'],
    },
    verification_code: {
      description: '6-digit verification code',
      sample_value: '123456',
      required_for: ['email_verification', 'phone_verification'],
    },
    verification_link: {
      description: 'Email verification URL',
      sample_value: 'https://example.com/verify/token456',
      required_for: ['email_verification'],
    },
    expiry_time: {
      description: 'Time until link/code expires',
      sample_value: '24 hours',
      required_for: ['password_reset', 'email_verification'],
    },
    login_ip: {
      description: 'IP address of login attempt',
      sample_value: '192.168.1.100',
      required_for: ['suspicious_login'],
    },
    login_device: {
      description: 'Device name of login attempt',
      sample_value: 'Chrome on Windows',
      required_for: ['new_device_login'],
    },
  },
};

export function getMockNotificationVariables(): NotificationVariables {
  return notificationVariables;
}
