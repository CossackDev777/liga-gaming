import { FC } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { FaCheck } from 'react-icons/fa6';

type VIPLevelsProps = {
    name: string;
};

const vipLevelsOptions = [
    { label: 'Bronze VIP', value: 'bronze' },
    { label: 'Silver VIP', value: 'silver' },
    { label: 'Gold VIP', value: 'gold' },
    { label: 'Platinum VIP', value: 'platinum' },
    { label: 'Diamond VIP', value: 'diamond' },
];

const VIPLevels: FC<VIPLevelsProps> = ({ name }) => {
    const { control } = useFormContext();
    const {
        field: { value, onChange },
        fieldState: { error },
    } = useController<Record<string, string[]>>({ name, control });

    const handleVipToggle = (vipValue: string) => {
        const current = (value as string[]) || [];
        if (current.includes(vipValue)) {
            onChange(current.filter((v) => v !== vipValue));
        } else {
            onChange([...current, vipValue]);
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">
                VIP Levels
                <span className="ml-1 text-red-500">*</span>
            </p>
            <div className="flex flex-wrap justify-start gap-5">
                {vipLevelsOptions.map((level) => {
                    const isSelected = (value as string[])?.includes(level.value);
                    return (
                        <div
                            key={level.value}
                            onClick={() => handleVipToggle(level.value)}
                            className={cn(
                                'flex cursor-pointer items-center gap-2 rounded-lg border border-[#EEEEEE] px-4 py-3 text-sm font-medium',
                                {
                                    'border-blue-500/20': isSelected,
                                    'bg-blue-100': isSelected,
                                },
                            )}
                        >
                            <span className={cn({ 'text-blue-500': isSelected })}>
                                {level.label}
                            </span>
                            {isSelected && <FaCheck className="size-3 text-blue-500" />}
                        </div>
                    );
                })}
            </div>
            {error && <p className="text-sm text-red-500">{error.message}</p>}
        </div>
    );
};

export default VIPLevels;
