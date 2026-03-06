'use client';
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import { useForm, FormProvider, SubmitHandler, Resolver } from 'react-hook-form';
import { InputTextarea } from 'primereact/inputtextarea';
import * as Yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import merge from 'lodash/merge';

import {
    patchPtTemplate,
    submitPtTemplate,
    fetchProviders,
} from '@/data/api/Tenant/ptManagementTable';
import { RootState } from '@/lib/store';
import { editPtTemplate } from '@/lib/store/slices/tableSlices/Tenant/ptManagementTableSlice';
import { addPtTemplate } from '@/lib/store/slices/tableSlices/Tenant/ptManagementTableSlice';
import {
    closeModal,
    setIsDirty,
    setPtTemplateEditConfig,
} from '@/lib/store/slices/modalSlices/Tenant/ptTemplateManagementModalSlice';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import { ProviderPT, Provider, PtRequestType } from '@/types/ptTypes';
import ModalWrapper from '../ModalWrapper';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { getTenantId } from '@/utils/authStorage';

interface PtFormInputs {
    name: string;
    description: string;
    ptJson: string;
}

const validationSchema = Yup.object({
    name: Yup.string().trim().required('Template Name is required'),
    description: Yup.string().trim().required('Description is required'),
    ptJson: Yup.string()
        .required('PT JSON is required')
        .test('is-valid-json', 'Invalid JSON Format', (val) => {
            if (!val) return false;
            try {
                const parsed = JSON.parse(val);
                return typeof parsed === 'object' && !Array.isArray(parsed);
            } catch (error) {
                console.error(error);
                return false;
            }
        }),
});

const PtTemplateManagementModal = () => {
    const dispatch = useDispatch();
    const t = useTranslations('ptManagement');

    const { isOpen, ptTemplateEditConfigData, loading, isAddPtTemplate } = useSelector(
        (state: RootState) => state.ptTemplateManagementModal,
    );
    const tenantId = getTenantId();
    const [isEdit, setIsEdit] = useState(isAddPtTemplate);

    const methods = useForm<PtFormInputs>({
        defaultValues: ptTemplateEditConfigData,
        resolver: yupResolver(validationSchema) as Resolver<PtFormInputs>,
        mode: 'onChange',
        shouldUnregister: false,
    });

    const {
        handleSubmit,
        formState: { isDirty, errors },
        reset,
    } = methods;

    const loadData = useCallback(async () => {
        try {
            const providersRes = await fetchProviders();

            const transformed: Record<string, ProviderPT[]> = {};
            for (const category in providersRes.providers_by_category) {
                if (Array.isArray(providersRes.providers_by_category[category])) {
                    transformed[category] = providersRes.providers_by_category[category].map(
                        (provider: Provider) => ({
                            ...provider,
                            pt_percentage: 0,
                        }),
                    );
                }
            }

            if (isAddPtTemplate) {
                reset({
                    name: '',
                    description: '',
                    ptJson: '',
                });
            } else {
                reset({
                    name: ptTemplateEditConfigData.name,
                    description: ptTemplateEditConfigData.description,
                    ptJson: JSON.stringify(
                        merge({}, transformed, ptTemplateEditConfigData.pt_percentage_by_category),
                    ),
                });
                setIsEdit(false);
            }
        } catch (error) {
            console.error('Error loading data:', error);
        }
    }, [reset, isAddPtTemplate, ptTemplateEditConfigData]);

    useEffect(() => {
        if (isOpen) loadData();
    }, [isOpen, loadData]);

    useEffect(() => {
        dispatch(setIsDirty(isDirty));
    }, [isDirty, dispatch]);

    useEffect(() => {
        setIsEdit(isAddPtTemplate);
    }, [isAddPtTemplate]);

    const handleFormSubmit: SubmitHandler<PtFormInputs> = async (payload) => {
        const data: PtRequestType = {
            name: payload.name,
            description: payload.description,
            pt_percentage_by_category: JSON.parse(payload.ptJson),
        };

        try {
            if (isAddPtTemplate) {
                const response = await submitPtTemplate(tenantId, data);
                if (response.success) {
                    toast.success(t('toast.ptTemplateSubmitSuccess'));
                    const newPtTemplate = {
                        id: response.data?.template_id,
                        name: response.data?.name,
                        description: response.data?.description,
                        pt_percentage_by_category: response.data?.pt_percentage_by_category,
                        created_at: response.data?.created_at,
                        updated_at: response.data?.created_at,
                    };
                    dispatch(addPtTemplate(newPtTemplate));
                    dispatch(closeModal());
                    methods.reset();
                } else {
                    toast.error(t('toast.ptTemplateSubmitFailed'));
                    dispatch(closeModal());
                    methods.reset();
                }
            } else {
                const updatedPtTemplate = await patchPtTemplate(
                    'admin',
                    ptTemplateEditConfigData.id,
                    data,
                );
                if (updatedPtTemplate.success) {
                    toast.success(t('toast.ptTemplateUpdateSuccess'));
                    dispatch(editPtTemplate(updatedPtTemplate.data));
                    dispatch(setPtTemplateEditConfig(updatedPtTemplate.data));
                    setIsEdit(false);
                } else {
                    toast.error(t('toast.ptTemplateUpdateFailed'));
                }
            }
        } catch (err: unknown) {
            if (err instanceof Error) {
                toast.error(err.message || t('toast.ptTemplateSubmitFailed'));
            } else {
                toast.error(String(err) || t('toast.ptTemplateSubmitFailed'));
            }
        }
    };

    const handleCancel = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('ptTemplateManagementModal'));
            dispatch(openConfirmCloseModal());
        } else {
            dispatch(closeModal());
        }
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={() => handleCancel()}
            closeButton={true}
            addClass="w-[720px]"
            modalLocationClass="items-center justify-center"
        >
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleFormSubmit)} className="w-full">
                    {/* Header and Description */}
                    <div className="mb-5 w-full">
                        <p className="h-[30px] text-base font-bold">
                            {isEdit
                                ? isAddPtTemplate
                                    ? t('modal.ptTemplate')
                                    : t('modal.editPtTemplate')
                                : ptTemplateEditConfigData.name}
                        </p>
                        <p className="mt-1 text-sm">
                            {!isEdit && ptTemplateEditConfigData.description}
                        </p>
                    </div>

                    {!isEdit && (
                        <PtDetailTable data={ptTemplateEditConfigData.pt_percentage_by_category} />
                    )}

                    {isEdit && (
                        <>
                            <div className="mb-5 w-full">
                                <p className="mb-3 text-sm text-gray-500">
                                    {t('modal.ptTemplateName')}
                                    <span className="ml-1 text-red-500">*</span>
                                </p>
                                <input
                                    {...methods.register('name')}
                                    placeholder={t('inputfield.placeholder.templateName')}
                                    className="w-full rounded-md border-1 border-gray-300 bg-[#FAFAFA] px-3 py-2 text-base focus:border-1 focus-visible:ring-0 focus-visible:ring-offset-0"
                                />
                                {errors.name && (
                                    <p className="text-red-500">{errors.name.message}</p>
                                )}
                            </div>
                            <div className="mb-5 w-full">
                                <p className="mb-3 text-sm text-gray-500">
                                    {t('modal.ptTemplateDescription')}
                                    <span className="ml-1 text-red-500">*</span>
                                </p>
                                <InputTextarea
                                    {...methods.register('description')}
                                    placeholder={t('inputfield.placeholder.description')}
                                    className="w-full rounded-md border-1 border-gray-300 bg-[#FAFAFA] px-3 py-2 text-base focus:border-1 focus-visible:ring-0 focus-visible:ring-offset-0"
                                />
                                {errors.description && (
                                    <p className="text-red-500">{errors.description.message}</p>
                                )}
                            </div>
                            <div className="mb-5 w-full">
                                <p className="mb-3 text-sm text-gray-500">
                                    {t('modal.ptTemplateJson')}
                                    <span className="ml-1 text-red-500">*</span>
                                </p>
                                <InputTextarea
                                    {...methods.register('ptJson')}
                                    placeholder={t('inputfield.placeholder.json')}
                                    className="w-full rounded-md border-1 border-gray-300 bg-[#FAFAFA] px-3 py-2 text-base focus:border-1 focus-visible:ring-0 focus-visible:ring-offset-0"
                                />
                                {errors.ptJson && (
                                    <p className="text-red-500">{errors.ptJson.message}</p>
                                )}
                            </div>
                        </>
                    )}
                    <div className="flex justify-end">
                        {isEdit ? (
                            <>
                                <button
                                    className="mr-4 flex h-9 w-19 cursor-pointer items-center justify-center rounded-md bg-gray-200 text-center text-gray-800"
                                    onClick={handleCancel}
                                    type="button"
                                >
                                    {t('modal.discard_btn')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={!isDirty}
                                    className={
                                        isDirty && !(errors.name || errors.description)
                                            ? 'flex h-9 w-19 cursor-pointer items-center justify-center rounded-md bg-blue-500 text-center text-white'
                                            : 'mr-4 flex h-9 w-19 cursor-pointer items-center justify-center rounded-md bg-gray-200 text-center text-gray-800'
                                    }
                                >
                                    {loading
                                        ? isAddPtTemplate
                                            ? t('modal.submitting')
                                            : t('modal.saving')
                                        : isAddPtTemplate
                                          ? t('modal.add_btn')
                                          : t('modal.save_btn')}
                                </button>
                            </>
                        ) : (
                            !isAddPtTemplate && (
                                <button
                                    type="button"
                                    onClick={() => setIsEdit(true)}
                                    className="flex h-9 w-19 cursor-pointer items-center justify-center rounded-md bg-blue-500 text-center text-white"
                                >
                                    {t('modal.edit_btn')}
                                </button>
                            )
                        )}
                    </div>
                </form>
            </FormProvider>
        </ModalWrapper>
    );
};

const PtDetailTable = ({ data }: { data: Record<string, ProviderPT[]> }) => {
    const tableData = useMemo(
        () =>
            Object.entries(data).flatMap(([category, providers]) =>
                providers.map((item) => ({
                    category,
                    provider_name: item.provider_name,
                    provider: item.provider,
                    pt_percentage: item.pt_percentage,
                })),
            ),
        [data],
    );

    return (
        <div className="w-full">
            <p className="text-base font-bold">Game Category</p>
            <SelectFormGroup name="gameCategory" label="" options={[]} />
            <DataTable
                value={tableData}
                dataKey="id"
                rowClassName={() => 'h-14 border-b'}
                className="custom-td-padding custom-pagination overflow-hidden rounded-xl text-left"
            >
                <Column field="category" header="Category" />
                <Column field="provider_name" header="Provider Name" />
                <Column field="provider" header="Provider" />
                <Column field="pt_percentage" header="PT Percentage" />
            </DataTable>
        </div>
    );
};

export default PtTemplateManagementModal;
