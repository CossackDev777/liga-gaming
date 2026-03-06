import { useState, useEffect } from 'react';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { useTranslations } from 'next-intl';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';
import { fetchPtTemplate } from '@/data/api/Tenant/tenantManagementTable';
import { PtManagementTableDataType } from '@/types/ptTypes';
import { ResetPasswordField } from '@/components/Forms/FormFields/ResetPasswordField';

interface AgentFullInfoTypeProps {
    isSubmitting: boolean;
    onBack: () => void;
}
const AgentInformation = ({ isSubmitting, onBack }: AgentFullInfoTypeProps) => {
    const t = useTranslations('agentManagement');
    const [ptOptions, setPtOptions] = useState<PtManagementTableDataType[]>([]);

    const loadData = async () => {
        try {
            const updatedPtOptions = await fetchPtTemplate();
            setPtOptions(updatedPtOptions);
        } catch (error) {
            console.error('Error loading data:', error);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleClose = () => {
        onBack();
    };

    return (
        <div className="w-full">
            <div className="grid grid-cols-3 gap-6">
                <div className="space-y-5">
                    <InputTextFormGroup
                        name="name"
                        label={t('inputfield.title.agentName')}
                        placeholder={t('inputfield.placeholder.agentName')}
                        required
                    />
                    <SelectFormGroup
                        name="pt_template_id"
                        label={t('inputfield.title.ptTemplate')}
                        options={ptOptions.map((ptOption) => ({
                            label: ptOption.name,
                            value: ptOption.id,
                        }))}
                        required
                    />
                </div>
                <div className="space-y-5">
                    <InputTextFormGroup
                        name="contact.email"
                        label={t('inputfield.title.emailAddress')}
                        placeholder={t('inputfield.placeholder.emailAddress')}
                        required
                    />
                    <InputTextFormGroup
                        name="username"
                        label={t('inputfield.title.agentUsername')}
                        placeholder={t('inputfield.placeholder.agentUsername')}
                        required
                        addClassName="w-full"
                        disabled
                        autocompleted
                    />
                </div>
                <div className="space-y-5">
                    <InputTextFormGroup
                        name="contact.phone"
                        label={t('inputfield.title.contactNumber')}
                        placeholder={t('inputfield.placeholder.contactNumber')}
                        required
                    />
                    <ResetPasswordField
                        name="agent_password"
                        label={t('inputfield.title.agentPassword')}
                        placeholder={'********'}
                        required
                        addClassName="space-y-2"
                    />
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
                    {isSubmitting ? t('modal.submitting') : t('modal.save_change_btn')}
                </button>
            </div>
        </div>
    );
};

export default AgentInformation;
