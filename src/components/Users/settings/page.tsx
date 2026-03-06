'use client';

import React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { toast } from 'react-toastify';
import { CheckboxFormGroup } from '@/components/HookForms/FormFields/CheckboxFormGroup';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { ToggleSwitchFormGroup } from '@/components/HookForms/FormFields/ToggleSwitchFormGroup';
import { StaticCard } from '@/components/Cards/StaticCard';
import DetailsSection, { GridLayout } from '@/components/Layouts/Details/DetailsSection';
import { fetchUserSettings, updateUserSettings } from '@/data/api/User/userSettings';

interface UserSettingsFormValues {
    email: boolean;
    phone: boolean;
    username: boolean;
    registrationEnabled: boolean;
    usernameRequired: boolean;
    emailRequired: boolean;
    phoneRequired: boolean;
    passwordRequired: boolean;
    usernameValidationRegex: string;
    phoneValidationRegex: string;
    passwordValidationRegex: string;
    emailOtpRequired: boolean;
    phoneOtpRequired: boolean;
    emailReset: boolean;
    phoneReset: boolean;
    twoFactorReset: boolean;
    bankAccountReset: boolean;
    pinReset: boolean;
}

export default function UserSettingsPage() {
    const [initialValues, setInitialValues] = React.useState<UserSettingsFormValues | null>(null);
    const userId = 'user-tenant-1-1';

    React.useEffect(() => {
        const loadSettings = async () => {
            try {
                const settings = await fetchUserSettings(
                    { userId },
                    { authToken: 'mock-token', requestId: 'mock-req-id-123' },
                );

                setInitialValues({
                    email: settings.notifications.email_notifications,
                    phone: settings.notifications.sms_notifications,
                    username: false,
                    registrationEnabled: settings.preferences.compact_mode,
                    usernameRequired: false,
                    emailRequired: false,
                    phoneRequired: false,
                    passwordRequired: false,
                    usernameValidationRegex: '',
                    phoneValidationRegex: '',
                    passwordValidationRegex: '',
                    emailOtpRequired: false,
                    phoneOtpRequired: false,
                    emailReset: false,
                    phoneReset: false,
                    twoFactorReset: settings.security.two_factor_enabled,
                    bankAccountReset: false,
                    pinReset: false,
                });
            } catch {
                toast.error('Failed to load user settings');
            }
        };

        loadSettings();
    }, [userId]);

    const methods = useForm<UserSettingsFormValues>({
        defaultValues: initialValues || undefined,
    });

    const { handleSubmit, reset, watch, formState } = methods;
    const { isDirty } = formState;
    const values = watch();

    React.useEffect(() => {
        if (initialValues) reset(initialValues);
    }, [initialValues, reset]);

    const onSubmit = async (values: UserSettingsFormValues) => {
        try {
            await new Promise((res) => setTimeout(res, 500));

            const res = await updateUserSettings(
                userId,
                {
                    notifications: {
                        email_notifications: values.email,
                        sms_notifications: values.phone,
                    },
                    security: {
                        two_factor_enabled: values.twoFactorReset,
                    },
                    preferences: {
                        compact_mode: values.registrationEnabled,
                        dashboard_layout: 'default',
                        theme: 'light',
                        auto_logout: true,
                    },
                },
                {
                    authToken: 'mock-token',
                    requestId: 'mock-req-id-123',
                },
            );

            toast.success(res.message || 'Settings updated!');
        } catch (error: unknown) {
            const errorMessage =
                error instanceof Error ? error.message : 'Failed to update settings';
            toast.error(errorMessage);
            console.error('Update failed:', error);
        }
    };

    if (!initialValues) return <div className="p-10 text-gray-500">Loading...</div>;

    return (
        <div className="min-h-screen w-full bg-gray-50 p-[30px]">
            <FormProvider {...methods}>
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col gap-[22px] rounded-[12px] bg-white pt-[14px] pr-5 pb-6 pl-5"
                >
                    <h1 className="text-xl font-[600] text-[#212121]">Login/Register Setting</h1>

                    <StaticCard title="Login / Registration Credentials Required">
                        <DetailsSection title="">
                            <div className="mb-4">
                                <p className="mb-3 text-sm font-medium text-[#757575]">
                                    Identifiers <span className="text-red-500">*</span>
                                </p>
                                <div className={GridLayout.ThreeColumns}>
                                    <CheckboxFormGroup name="email" label="Email Address" />
                                    <CheckboxFormGroup name="phone" label="Phone Number" />
                                    <CheckboxFormGroup name="username" label="Username" />
                                </div>
                            </div>
                        </DetailsSection>
                    </StaticCard>

                    <StaticCard title="Registration Form Configuration">
                        <div className="space-y-6">
                            <DetailsSection>
                                <div className="flex flex-col gap-2">
                                    <span className="text-sm font-medium text-[#757575]">
                                        Is Registration Enabled?
                                    </span>
                                    <ToggleSwitchFormGroup name="registrationEnabled" />
                                </div>
                            </DetailsSection>

                            {values.registrationEnabled && (
                                <>
                                    <DetailsSection>
                                        <div className={GridLayout.FourColumns}>
                                            <ToggleSwitchFormGroup
                                                name="usernameRequired"
                                                label="Username Required"
                                            />
                                            <ToggleSwitchFormGroup
                                                name="emailRequired"
                                                label="Email Required"
                                            />
                                            <ToggleSwitchFormGroup
                                                name="phoneRequired"
                                                label="Phone Required"
                                            />
                                            <ToggleSwitchFormGroup
                                                name="passwordRequired"
                                                label="Password Required"
                                            />
                                        </div>
                                    </DetailsSection>

                                    <DetailsSection>
                                        <div className={GridLayout.FourColumns}>
                                            <InputTextFormGroup
                                                name="usernameValidationRegex"
                                                label="Username Validation Regex"
                                                placeholder="Enter validation regex"
                                            />
                                            <div></div>
                                            <InputTextFormGroup
                                                name="phoneValidationRegex"
                                                label="Phone Validation Regex"
                                                placeholder="Enter validation regex"
                                            />
                                            <InputTextFormGroup
                                                name="passwordValidationRegex"
                                                label="Password Validation Regex"
                                                placeholder="Enter validation regex"
                                            />
                                        </div>
                                    </DetailsSection>
                                </>
                            )}
                        </div>
                    </StaticCard>

                    <StaticCard title="Two-Factor Authentication">
                        <DetailsSection>
                            <div className={GridLayout.TwoColumns}>
                                <ToggleSwitchFormGroup
                                    name="emailOtpRequired"
                                    label="Require OTP verification for Email"
                                />
                                <ToggleSwitchFormGroup
                                    name="phoneOtpRequired"
                                    label="Require OTP verification for Phone Number"
                                />
                            </div>
                        </DetailsSection>
                    </StaticCard>

                    <StaticCard title="Allowed Password Reset Methods">
                        <DetailsSection>
                            <p className="mb-3 text-sm font-medium text-[#757575]">Methods</p>
                            <div className={GridLayout.FiveColumns}>
                                <CheckboxFormGroup name="emailReset" label="Email Address" />
                                <CheckboxFormGroup name="phoneReset" label="Phone Number" />
                                <CheckboxFormGroup name="twoFactorReset" label="2FA" />
                                <CheckboxFormGroup name="bankAccountReset" label="Bank Account" />
                                <CheckboxFormGroup name="pinReset" label="6-Digit PIN" />
                            </div>
                        </DetailsSection>
                    </StaticCard>

                    <div className="flex justify-start gap-3 pt-4">
                        <button
                            type="button"
                            onClick={() => reset()}
                            className="rounded-[6px] border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm text-gray-500 transition hover:bg-gray-100 focus:ring-2 focus:ring-gray-300 focus:outline-none"
                        >
                            Discard
                        </button>
                        <button
                            type="submit"
                            className="rounded-md bg-blue-600 px-[22px] py-[10px] text-sm text-white transition hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                            Save
                        </button>
                    </div>

                    {isDirty && <p className="text-xs text-gray-400">Form has unsaved changes</p>}
                </form>
            </FormProvider>
        </div>
    );
}
