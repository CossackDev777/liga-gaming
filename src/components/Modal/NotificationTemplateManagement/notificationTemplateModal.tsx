'use client';

import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { Formik, Form, useField, FieldArray } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';
import { RadioButtonGroup } from '@/components/Forms/FormFields/RadioButtonGroup';
import { ToggleSwitchFormGroup } from '@/components/Forms/FormFields/ToggleSwitchFormGroup';
import { FormikDirtyTracker } from '@/components/Forms/FormikDirtyTracker';
import { RichTextEditor } from '@/components/Forms/FormFields/RichTextEditor';
import {
  openModal as openConfirmCloseModal,
  setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
  closeModal,
  setIsDirty,
  setMode,
} from '@/lib/store/slices/modalSlices/User/notificationTemplateModalSlice';
import {
  addTemplate,
  updateTemplate,
} from '@/lib/store/slices/tableSlices/User/notificationTemplateSlice';
import { RootState } from '@/lib/store';
import {
  createNotificationTemplate,
  NotificationTemplate,
  updateNotificationTemplate,
} from '@/data/api/User/notificationTemplateApi';

interface VariableEntry {
  key: string;
  value: string;
}

interface FormikSubmitHandlerParams {
  setFieldError: (field: string, message: string) => void;
  resetForm: () => void;
  setStatus: (status: string | null) => void;
}

const VariablesFormGroup = ({ name }: { name: string }) => {
  const [field, , helpers] = useField<Record<string, string>>(name);

  const [variablesArray, setVariablesArray] = useState<VariableEntry[]>(() => {
    return Object.entries(field.value || {}).map(([key, value]) => ({
      key,
      value: value as string,
    }));
  });

  const updateFormikField = (variables: VariableEntry[]) => {
    const variablesObject = variables.reduce(
      (acc, { key, value }) => {
        if (key.trim()) {
          acc[key.trim()] = value;
        }
        return acc;
      },
      {} as Record<string, string>,
    );
    helpers.setValue(variablesObject);
  };

  const updateVariables = (newVariables: VariableEntry[]) => {
    setVariablesArray(newVariables);
    updateFormikField(newVariables);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-[#757575]">Variables</label>
        <button
          type="button"
          onClick={() => {
            const newVariables = [...variablesArray, { key: '', value: '' }];
            updateVariables(newVariables);
          }}
          className="flex items-center gap-2 rounded-md bg-[#2463EB] px-[10px] py-[6px] text-sm text-white hover:bg-blue-600"
        >
          <Plus className="h-4 w-4" />
          Add Variable
        </button>
      </div>

      <FieldArray name="variablesArray">
        {() => (
          <div className="space-y-3">
            {variablesArray.length === 0 && (
              <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-2">
                <div>
                  <input
                    type="text"
                    placeholder="Key"
                    onChange={(e) => {
                      const newVariables = [{ key: e.target.value, value: '' }];
                      updateVariables(newVariables);
                    }}
                    className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Value"
                    onChange={(e) => {
                      const currentKey = variablesArray[0]?.key || '';
                      const newVariables = [{ key: currentKey, value: e.target.value }];
                      updateVariables(newVariables);
                    }}
                    className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {variablesArray.map((variable, index) => (
              <div key={index} className="grid grid-cols-1 items-end gap-3 md:grid-cols-2">
                <div>
                  <input
                    type="text"
                    value={variable.key}
                    onChange={(e) => {
                      const newVariables = [...variablesArray];
                      newVariables[index] = {
                        ...newVariables[index],
                        key: e.target.value,
                      };
                      updateVariables(newVariables);
                    }}
                    placeholder="Key"
                    className="w-full rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={variable.value}
                      onChange={(e) => {
                        const newVariables = [...variablesArray];
                        newVariables[index] = {
                          ...newVariables[index],
                          value: e.target.value,
                        };
                        updateVariables(newVariables);
                      }}
                      placeholder="Value"
                      className="flex-1 rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 focus:border-transparent focus:ring-2 focus:ring-[#2463eb] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newVariables = variablesArray.filter((_, i) => i !== index);
                        updateVariables(newVariables);
                      }}
                      className="rounded-md px-3 py-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </FieldArray>
    </div>
  );
};

const validationSchema = Yup.object({
  template_code: Yup.string()
    .min(3, 'Template code must be at least 3 characters')
    .max(50, 'Template code must be at most 50 characters')
    .matches(/^[a-zA-Z0-9_]+$/, 'Template code can only contain letters, numbers, and underscores')
    .required('Template code is required'),
  language: Yup.string().required('Language is required'),
  channel: Yup.string().required('Channel is required'),
  subject: Yup.string().when('channel', {
    is: (channel: string) => channel === 'email',
    then: (schema) => schema.required('Subject is required for email templates'),
    otherwise: (schema) => schema,
  }),
  content: Yup.string().min(1, 'Content is required').required('Content is required'),
  content_format: Yup.string().required('Content format is required'),
  category: Yup.string().required('Category is required'),
  variables: Yup.object().required('Variables are required'),
  is_active: Yup.boolean(),
});

export default function NotificationTemplateModal() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const { isOpen, isDirty, mode, templateData, templateId, tenantId } = useSelector(
    (state: RootState) => state.notificationTemplateModal,
  );

  const currentAdminId = `admin-${tenantId}-1`;

  const initialValues = {
    template_code: templateData?.template_code || '',
    language: templateData?.language || 'en',
    channel: templateData?.channel || 'email',
    subject: templateData?.subject || '',
    content: templateData?.content || '',
    content_format: templateData?.content_format || 'html',
    category: templateData?.category || 'authentication',
    variables: templateData?.variables || {},
    is_active: templateData?.is_active ?? true,
  };

  const handleSubmit = async (
    values: typeof initialValues,
    { setFieldError, resetForm, setStatus }: FormikSubmitHandlerParams,
  ) => {
    if (!tenantId) {
      toast.error('No tenant selected');
      return;
    }

    setLoading(true);
    setStatus(null);

    try {
      if (mode === 'edit' && templateId) {
        await updateNotificationTemplate({
          tenantId,
          templateId,
          template_code: values.template_code,
          subject: values.subject || undefined,
          content: values.content,
          content_format: values.content_format as 'plain' | 'markdown' | 'html',
          variables: values.variables,
          category: values.category as 'authentication' | 'security' | 'profile' | 'access',
          is_active: values.is_active,
        });

        const updatedTemplate: NotificationTemplate = {
          template_id: templateId,
          template_code: values.template_code,
          language: templateData?.language || values.language || 'en',
          channel: templateData?.channel || 'email',
          category: values.category as 'authentication' | 'security' | 'profile' | 'access',
          subject: values.subject || null,
          content: values.content,
          content_format: values.content_format as 'plain' | 'markdown' | 'html',
          variables: values.variables,
          is_active: values.is_active,
          created_at: templateData?.created_at || Math.floor(Date.now() / 1000),
          updated_at: Math.floor(Date.now() / 1000),
          created_by: templateData?.created_by || currentAdminId,
        };

        dispatch(updateTemplate(updatedTemplate));
        toast.success('Template updated successfully!');
      } else {
        const response = await createNotificationTemplate({
          tenantId,
          template_code: values.template_code,
          language: values.language,
          channel: values.channel as 'email' | 'sms' | 'push',
          subject: values.subject || undefined,
          content: values.content,
          content_format: values.content_format as 'plain' | 'markdown' | 'html',
          category: values.category as 'authentication' | 'security' | 'profile' | 'access',
          variables: values.variables,
          is_active: values.is_active,
        });

        const templateData = response.template || response;

        if (templateData && templateData.template_id) {
          const fullTemplateData: NotificationTemplate = {
            template_id: templateData.template_id,
            template_code: values.template_code,
            language: values.language,
            channel: values.channel as 'email' | 'sms' | 'push',
            category: values.category as 'authentication' | 'security' | 'profile' | 'access',
            subject: values.subject || null,
            content: values.content,
            content_format: values.content_format as 'plain' | 'markdown' | 'html',
            variables: values.variables,
            is_active: values.is_active,
            created_at: templateData.timestamp || Math.floor(Date.now() / 1000),
            updated_at: templateData.timestamp || Math.floor(Date.now() / 1000),
            created_by: currentAdminId,
          };

          dispatch(addTemplate(fullTemplateData));
          toast.success('Template created successfully!');
        } else {
          console.error('Invalid template response structure:', response);
          console.error('Template data structure:', templateData);
          throw new Error('Invalid response format - missing template data');
        }
      }

      resetForm();
      dispatch(setIsDirty(false));
      dispatch(closeModal());
    } catch (err: unknown) {
      let errorMessage = 'Failed to save template';

      if (err instanceof Error && err.message) {
        if (err.message.includes('already exists') || err.message.includes('duplicate')) {
          errorMessage = 'Template code already exists for this language and channel';
          setFieldError('template_code', 'This template code is already taken');
        } else if (err.message.includes('TEMPLATE_CODE_EXISTS')) {
          errorMessage = 'Template code already exists';
          setFieldError('template_code', 'This template code is already taken');
        } else if (err.message.includes('INVALID_LANGUAGE')) {
          errorMessage = 'Invalid language selected';
          setFieldError('language', 'Please select a valid language');
        } else if (err.message.includes('INVALID_CHANNEL')) {
          errorMessage = 'Invalid channel selected';
          setFieldError('channel', 'Please select a valid channel');
        } else if (err.message.includes('INVALID_CATEGORY')) {
          errorMessage = 'Invalid category selected';
          setFieldError('category', 'Please select a valid category');
        } else if (err.message.includes('CONTENT_TOO_SHORT')) {
          errorMessage = 'Content is too short';
          setFieldError('content', 'Content must be at least 10 characters');
        } else if (err.message.includes('SUBJECT_REQUIRED')) {
          errorMessage = 'Subject is required for email templates';
          setFieldError('subject', 'Subject is required for email templates');
        } else {
          errorMessage = err.message;
        }
      }

      toast.error(errorMessage);
      setStatus(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (isDirty) {
      dispatch(setCloseConfirmedModal('notificationTemplateModal'));
      dispatch(openConfirmCloseModal());
    } else {
      dispatch(setMode('add'));
      dispatch(closeModal());
    }
  };

  const languageOptions = [
    { label: 'EN', value: 'en' },
    { label: 'ZH', value: 'zh' },
    { label: 'TH', value: 'th' },
    { label: 'ES', value: 'es' },
    { label: 'FR', value: 'fr' },
  ];

  const formatOptions = [
    { label: 'Plain Text', value: 'plain' },
    { label: 'Markdown', value: 'markdown' },
    { label: 'HTML', value: 'html' },
  ];

  const categoryOptions = [
    { label: 'Authentication', value: 'authentication' },
    { label: 'Security', value: 'security' },
    { label: 'Profile', value: 'profile' },
    { label: 'Access', value: 'access' },
  ];

  return (
    <ModalWrapper
      isOpen={isOpen}
      onClose={handleClose}
      addClass="max-w-[720px] max-h-[90vh] overflow-y-auto"
    >
      <div className="flex flex-col gap-5">
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isSubmitting, status }) => {
            const isButtonDisabled = loading || isSubmitting || !tenantId;

            return (
              <Form>
                <FormikDirtyTracker onDirtyChange={(dirty) => dispatch(setIsDirty(dirty))} />

                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-[16px] leading-[30px] font-medium text-[#212121]">
                    {mode === 'edit'
                      ? 'Edit Notification Template'
                      : 'Create Notification Template'}
                  </h2>
                  <button type="button" onClick={handleClose}>
                    <X className="h-5 w-5 text-gray-500 hover:text-black" />
                  </button>
                </div>

                <div className="space-y-4 overflow-visible">
                  {mode !== 'edit' && (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <InputTextFormGroup
                        name="template_code"
                        label="Template Code"
                        placeholder="Template Code"
                        required
                      />

                      <SelectFormGroup
                        name="language"
                        label="Language"
                        options={languageOptions}
                        placeholder="Select language"
                        required
                      />
                    </div>
                  )}

                  {mode !== 'edit' && (
                    <RadioButtonGroup
                      name="channel"
                      label="Channel"
                      options={[
                        { label: 'Email', value: 'email' },
                        { label: 'SMS', value: 'sms' },
                        { label: 'Push', value: 'push' },
                      ]}
                      required
                    />
                  )}

                  <InputTextFormGroup
                    name="subject"
                    label="Subject"
                    placeholder="Enter subject..."
                    required
                  />

                  <RichTextEditor
                    name="content"
                    label="Content"
                    placeholder="Content..."
                    required
                  />

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <SelectFormGroup
                      name="content_format"
                      label="Format"
                      options={formatOptions}
                      placeholder="Select format"
                      required
                    />

                    <SelectFormGroup
                      name="category"
                      label="Category"
                      options={categoryOptions}
                      placeholder="Select category"
                      required
                    />
                  </div>

                  <VariablesFormGroup name="variables" />

                  {mode !== 'add' && (
                    <ToggleSwitchFormGroup name="is_active" label="Activation Status" />
                  )}
                </div>

                {status && <p className="mt-4 text-sm text-red-600">{status}</p>}

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm hover:bg-gray-100"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    disabled={isButtonDisabled}
                    className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50 disabled:hover:bg-[#2463EB]"
                  >
                    {loading || isSubmitting ? 'Saving...' : mode === 'edit' ? 'Update' : 'Save'}
                  </button>
                </div>
              </Form>
            );
          }}
        </Formik>
      </div>
    </ModalWrapper>
  );
}
