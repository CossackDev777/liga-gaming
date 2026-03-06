import { SelectFormGroup } from '@/components/HookForms/FormFields/SelectFormGroup';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import VIPLevels from '@/components/PromotionAndReward/createPromotion/targetConfiguration/VIPLevels';
import NewUserCheckbox from '@/components/PromotionAndReward/createPromotion/targetConfiguration/NewUserCheckbox';

const frequencyOptions = [
    { label: 'Once per life time', value: 'oncePerLifeTime' },
    { label: 'Unlimited', value: 'unlimited' },
];

const TargetConfiguration = () => {
    return (
        <div className="flex flex-col gap-5">
            <h2 className="text-lg font-semibold text-gray-900">Target Configuration</h2>

            <div className="flex flex-col gap-8">
                <NewUserCheckbox name="isNewUsersOnly" />
                <VIPLevels name="vipLevels" />

                <div className="flex flex-wrap justify-start gap-8">
                    <div className="flex-1">
                        <InputTextFormGroup
                            name="totalClaims"
                            type="number"
                            label="Total Claims Allowed"
                            placeholder="e.g., 1000 (leave empty for unlimited)"
                            required
                        />
                    </div>
                    <div className="flex-1">
                        <InputTextFormGroup
                            name="claimsPerUser"
                            type="number"
                            label="Claims Per User"
                            placeholder="e.g., 20 (leave empty for unlimited)"
                            required
                        />
                    </div>
                    <div className="flex-1">
                        <SelectFormGroup
                            name="frequency"
                            label="Frequency Restriction"
                            icon={<i className="pi pi-clock text-blue-500" />}
                            options={frequencyOptions}
                            placeholder="Select frequency restriction"
                            required
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TargetConfiguration;
