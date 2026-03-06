export interface SettingsState {
  tenantId: string;
  isDirty: boolean;
}
export interface GetColorsResponseType {
  tenantId: string;
  theme_id: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  } | null;
  colors_configured: boolean;
  updated_at: number | null;
}

export interface PutColorsRequestType {
  colors: {
    primary?: string,
    secondary?: string,
    accent?: string,
    background?: string,
    text?: string
  },
  validate_accessibility?: boolean
}

export interface PutColorsResponseType {
  tenantId: string,
  colors: {
    primary: string,
    secondary: string,
    accent: string,
    background: string,
    text: string
  },
  validation: {
    valid: boolean,
    warnings: string[],
  },
  cache_cleared: boolean,
  css_regenerated: boolean,
  updated_at: boolean,
  updated_by: boolean
}