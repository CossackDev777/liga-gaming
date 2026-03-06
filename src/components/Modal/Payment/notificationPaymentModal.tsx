'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { X, Edit } from 'lucide-react';
import { Formik, Form, useField } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';

import ModalWrapper from '../ModalWrapper';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';
import { TextAreaFormGroup } from '@/components/Forms/FormFields/TextAreaFormField';
import { ToggleSwitchFormGroup } from '@/components/Forms/FormFields/ToggleSwitchFormGroup';
import { FormikDirtyTracker } from '@/components/Forms/FormikDirtyTracker';
import ConfirmDialog from '@/components/Dialog/ConfirmDialog';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import {
    closeModal,
    setIsDirty,
    setMode,
    setLoading,
    setError,
} from '@/lib/store/slices/modalSlices/Payment/notificationPaymentModalSlice';
import {
    addTemplate,
    updateTemplate,
} from '@/lib/store/slices/tableSlices/Payment/notificationPaymentSlice';
import { RootState } from '@/lib/store';
import {
    createNotificationTemplate,
    updateNotificationTemplate,
    fetchEventTypes,
    fetchTemplateVariables,
    getChannelOptions,
    getLanguageOptions,
    getStaticEventTypeOptions,
} from '@/data/api/Payment/notificationPaymentTable';
import {
    EventTypeInfo,
    VariableInfo,
    NotificationTemplateResponse,
    CreateTemplateParams,
    UpdateTemplateParams,
} from '@/types/paymentTypes';

interface FormValues extends CreateTemplateParams {
    event_type_display: string;
    channel_display: string;
    language_display: string;
    subject_display: string;
    content_display: string;
    is_active_display: boolean;
    variables_display: string;
}

const createValidationSchema = Yup.object({
    template_name: Yup.string().required('Template name is required'),
    template_code: Yup.string()
        .required('Template code is required')
        .matches(/^[A-Z0-9_]+$/, 'Template code must be uppercase alphanumeric and underscore only')
        .min(10, 'Template code must be at least 10 characters')
        .max(100, 'Template code cannot exceed 100 characters'),
    event_type: Yup.string().required('Event type is required'),
    channel: Yup.string().required('Channel is required'),
    language: Yup.string().required('Language is required'),
    subject: Yup.string().required('Subject is required'),
    content: Yup.string()
        .required('Content is required')
        .max(10000, 'Content cannot exceed 10000 characters'),
    variables: Yup.array().min(1, 'At least one variable is required'),
    priority: Yup.number()
        .min(1, 'Priority must be at least 1')
        .max(100, 'Priority cannot exceed 100')
        .required('Priority is required'),
});

const editValidationSchema = Yup.object({
    template_name: Yup.string().required('Template name is required'),
    subject: Yup.string().required('Subject is required'),
    content: Yup.string()
        .required('Content is required')
        .max(10000, 'Content cannot exceed 10000 characters'),
    variables: Yup.array().min(1, 'At least one variable is required'),
    priority: Yup.number()
        .min(1, 'Priority must be at least 1')
        .max(100, 'Priority cannot exceed 100')
        .required('Priority is required'),
});

const EventTypeWatcher = ({
    eventType,
    onEventTypeChange,
}: {
    eventType: string;
    onEventTypeChange: (eventType: string) => void;
}) => {
    useEffect(() => {
        if (eventType) {
            onEventTypeChange(eventType);
        }
    }, [eventType, onEventTypeChange]);

    return null;
};

const DynamicVariablesViewGroup = ({
    availableVariables,
}: {
    availableVariables: VariableInfo[];
}) => {
    return (
        <div className="space-y-2">
            <label className="font-medium text-[#757575]">Dynamic Variables</label>
            <div className="relative">
                <select
                    className="w-full cursor-pointer appearance-none rounded-md border border-[#e0e0e0] bg-white p-2 text-[#212121]"
                    onChange={() => {}}
                    value=""
                >
                    <option value="">Available variables (view only)</option>
                    {availableVariables.map((variable) => (
                        <option key={variable.name} value={variable.name}>
                            {variable.name} - {variable.description || 'No description'}
                        </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg
                        className="h-4 w-4 fill-current"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                    >
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                </div>
            </div>
        </div>
    );
};

const DynamicVariablesFormGroup = ({
    name,
    availableVariables,
    mode = 'add',
}: {
    name: string;
    availableVariables: VariableInfo[];
    mode?: 'add' | 'edit';
}) => {
    const [field, , helpers] = useField<string[]>(name);

    const toggleVariable = (variable: string) => {
        const currentVariables = field.value || [];
        const isSelected = currentVariables.includes(variable);

        if (isSelected) {
            helpers.setValue(currentVariables.filter((v) => v !== variable));
        } else {
            helpers.setValue([...currentVariables, variable]);
        }
    };

    if (mode === 'edit') {
        const variableOptions = availableVariables.map((variable) => ({
            label: variable.name,
            value: variable.name,
        }));

        return (
            <SelectFormGroup
                name="variables_display"
                label="Dynamic Variables"
                options={variableOptions}
                placeholder="Available variables"
                disabled={false}
                required={true}
                addClassName="min-h-[40px]"
            />
        );
    }

    return (
        <div className="space-y-2">
            <div className="flex items-start gap-3">
                <label className="mt-1 font-medium whitespace-nowrap text-[#757575]">
                    Dynamic Variables: <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                    {availableVariables.map((variable) => {
                        const isSelected = (field.value || []).includes(variable.name);
                        return (
                            <button
                                key={variable.name}
                                type="button"
                                onClick={() => toggleVariable(variable.name)}
                                className={`rounded px-3 py-1 text-sm transition-colors ${
                                    isSelected
                                        ? 'border border-blue-300 bg-blue-100 text-blue-800'
                                        : 'border border-gray-300 bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                                title={variable.description || variable.name}
                            >
                                {variable.name}
                            </button>
                        );
                    })}
                </div>
            </div>
            {availableVariables.length === 0 && (
                <p className="text-sm text-gray-500">No variables available for this event type</p>
            )}
        </div>
    );
};

export default function NotificationTemplateModal() {
    const dispatch = useDispatch();
    const [showEditConfirm, setShowEditConfirm] = useState(false);
    const [pendingFormValues, setPendingFormValues] = useState<FormValues | null>(null);
    const [eventTypes, setEventTypes] = useState<EventTypeInfo[]>([]);
    const [availableVariables, setAvailableVariables] = useState<VariableInfo[]>([]);
    const [loadingEventTypes, setLoadingEventTypes] = useState(false);

    const { isOpen, isDirty, mode, templateData, templateId, loading, error } = useSelector(
        (state: RootState) => state.notificationPaymentModal,
    );

    const loadEventTypes = useCallback(async () => {
        setLoadingEventTypes(true);
        try {
            const response = await fetchEventTypes();
            if (response.event_types && response.event_types.length > 0) {
                setEventTypes(response.event_types);
            } else {
                // Use static options as fallback
                setEventTypes(
                    getStaticEventTypeOptions().map((opt) => ({
                        event_type: opt.value,
                        description: opt.label,
                    })),
                );
            }
        } catch (error) {
            console.error('Failed to load event types:', error);
            // Use static options as fallback
            setEventTypes(
                getStaticEventTypeOptions().map((opt) => ({
                    event_type: opt.value,
                    description: opt.label,
                })),
            );
        } finally {
            setLoadingEventTypes(false);
        }
    }, []);

    const loadTemplateVariables = useCallback(async (eventType: string) => {
        try {
            const response = await fetchTemplateVariables(eventType);
            setAvailableVariables(response.variables || []);
        } catch (error) {
            console.error('Failed to load template variables:', error);
            setAvailableVariables([]);
        }
    }, []);

    useEffect(() => {
        if (isOpen) {
            loadEventTypes();
        }
    }, [isOpen, loadEventTypes]);

    useEffect(() => {
        if (templateData?.event_type) {
            loadTemplateVariables(templateData.event_type);
        }
    }, [templateData?.event_type, loadTemplateVariables]);

    const initialValues: FormValues = {
        template_name: templateData?.template_name || '',
        template_code: templateData?.template_code || '',
        event_type: templateData?.event_type || '',
        channel: templateData?.channel || '',
        language: templateData?.language || '',
        subject: templateData?.subject || '',
        content: templateData?.content || '',
        variables: templateData?.variables || [],
        is_active: templateData?.is_active !== undefined ? templateData.is_active : true,
        priority: templateData?.priority || 10,
        event_type_display: templateData?.event_type || '',
        channel_display: templateData?.channel || '',
        language_display: templateData?.language || '',
        subject_display: templateData?.subject || '',
        content_display: templateData?.content || '',
        is_active_display: templateData?.is_active !== undefined ? templateData.is_active : true,
        variables_display: '',
    };

    const handleSubmit = async (values: FormValues) => {
        if (mode === 'edit') {
            setPendingFormValues(values);
            setShowEditConfirm(true);
            return;
        }

        await processSubmit(values);
    };

    const handleConfirmEdit = async () => {
        setShowEditConfirm(false);
        if (pendingFormValues) {
            await processSubmit(pendingFormValues);
            setPendingFormValues(null);
        }
    };

    const handleCancelEdit = () => {
        setShowEditConfirm(false);
        setPendingFormValues(null);
    };

    const processSubmit = async (values: FormValues) => {
        dispatch(setLoading(true));
        dispatch(setError(null));

        try {
            if (mode === 'edit' && templateId) {
                const updateData: UpdateTemplateParams = {
                    template_name: values.template_name,
                    subject: values.subject,
                    content: values.content,
                    variables: values.variables,
                    is_active: values.is_active,
                    priority: values.priority,
                };

                console.log('[Notification Modal] Updating template:', templateId, updateData);

                await updateNotificationTemplate(templateId, updateData);

                const updatedTemplate = {
                    ...templateData,
                    ...updateData,
                    updated_at: Math.floor(Date.now() / 1000),
                } as NotificationTemplateResponse;

                dispatch(updateTemplate(updatedTemplate));
                toast.success('Template updated successfully!');

                dispatch(setIsDirty(false));
                dispatch(closeModal());
            } else {
                const createData: CreateTemplateParams = {
                    template_code: values.template_code,
                    template_name: values.template_name,
                    event_type: values.event_type,
                    channel: values.channel,
                    language: values.language,
                    subject: values.subject,
                    content: values.content,
                    variables: values.variables,
                    is_active: values.is_active,
                    priority: values.priority,
                };

                console.log('[Notification Modal] Creating template:', createData);

                const result = await createNotificationTemplate(createData);

                if (!result.success) {
                    dispatch(setError(result.error));
                    toast.error(result.error);
                    return;
                }

                const response = result.data;
                const newTemplate = {
                    ...createData,
                    template_id: response.template_id,
                    created_at: response.created_at,
                    updated_at: response.created_at,
                    created_by: 'admin@tenant.com',
                } as NotificationTemplateResponse;

                dispatch(addTemplate(newTemplate));
                toast.success('Template created successfully!');

                dispatch(setIsDirty(false));
                dispatch(closeModal());
            }
        } catch (error) {
            console.error('Unexpected error:', error);
            const errorMessage =
                error instanceof Error ? error.message : 'An unexpected error occurred';
            dispatch(setError(errorMessage));
            toast.error(errorMessage);
        } finally {
            dispatch(setLoading(false));
        }
    };

    const handleClose = () => {
        if (isDirty && mode !== 'view') {
            dispatch(setCloseConfirmedModal('notificationPaymentModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(setMode('add'));
            dispatch(closeModal());
        }
    };

    const handleEditFromView = () => {
        dispatch(setMode('edit'));
    };

    const channelOptions = getChannelOptions();
    const languageOptions = getLanguageOptions();

    const eventTypeOptions =
        eventTypes.length > 0
            ? eventTypes.map((et) => ({
                  label: et.description || et.event_type,
                  value: et.event_type,
              }))
            : getStaticEventTypeOptions();

    const renderContent = () => {
        if (mode === 'view') {
            return (
                <div className="space-y-6">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="mb-2 text-[16px] font-medium text-[#212121]">
                                {templateData?.template_name}
                                <span className="ml-2 inline-flex items-center rounded bg-[#669AC833] px-2 py-0.5 text-xs font-medium text-[#2463EB]">
                                    {templateData?.template_code}
                                </span>
                            </h2>
                            <div className="text-sm text-gray-600">
                                Created at:{' '}
                                {templateData?.created_at
                                    ? new Date(templateData.created_at * 1000).toLocaleString()
                                    : 'N/A'}{' '}
                                | Created by: {templateData?.created_by || 'N/A'}
                            </div>
                        </div>
                        <button type="button" onClick={handleClose}>
                            <X className="h-5 w-5 text-gray-500 hover:text-black" />
                        </button>
                    </div>

                    <hr className="border-gray-200" />

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="font-medium text-[#757575]">Event Type</label>
                                <input
                                    type="text"
                                    value={templateData?.event_type || ''}
                                    disabled
                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-[#212121] opacity-50"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="font-medium text-[#757575]">Language</label>
                                <input
                                    type="text"
                                    value={templateData?.language || ''}
                                    disabled
                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-[#212121] opacity-50"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="font-medium text-[#757575]">Priority</label>
                                <input
                                    type="number"
                                    value={templateData?.priority || 10}
                                    disabled
                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-[#212121] opacity-50"
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="font-medium text-[#757575]">Channel</label>
                                <input
                                    type="text"
                                    value={templateData?.channel || ''}
                                    disabled
                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-[#212121] opacity-50"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="font-medium text-[#757575]">Subject</label>
                                <input
                                    type="text"
                                    value={templateData?.subject || ''}
                                    disabled
                                    className="w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-[#212121] opacity-50"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="font-medium text-[#757575]">Status</label>
                                <div className="flex h-[42px] items-center">
                                    <div
                                        className={`relative inline-flex h-6 w-11 cursor-not-allowed items-center rounded-full transition-colors ${
                                            templateData?.is_active
                                                ? 'bg-green-600'
                                                : 'bg-[#D9D9D9]'
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                templateData?.is_active
                                                    ? 'translate-x-6'
                                                    : 'translate-x-1'
                                            }`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                            <label className="font-medium text-[#757575]">Content</label>
                            <textarea
                                value={templateData?.content || ''}
                                disabled
                                rows={8}
                                className="resize-vertical w-full cursor-not-allowed rounded-md border border-[#e0e0e0] bg-[#fafafa] p-2 text-[#212121] opacity-50"
                            />
                        </div>
                    </div>

                    <DynamicVariablesViewGroup availableVariables={availableVariables} />

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm hover:bg-gray-100"
                        >
                            Back
                        </button>
                        <button
                            type="button"
                            onClick={handleEditFromView}
                            className="flex items-center gap-2 rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600"
                        >
                            <Edit className="h-4 w-4" />
                            Edit
                        </button>
                    </div>
                </div>
            );
        }

        return (
            <Formik
                initialValues={initialValues}
                validationSchema={mode === 'edit' ? editValidationSchema : createValidationSchema}
                onSubmit={handleSubmit}
                enableReinitialize
            >
                {({ isSubmitting, values }) => (
                    <Form>
                        <FormikDirtyTracker
                            onDirtyChange={(dirty) => dispatch(setIsDirty(dirty))}
                        />

                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-[16px] font-medium text-[#212121]">
                                {mode === 'edit'
                                    ? 'Edit Notification Template'
                                    : 'Create Notification Template'}
                            </h2>
                            <button type="button" onClick={handleClose}>
                                <X className="h-5 w-5 text-gray-500 hover:text-black" />
                            </button>
                        </div>

                        {mode === 'edit' ? (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <InputTextFormGroup
                                        name="template_name"
                                        label="Template Name"
                                        placeholder="Enter template name"
                                        required
                                    />
                                    <InputTextFormGroup
                                        name="subject"
                                        label="Subject"
                                        placeholder="Enter subject"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div>
                                        <TextAreaFormGroup
                                            name="content"
                                            label="Content"
                                            placeholder="Enter template content"
                                            required
                                            rows={8}
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <InputTextFormGroup
                                            name="priority"
                                            label="Priority"
                                            placeholder="Enter priority (1-100)"
                                            type="number"
                                            required
                                        />
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-gray-600">
                                                Status
                                            </label>
                                            <ToggleSwitchFormGroup name="is_active" />
                                        </div>
                                    </div>
                                </div>

                                <DynamicVariablesFormGroup
                                    name="variables"
                                    availableVariables={availableVariables}
                                    mode={mode}
                                />
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <InputTextFormGroup
                                        name="template_name"
                                        label="Template Name"
                                        placeholder="Enter template name"
                                        required
                                    />
                                    <InputTextFormGroup
                                        name="template_code"
                                        label="Template Code"
                                        placeholder="Enter template code"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <SelectFormGroup
                                        name="channel"
                                        label="Channel"
                                        options={channelOptions}
                                        placeholder="Select channel"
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

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <InputTextFormGroup
                                        name="subject"
                                        label="Subject"
                                        placeholder="Enter subject"
                                        required
                                    />
                                    <SelectFormGroup
                                        name="event_type"
                                        label="Event Type"
                                        options={eventTypeOptions}
                                        placeholder={
                                            loadingEventTypes ? 'Loading...' : 'Select event type'
                                        }
                                        required
                                    />
                                    <InputTextFormGroup
                                        name="priority"
                                        label="Priority"
                                        placeholder="Enter priority (1-100)"
                                        type="number"
                                        required
                                    />
                                </div>

                                <div className="hidden">
                                    <EventTypeWatcher
                                        eventType={values.event_type}
                                        onEventTypeChange={loadTemplateVariables}
                                    />
                                </div>

                                <TextAreaFormGroup
                                    name="content"
                                    label="Content"
                                    placeholder="Enter template content"
                                    required
                                    rows={8}
                                />

                                <DynamicVariablesFormGroup
                                    name="variables"
                                    availableVariables={availableVariables}
                                    mode={mode}
                                />
                            </div>
                        )}

                        {error && <div className="mt-4 text-sm text-red-500">{error}</div>}

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm hover:bg-gray-100"
                            >
                                {mode === 'edit' ? 'Cancel' : 'Discard'}
                            </button>
                            <button
                                type="submit"
                                disabled={loading || isSubmitting}
                                className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                            >
                                {loading || isSubmitting ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </Form>
                )}
            </Formik>
        );
    };

    return (
        <>
            <ModalWrapper
                isOpen={isOpen}
                onClose={handleClose}
                addClass="w-[720px] max-w-[720px] max-h-[90vh] overflow-y-auto"
            >
                <div className="flex flex-col gap-5">{renderContent()}</div>
            </ModalWrapper>

            <ConfirmDialog
                open={showEditConfirm}
                onConfirm={handleConfirmEdit}
                onCancel={handleCancelEdit}
                message="Are you sure you want to make changes to this notification template?"
            />
        </>
    );
}
