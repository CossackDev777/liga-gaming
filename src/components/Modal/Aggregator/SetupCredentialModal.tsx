'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useForm, FormProvider } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import ModalWrapper from '../ModalWrapper';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { GameProvider, saveProviderCredential } from '@/data/api/Aggregator/gameConfigurationApi';

interface SetupCredentialModalProps {
    isOpen: boolean;
    onClose: () => void;
    provider: GameProvider | null;
    tenantCurrency?: string;
    onSuccess?: () => void;
}

interface FormValues {
    currency: string;
    apiKey: string;
    secretKey: string;
}

const validationSchema = Yup.object({
    currency: Yup.string().required('Currency is required'),
    apiKey: Yup.string().required('API Key is required'),
    secretKey: Yup.string().required('Secret Key is required'),
});

export default function SetupCredentialModal({
    isOpen,
    onClose,
    provider,
    tenantCurrency = 'PHP',
    onSuccess,
}: SetupCredentialModalProps) {
    const methods = useForm<FormValues>({
        resolver: yupResolver(validationSchema),
        defaultValues: {
            currency: tenantCurrency,
            apiKey: '',
            secretKey: '',
        },
        mode: 'onChange',
    });

    const {
        handleSubmit,
        reset,
        formState: { isSubmitting },
    } = methods;

    useEffect(() => {
        if (isOpen) {
            reset({
                currency: tenantCurrency,
                apiKey: '',
                secretKey: '',
            });
        }
    }, [isOpen, reset, tenantCurrency]);

    const onSubmit = async (values: FormValues) => {
        if (!provider) return;

        try {
            const result = await saveProviderCredential({
                providerId: provider.tenant_game_provider_config_id,
                currency: values.currency,
                apiKey: values.apiKey,
                secretKey: values.secretKey,
            });

            if (result.success) {
                toast.success('Credentials saved successfully!');
                onClose();
                onSuccess?.();
            } else {
                const errorResponse = result as { success: boolean; errors?: string[] };
                toast.error(errorResponse.errors?.join(', ') || 'Failed to save credentials');
            }
        } catch (error) {
            console.error('Error saving credentials:', error);
            toast.error('Failed to save credentials');
        }
    };

    const handleDiscard = () => {
        onClose();
    };

    if (!provider) return null;

    return (
        <ModalWrapper isOpen={isOpen} onClose={onClose} addClass="w-[480px] max-w-[480px]">
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-semibold text-[#212121]">
                            Configure Provider Credentials
                        </h2>
                        <button type="button" onClick={onClose}>
                            <X className="h-5 w-5 text-gray-500 hover:text-black" />
                        </button>
                    </div>

                    <p className="mb-4 text-sm font-normal text-[#757575]">
                        {provider.provider_name} · {provider.total_game} games
                    </p>

                    <div className="mb-4 border-t border-[#E0E0E0]" />

                    <div className="space-y-4">
                        <InputTextFormGroup
                            name="currency"
                            label="Currency"
                            placeholder="Currency"
                            disabled={true}
                        />

                        <InputTextFormGroup
                            name="apiKey"
                            label="API Key"
                            placeholder="Enter API Key"
                            type="password"
                            required={true}
                        />

                        <InputTextFormGroup
                            name="secretKey"
                            label="Secret Key"
                            placeholder="Enter Secret Key"
                            type="password"
                            required={true}
                        />
                    </div>

                    <div className="my-4 border-t border-[#E0E0E0]" />

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleDiscard}
                            className="rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm hover:bg-gray-100"
                        >
                            Discard
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm text-white hover:bg-blue-600 disabled:opacity-50"
                        >
                            {isSubmitting ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </FormProvider>
        </ModalWrapper>
    );
}
