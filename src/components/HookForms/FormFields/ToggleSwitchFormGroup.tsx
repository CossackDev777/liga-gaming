import { useFormContext, Controller } from 'react-hook-form';
import { ToggleSwitch } from '@/components/ToggleSwitch';

interface ToggleSwitchFormGroupProps {
    name: string;
    label?: string;
    disabled?: boolean;
    fullWidth?: boolean;
}

export const ToggleSwitchFormGroup: React.FC<ToggleSwitchFormGroupProps> = ({
    name,
    label,
    disabled = false,
    fullWidth = true,
}) => {
    const { control } = useFormContext();

    return (
        <div className={fullWidth ? 'w-full' : 'w-auto'}>
            {label && <label className="text-sm font-medium text-[#757575]">{label}</label>}

            <Controller
                name={name}
                control={control}
                render={({ field }) => (
                    <ToggleSwitch
                        enabled={field.value}
                        onChange={field.onChange}
                        disabled={disabled}
                    />
                )}
            />
        </div>
    );
};
