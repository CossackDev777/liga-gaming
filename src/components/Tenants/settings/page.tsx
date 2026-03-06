import { useState, useEffect, useCallback } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';
import {
    fetchPtTemplate,
    getTenantById,
    submitEditTenant,
    fetchTimezoneOptions,
} from '@/data/api/Tenant/tenantManagementTable';
import { TenantEditDataType, TenantFullInfoType } from '@/types/tenantTypes';
import { RootState } from '@/lib/store';
import { ToggleSwitchFormGroup } from '@/components/HookForms/FormFields/ToggleSwitchFormGroup';
import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { ResetPasswordField } from '@/components/HookForms/FormFields/ResetPasswordField';
import { ShowIpListFormGroup } from '@/components/HookForms/FormFields/ShowIpListFormGroup';
import { SystemAccessFormGroup } from '@/components/HookForms/FormFields/SystemAccessFormGroup';
import { ShowCurrenciesFormGroup } from '@/components/HookForms/FormFields/ShowCurrenciesFormGroup';
import { CheckboxFormGroup } from '@/components/HookForms/FormFields/CheckboxFormGroup';
import { fetchThemes } from '@/data/api/Tenant/themeManagementTable';
import { CustomColorPicker } from './components/CustomColorPicker';
import { fetchColors, putColors } from '@/data/api/Tenant/settingsManagementPage';
import { GetColorsResponseType } from '@/types/settingsTypes';
import { fetchPtTemplateDetail } from '@/data/api/Tenant/ptManagementTable';
import { PtManagementTableDataType } from '@/types/ptTypes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'react-toastify';
import { formatDateTime } from '@/utils/textFormattingUtil';
import ConfigurationLogsTable from '@/components/Tables/Tenant/ConfigurationLogsTable';

export default function SettingsPage() {
    const t = useTranslations('Settings');
    const [tenant, setTenant] = useState<TenantFullInfoType>();
    const [timezoneOptions, setTimezoneOptions] = useState<string[]>([]);
    const tenantId = useSelector((state: RootState) => state.tenantSettings.tenantId);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [themeIdOptions, setThemeIdOptions] = useState<string[]>([]);
    const [themeNameOptions, setThemeNameOptions] = useState<string[]>([]);
    const [primaryColor, setPrimaryColor] = useState<string>('rgb(0,0,0)');
    const [secondaryColor, setSecondaryColor] = useState<string>(
        'linear-gradient(135deg, #000000 0%, #ffffff 100%)',
    );
    const [accentColor, setAccentColor] = useState<string>('rgb(0,0,0)');
    const [backgroundColor, setBackgroundColor] = useState<string>('rgb(0,0,0)');
    const [textColor, setTextColor] = useState<string>('rgb(0,0,0)');
    const [ptOptions, setPtOptions] = useState<PtManagementTableDataType[]>([]);
    const [ptTemplateDetail, setPtTemplateDetail] = useState<PtManagementTableDataType>({
        id: '',
        name: '',
        description: '',
        pt_percentage_by_category: {},
        created_at: 0,
        updated_at: 0,
    });
    const [categoryIds, setCategories] = useState<string[]>([]);
    const [selCategoryId, setSelCategoryId] = useState<string>(categoryIds[0]);
    const [loading, setLoading] = useState(false);

    const methods = useForm<TenantFullInfoType>({
        defaultValues: tenant,
        mode: 'onChange',
    });

    const { handleSubmit: rhfHandleSubmit, reset, watch } = methods;

    const getPtTemplates = useCallback(
        async (ptTemplateId: string) => {
            try {
                const updatedPtTemplateDetail = await fetchPtTemplateDetail(tenantId, ptTemplateId);
                setPtTemplateDetail(updatedPtTemplateDetail);
                const updatedCategoryIds = Object.keys(
                    updatedPtTemplateDetail.pt_percentage_by_category,
                );
                setCategories(updatedCategoryIds);
                setSelCategoryId(updatedCategoryIds[0]);
            } catch (error: unknown) {
                console.error('Error fetching PT Template details', error);
            }
        },
        [tenantId],
    );

    const loadData = useCallback(async () => {
        setLoading(true);
        const tenantFullInfo = await getTenantById(tenantId);

        if (!tenantFullInfo.primary_currency && tenantFullInfo.accepted_currencies?.length > 0) {
            tenantFullInfo.primary_currency = tenantFullInfo.accepted_currencies[0];
        }

        tenantFullInfo.enable_ip_whitelist = tenantFullInfo.whitelisted_ips?.length > 0;

        setTenant(tenantFullInfo);
        reset(tenantFullInfo);

        const timezones = await fetchTimezoneOptions();
        setTimezoneOptions(timezones);

        const updatedPtOptions = await fetchPtTemplate(tenantId);
        setPtOptions(updatedPtOptions);
        if (updatedPtOptions?.[0]?.id) {
            await getPtTemplates(updatedPtOptions[0].id);
        }

        const themes = await fetchThemes();
        if (themes && Array.isArray(themes.themes) && themes.themes.length > 0) {
            const themeIds = themes.themes.map((theme) => theme.id);
            setThemeIdOptions(themeIds);
            const themeNames = themes.themes.map((theme) => theme.name);
            setThemeNameOptions(themeNames);
        } else {
            setThemeIdOptions([]);
            setThemeNameOptions([]);
        }

        const colors: GetColorsResponseType = await fetchColors(tenantId);
        setPrimaryColor(colors.colors?.primary || 'rgb(0,0,0)');
        setSecondaryColor(colors.colors?.secondary || 'rgb(0,0,0)');
        setAccentColor(colors.colors?.accent || 'rgb(0,0,0)');
        setBackgroundColor(colors.colors?.background || 'rgb(0,0,0)');
        setTextColor(colors.colors?.text || 'rgb(0,0,0)');
        setLoading(false);
    }, [tenantId, getPtTemplates, reset]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSubmit = async (values: TenantFullInfoType) => {
        setIsSubmitting(true);
        const colorsRequest = {
            colors: {
                primary: primaryColor,
                secondary: secondaryColor,
                accent: accentColor,
                background: backgroundColor,
                text: textColor,
            },
            // validate_accessibility: true
        };

        const tenantEditData: TenantEditDataType = {
            status: values.status,
            pt_template_id: values.pt_template?.id ?? '',
            timezone: values.timezone,
            accepted_currencies: values.accepted_currencies,
            primary_currency: values.primary_currency,
            theme_id: values.theme?.id ?? '',
            system_access: values.system_access,
            whitelisted_ips: values.enable_ip_whitelist ? values.whitelisted_ips : [],
            root_admin_password: values.resetPass ?? '',
        };

        const updatedTenant = await submitEditTenant(tenantId, tenantEditData);
        const updatedColor = await putColors(tenantId, colorsRequest);

        if (updatedTenant.success && updatedColor.success) {
            toast.success(t('toast.settingsUpdateSuccess'));
        } else {
            toast.error(t('toast.settingsUpdateFailed'));
        }
        setIsSubmitting(false);
    };

    const handleClose = () => {
        loadData();
    };

    const handleSelCategoryId = (categoryId: string) => {
        setSelCategoryId(categoryId);
    };

    interface PtCategoryEntry {
        provider_name: string;
        pt_percentage: number;
    }

    const selectedCategoryRows: PtCategoryEntry[] =
        (ptTemplateDetail?.pt_percentage_by_category?.[selCategoryId] as
            | PtCategoryEntry[]
            | undefined) ?? [];

    if (tenant === undefined || loading) {
        return (
            <div className="p-8 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="mt-2 text-gray-600">{t('modal.loading')}</p>
            </div>
        );
    } else {
        return (
            <div className="p-6">
                <div
                    className={`w-full rounded-2xl bg-white p-6 shadow-[0px_0px_10px_rgba(0,0,0,0.05)]`}
                >
                    <div className="w-full bg-white">
                        <FormProvider {...methods}>
                            <form onSubmit={rhfHandleSubmit(handleSubmit)}>
                                <div className="flex w-full justify-between py-2">
                                    <div className="flex items-center gap-2">
                                        <p className="font-work-sans text-[18px] font-semibold text-[#212121]">
                                            {tenant.name}
                                        </p>
                                        <span className="flex items-center justify-center rounded-full bg-[#ece7fd] px-5 py-1 text-center text-sm font-semibold text-[#9d73ff]">
                                            {tenant.code}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <p>{t('modal.status')}</p>
                                        <ToggleSwitchFormGroup name="status" />
                                    </div>
                                </div>
                                <div className="mt-[10px] flex text-center font-sans text-sm leading-tight text-gray-500">
                                    <div className="pr-4">
                                        <span>
                                            {t('modal.created_at', {
                                                date: formatDateTime(tenant.created_at),
                                            })}
                                        </span>
                                    </div>
                                    <div className="border-l pl-4">
                                        <span>
                                            {t('modal.updated_at', {
                                                date: formatDateTime(tenant.updated_at),
                                            })}
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-[30px] flex h-full items-center justify-between text-gray-500">
                                    <div className="font-work-sans pr-4 text-base leading-normal tracking-normal text-gray-500">
                                        <span>{t('modal.configuration')}</span>
                                    </div>
                                    <div className="flex-grow pl-4">
                                        <hr className="w-full" />
                                    </div>
                                </div>
                                <div className="mt-[30px] flex h-full justify-between gap-8">
                                    <div className="w-full">
                                        <p className="mb-3 font-semibold">
                                            {t('modal.country_timezone')}
                                        </p>
                                        <SelectFormGroup
                                            name="timezone"
                                            label={''}
                                            options={timezoneOptions.map((timezoneOption) => ({
                                                label: timezoneOption,
                                                value: timezoneOption,
                                            }))}
                                            placeholder={tenant.timezone}
                                        />
                                    </div>
                                    <div className="w-full">
                                        <p className="mb-3 font-semibold">
                                            {t('modal.root_admin_pass')}
                                        </p>
                                        <ResetPasswordField
                                            name="resetPass"
                                            placeholder={'********'}
                                        />
                                    </div>
                                    <div className="w-full">
                                        <div className="mb-3 flex items-center justify-between">
                                            <p className="font-semibold">
                                                {t('modal.whitelist_ip')}
                                            </p>
                                            <CheckboxFormGroup
                                                name="enable_ip_whitelist"
                                                label=""
                                            />
                                        </div>
                                        {watch('enable_ip_whitelist') && (
                                            <ShowIpListFormGroup
                                                name="whitelisted_ips"
                                                label="White Listed IP"
                                                initialIps={
                                                    tenant.whitelisted_ips?.length > 0
                                                        ? tenant.whitelisted_ips
                                                        : ['']
                                                }
                                            />
                                        )}
                                    </div>
                                </div>

                                <p className="my-7 text-lg font-semibold">
                                    {t('modal.theme_configuration')}
                                </p>

                                <div className="w-1/4">
                                    <p className="mb-3 font-semibold">
                                        {t('modal.theme_selection')}
                                    </p>
                                    <SelectFormGroup
                                        name="theme.id"
                                        label={''}
                                        options={themeIdOptions.map((themeIdOption, key) => ({
                                            label: themeNameOptions[key],
                                            value: themeIdOption,
                                        }))}
                                        placeholder={tenant.theme.name}
                                    />
                                </div>

                                <div className="my-7 flex flex-wrap">
                                    <div className="flex flex-col gap-3">
                                        <p className="font-semibold">{t('modal.primary')}</p>
                                        <CustomColorPicker
                                            id="primaryColor"
                                            color={primaryColor}
                                            setColor={setPrimaryColor}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <p className="font-semibold">{t('modal.secondary')}</p>
                                        <CustomColorPicker
                                            id="secondaryColor"
                                            color={secondaryColor}
                                            setColor={setSecondaryColor}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <p className="font-semibold">{t('modal.accent')}</p>
                                        <CustomColorPicker
                                            id="accentColor"
                                            color={accentColor}
                                            setColor={setAccentColor}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <p className="font-semibold">{t('modal.background')}</p>
                                        <CustomColorPicker
                                            id="backgroundColor"
                                            color={backgroundColor}
                                            setColor={setBackgroundColor}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <p className="font-semibold">{t('modal.text')}</p>
                                        <CustomColorPicker
                                            id="textColor"
                                            color={textColor}
                                            setColor={setTextColor}
                                        />
                                    </div>
                                </div>
                                <div className="flex w-1/2 gap-8 text-gray-500">
                                    <div className="w-full">
                                        <p className="mb-3 font-semibold text-black">
                                            {t('modal.system_access')}
                                        </p>
                                        <SystemAccessFormGroup
                                            name="system_access"
                                            label="White Listed IP"
                                            initialSystemAccess={tenant.system_access}
                                        />
                                    </div>
                                    <div className="w-full">
                                        <p className="mb-3 font-semibold text-black">
                                            {t('modal.currencies')}
                                        </p>
                                        <ShowCurrenciesFormGroup
                                            name="accepted_currencies"
                                            initialCurrencies={tenant.accepted_currencies}
                                        />
                                    </div>
                                </div>
                                <div className="mt-[30px] flex h-full items-center justify-between text-gray-500">
                                    <div className="font-work-sans pr-4 text-base leading-normal tracking-normal text-gray-500">
                                        <span>{t('modal.game_settings')}</span>
                                    </div>
                                    <div className="flex-grow pl-4">
                                        <hr className="w-full" />
                                    </div>
                                </div>
                                <div className="mt-[30px] flex h-full gap-8 text-gray-500">
                                    <div className="w-full max-w-xs">
                                        <p className="mb-3 font-semibold text-black">
                                            {t('modal.primary_currency')}
                                        </p>
                                        <SelectFormGroup
                                            name="primary_currency"
                                            label={''}
                                            options={tenant.accepted_currencies.map((currency) => ({
                                                label: currency,
                                                value: currency,
                                            }))}
                                            placeholder={
                                                tenant.accepted_currencies[0] || 'Select currency'
                                            }
                                        />
                                    </div>

                                    <div className="w-full max-w-xs">
                                        <p className="mb-3 font-semibold text-black">
                                            {t('modal.pt_template')}
                                        </p>
                                        <SelectFormGroup
                                            name="pt_template.id"
                                            label={''}
                                            options={ptOptions.map((ptOption) => ({
                                                label: ptOption.name,
                                                value: ptOption.id,
                                            }))}
                                            placeholder={tenant.pt_template.name}
                                            onChange={(ptTemplateId: string) =>
                                                getPtTemplates(ptTemplateId)
                                            }
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div className="mt-5 flex justify-between gap-1 rounded-md bg-gray-200 p-1 text-gray-800">
                                        {categoryIds.map((categoryId, index) => {
                                            const isActive = categoryId === selCategoryId;
                                            return (
                                                <Button
                                                    type="button"
                                                    key={index}
                                                    className={`h-9 flex-1 cursor-pointer rounded-md ${
                                                        isActive
                                                            ? 'bg-blue-500 text-white'
                                                            : 'bg-gray-200 text-gray-800'
                                                    } flex items-center justify-center text-center hover:text-white`}
                                                    onClick={() => handleSelCategoryId(categoryId)}
                                                >
                                                    {categoryId}
                                                </Button>
                                            );
                                        })}
                                    </div>
                                    <div className="mt-[22px]">
                                        {selectedCategoryRows.map(
                                            (category: PtCategoryEntry, index: number) => {
                                                return (
                                                    <div
                                                        key={index}
                                                        className="mb-[22px] flex h-10 w-full items-center justify-between"
                                                    >
                                                        <div className="px-[15px] py-[10px] text-sm">
                                                            {category.provider_name}
                                                        </div>
                                                        <div className="flex h-full w-[192px] items-center justify-between">
                                                            <div className="text-sm">
                                                                {t('modal.pt_percentage')}
                                                            </div>
                                                            <div className="flex h-full w-20 items-center justify-between rounded-md bg-gray-100 p-[10px]">
                                                                <Input
                                                                    value={category.pt_percentage}
                                                                    readOnly
                                                                    disabled
                                                                    className="w-full cursor-not-allowed rounded-md border-0 border-gray-300 bg-transparent px-0 py-2 text-base"
                                                                />
                                                                <p className="text-sm">%</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            },
                                        )}
                                    </div>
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
                                        {isSubmitting
                                            ? t('modal.submitting')
                                            : t('modal.save_change_btn')}
                                    </button>
                                </div>
                            </form>
                        </FormProvider>
                    </div>
                </div>

                <div className="mt-8">
                    <h2 className="mb-4 text-xl font-semibold text-gray-800">
                        {t('modal.configuration_logs')}
                    </h2>
                    <ConfigurationLogsTable />
                </div>
            </div>
        );
    }
}
