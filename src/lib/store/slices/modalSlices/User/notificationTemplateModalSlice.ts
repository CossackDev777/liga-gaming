import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { NotificationTemplate } from "@/data/api/User/notificationTemplateApi";

interface NotificationTemplateModalState {
  isOpen: boolean;
  loading: boolean;
  error: string | null;
  isDirty: boolean;
  mode: "add" | "edit";
  templateData: Partial<NotificationTemplate>;
  templateId?: string;
  tenantId: string;
}

const initialTemplateData: Partial<NotificationTemplate> = {
  template_code: "",
  language: "en",
  channel: "email",
  category: "authentication",
  subject: "",
  content: "",
  content_format: "html",
  variables: {},
  is_active: true,
};

const initialState: NotificationTemplateModalState = {
  isOpen: false,
  loading: false,
  error: null,
  isDirty: false,
  mode: "add",
  templateData: initialTemplateData,
  templateId: undefined,
  tenantId: "",
};

const notificationTemplateModalSlice = createSlice({
  name: "notificationTemplateModal",
  initialState,
  reducers: {
    openModal: (state, action: PayloadAction<{ 
      mode: "add" | "edit"; 
      templateData?: Partial<NotificationTemplate>; 
      templateId?: string; 
      tenantId: string 
    }>) => {
      state.isOpen = true;
      state.mode = action.payload.mode;
      state.templateData = action.payload.templateData || initialTemplateData;
      state.templateId = action.payload.templateId;
      state.tenantId = action.payload.tenantId;
      state.isDirty = false;
      state.error = null;
    },
    closeModal: (state) => {
      state.isOpen = false;
      state.templateData = initialTemplateData;
      state.templateId = undefined;
      state.isDirty = false;
      state.error = null;
    },
    setMode: (state, action: PayloadAction<"add" | "edit">) => {
      state.mode = action.payload;
    },
    setIsDirty: (state, action: PayloadAction<boolean>) => {
      state.isDirty = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setTemplateData: (state, action: PayloadAction<Partial<NotificationTemplate>>) => {
      state.templateData = action.payload;
    },
  },
});

export const {
  openModal,
  closeModal,
  setMode,
  setIsDirty,
  setLoading,
  setError,
  setTemplateData,
} = notificationTemplateModalSlice.actions;

export default notificationTemplateModalSlice.reducer;