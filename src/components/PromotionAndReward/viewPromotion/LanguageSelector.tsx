import { cn } from '@/lib/utils';

type Option = {
    value: string;
    label: string;
    subLabel?: string;
};

type LanguageSelectorProps = {
    options: Option[];
    selected: string;
    onSelect: (value: string) => void;
    title?: string;
    selectedChipStyles?: string;
    chipColor?: string;
};

const LanguageSelector = ({
    options,
    selected,
    onSelect,
    title = 'Languages',
    selectedChipStyles = 'bg-blue-600/10 text-blue-600 border-blue-200',
    chipColor = 'bg-gray-100',
}: LanguageSelectorProps) => {
    return (
        <div className="flex flex-col gap-3">
            <h3 className="text-sm font-medium text-gray-600">{title}</h3>
            <div className="flex flex-wrap items-center gap-2">
                {options.map((option) => {
                    const isSelected = selected === option.value;

                    return (
                        <div
                            key={option.value}
                            className={cn(
                                chipColor,
                                'flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 px-3 py-2 text-sm text-neutral-700 transition-colors',
                                { [selectedChipStyles]: isSelected },
                            )}
                            onClick={() => onSelect(option.value)}
                        >
                            <div className="flex items-center gap-2">
                                {option.subLabel && (
                                    <span className="text-xs">{option.subLabel}</span>
                                )}
                                <span className="font-medium">{option.label}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default LanguageSelector;
