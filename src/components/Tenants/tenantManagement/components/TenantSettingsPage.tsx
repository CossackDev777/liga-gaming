'use client';

import { TenantFullInfoType } from '@/types/tenantTypes';
import React, { ReactNode, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { RootState } from '@/lib/store';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import {
    openModal as openConfirmCloseModal,
    setCloseConfirmedModal,
} from '@/lib/store/slices/confirmCloseModalSlice';
import * as Yup from 'yup';
import {
    setIsDirty,
    setIsOnBack,
} from '@/lib/store/slices/modalSlices/Tenant/tenantConfigurationSlice';
import { ToggleFormGroup } from '@/components/HookForms/FormFields/ToggleFormGroup';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { fetchTimezoneOptions } from '@/data/api/Tenant/tenantManagementTable';
import { fetchThemes } from '@/data/api/Tenant/themeManagementTable';
import { ResetPasswordField } from '@/components/HookForms/FormFields/ResetPasswordField';
import { ShowIpListFormGroup } from '@/components/HookForms/FormFields/ShowIpListFormGroup';
import { ShowCurrenciesFormGroup } from '@/components/HookForms/FormFields/ShowCurrenciesFormGroup';
import { updateTenantSetting } from '@/data/api/Tenant/tenantManagementTable';
import { editTenant } from '@/lib/store/slices/tableSlices/Tenant/tenantManagementTableSlice';
import { FormProvider, useForm, SubmitHandler, Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

export interface SettingsTab {
    key: string;
    label: string;
    content: ReactNode;
}

interface TenantSettingsPageProps {
    tenant: TenantFullInfoType;
    onBack: () => void;
}

export default function TenantSettingsPage({ tenant, onBack }: TenantSettingsPageProps) {
    const dispatch = useDispatch();
    const t = useTranslations('tenantManagement');
    const { isDirty, isOnBack } = useSelector((state: RootState) => state.tenantConfiguration);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [timezoneOptions, setTimezoneOptions] = useState<string[]>([]);
    const [themeIdOptions, setThemeIdOptions] = useState<string[]>([]);
    const [themeNameOptions, setThemeNameOptions] = useState<string[]>([]);

    const ipRegex = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;

    const validationSchema = Yup.object({
        whitelisted_ips: Yup.array()
            .of(
                Yup.string()
                    .matches(ipRegex, 'Invalid IP address')
                    .required('IP address is required'),
            )
            .notRequired(),
    });

    const methods = useForm<TenantFullInfoType>({
        resolver: yupResolver(validationSchema) as unknown as Resolver<TenantFullInfoType>,
        mode: 'onChange',
        defaultValues: tenant || [],
    });

    const {
        handleSubmit,
        formState: { isDirty: formIsDirty },
        reset,
    } = methods;

    const handleClose = () => {
        if (isDirty) {
            dispatch(setCloseConfirmedModal('tenantConfiguration'));
            dispatch(openConfirmCloseModal());
        } else {
            onBack();
        }
    };

    const loadData = async () => {
        const timezones = await fetchTimezoneOptions();
        setTimezoneOptions(timezones);

        const themes = await fetchThemes();
        if (themes && Array.isArray(themes)) {
            const themeIds = themes.map((theme) => theme.id);
            setThemeIdOptions(themeIds);
            const themeNames = themes.map((theme) => theme.name);
            setThemeNameOptions(themeNames);
        } else {
            setThemeIdOptions([]);
            setThemeNameOptions([]);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (isOnBack) {
            onBack();
            dispatch(setIsOnBack(false));
        }
    }, [isOnBack, onBack, dispatch]);

    useEffect(() => {
        dispatch(setIsDirty(formIsDirty));
    }, [formIsDirty, dispatch]);

    const onSubmit: SubmitHandler<TenantFullInfoType> = async (values) => {
        try {
            setIsSubmitting(true);
            const response = await updateTenantSetting(tenant.id, values);
            if (response.success) {
                dispatch(editTenant(values));
                onBack();
            } else {
                setError('Error saving settings');
            }
        } catch (err) {
            console.error(err);
            setError('An unexpected error occurred.');
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        reset(tenant);
    }, [tenant, reset]);

    if (error) {
        return (
            <div className="px-8 py-2">
                <div className="rounded-md border border-red-200 bg-red-50 p-4">
                    <h3 className="font-medium text-red-800">Error Loading Tenants</h3>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full rounded-2xl bg-white p-6 shadow-[0px_0px_10px_rgba(0,0,0,0.05)]">
            <div className="mb-6">
                <Button
                    variant="ghost"
                    onClick={onBack}
                    className="flex h-auto items-center gap-2 p-0 text-gray-600 hover:text-gray-900"
                >
                    <ArrowLeft size={20} />
                    Back to User Management
                </Button>
            </div>

            <div className="w-full bg-white">
                <FormProvider {...methods}>
                    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                        <div className="flex w-full justify-between py-2">
                            <div className="flex gap-2">
                                <p className="font-work-sans text-[18px] font-semibold text-[#212121]">
                                    {tenant.name}
                                </p>
                                <span className="flex items-center justify-center rounded-full bg-[#ece7fd] px-4 px-5 py-1 text-center text-sm font-semibold text-[#9d73ff]">
                                    {tenant.code}
                                </span>
                            </div>
                            <div>
                                <ToggleFormGroup
                                    name="status"
                                    label="Status"
                                    // value={tenant.status}
                                />
                            </div>
                        </div>

                        <div className="mt-[10px] flex text-center font-sans text-sm leading-tight text-gray-500">
                            <div className="pr-4">
                                <span>Created at: </span>
                                <span>
                                    {new Date(tenant.created_at * 1000).toLocaleString('en-GB', {
                                        day: '2-digit',
                                        month: '2-digit',
                                        year: '2-digit',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: false,
                                    })}
                                </span>
                            </div>
                            <div className="border-l pl-4">
                                <span>Last Update: </span>
                                <span>
                                    {new Date(tenant.updated_at * 1000).toLocaleString('en-GB', {
                                        day: '2-digit',
                                        month: '2-digit',
                                        year: '2-digit',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: false,
                                    })}
                                </span>
                            </div>
                        </div>

                        <div className="mt-[30px] flex h-full items-center justify-between text-gray-500">
                            <div className="font-work-sans pr-4 text-base leading-normal tracking-normal text-gray-500">
                                <span>Configuration</span>
                            </div>
                            <div className="flex-grow pl-4">
                                <hr className="w-full" />
                            </div>
                        </div>

                        <div className="mt-[30px] flex h-full justify-between gap-8 text-gray-500">
                            <div className="w-full">
                                <p className="mb-3">Country Timezone</p>
                                <SelectFormGroup
                                    name="timezone"
                                    label=""
                                    options={timezoneOptions.map((timezoneOption) => ({
                                        label: timezoneOption,
                                        value: timezoneOption,
                                    }))}
                                    placeholder={tenant.timezone}
                                />
                            </div>
                            <div className="w-full">
                                <p className="mb-3">Theme Selection</p>
                                <SelectFormGroup
                                    name="theme_id"
                                    label=""
                                    options={themeIdOptions.map((themeIdOption, key) => ({
                                        label: themeNameOptions[key],
                                        value: themeIdOption,
                                    }))}
                                    placeholder={tenant.name}
                                />
                            </div>
                            <div className="w-full">
                                <p className="mb-3">Root Admin Password</p>
                                <ResetPasswordField name="resetPass" placeholder="********" />
                            </div>
                            <div className="w-full">
                                <p className="mb-3">Whitelist IP for Login</p>
                                <ShowIpListFormGroup
                                    name="whitelisted_ips"
                                    label="White Listed IP"
                                    initialIps={tenant.whitelisted_ips}
                                />
                            </div>
                        </div>

                        <div className="flex w-3/4 gap-8 text-gray-500">
                            <div className="w-full">
                                <p className="mb-3">Currencies</p>
                                <ShowCurrenciesFormGroup
                                    name="accepted_currencies"
                                    label=""
                                    initialCurrencies={tenant.accepted_currencies}
                                />
                            </div>
                            <div className="w-full">
                                <p className="mb-3">Language</p>
                                <ShowCurrenciesFormGroup
                                    name="accepted_currencies"
                                    label=""
                                    initialCurrencies={tenant.accepted_currencies}
                                />
                            </div>
                            <div className="w-full">
                                <p className="mb-3">PT Template</p>
                                <ShowCurrenciesFormGroup
                                    name="accepted_currencies"
                                    label=""
                                    initialCurrencies={tenant.accepted_currencies}
                                />
                            </div>
                        </div>

                        <div className="mt-[30px] flex h-full items-center justify-between">
                            <div className="font-work-sans pr-4 text-base leading-normal tracking-normal">
                                <span>Currency PT Configuration</span>
                            </div>
                            <div className="flex-grow pl-4">
                                <hr className="w-full" />
                            </div>
                        </div>

                        <div className="mt-[30px] flex h-full w-1/2 justify-between gap-8 text-gray-500">
                            <div className="w-full">
                                <p className="mb-3">Currencies</p>
                                <SelectFormGroup
                                    name="theme_id"
                                    label=""
                                    options={themeIdOptions.map((themeIdOption, key) => ({
                                        label: themeNameOptions[key],
                                        value: themeIdOption,
                                    }))}
                                />
                            </div>
                            <div className="w-full">
                                <p className="mb-3">PT Template</p>
                                <SelectFormGroup
                                    name="theme_id"
                                    label=""
                                    options={themeIdOptions.map((themeIdOption, key) => ({
                                        label: themeNameOptions[key],
                                        value: themeIdOption,
                                    }))}
                                />
                            </div>
                            <div>
                                <p>&nbsp;</p>
                                <button
                                    type="button"
                                    className="mt-5 cursor-pointer rounded-xl bg-[#2463eb] px-6 py-2 text-white hover:bg-[#2463eb]/90 disabled:opacity-60"
                                >
                                    Add
                                </button>
                            </div>
                        </div>

                        <div className="mt-[30px] flex h-full items-center justify-between">
                            <div className="font-work-sans pr-4 text-base leading-normal tracking-normal">
                                <span>Currency PT Settings</span>
                            </div>
                            <div className="flex-grow pl-4">
                                <hr className="w-full" />
                            </div>
                        </div>

                        <div className="w-full">
                            <PtSettingTable />
                        </div>

                        <div className="flex justify-end gap-4 pt-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                className="cursor-pointer rounded-xl border border-[#e0e0e0] px-6 py-3 text-[#757575] hover:bg-[#fafafa] disabled:opacity-50"
                            >
                                {t('modal.discard_btn')}
                            </button>
                            <button
                                type="submit"
                                className="cursor-pointer rounded-xl bg-[#2463eb] px-6 py-3 text-white hover:bg-[#2463eb]/90 disabled:opacity-60"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? t('modal.submitting') : t('modal.save_change_btn')}
                            </button>
                        </div>
                    </form>
                </FormProvider>
            </div>
        </div>
    );
}

const PtSettingTable = () => {
    return (
        <DataTable>
            <Column field="name" header="PT Name" />
            <Column field="currencies" header="Currencies" />
            <Column
                header="Actions"
                body={() => (
                    <div className="flex">
                        <button>View</button>
                        <button>Delete</button>
                    </div>
                )}
            />
        </DataTable>
    );
};
