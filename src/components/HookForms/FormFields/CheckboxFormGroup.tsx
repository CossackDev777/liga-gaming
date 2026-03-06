import { useController, useFormContext } from 'react-hook-form';

export const CheckboxFormGroup = ({ name, label }: { name: string; label: string }) => {
    const { control } = useFormContext();
    const { field } = useController({ name, control });

    return (
        <div className="flex items-center gap-2">
            <div
                className={`flex h-4 w-4 cursor-pointer items-center justify-center rounded border-2 ${
                    field.value ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                }`}
                onClick={() => field.onChange(!field.value)}
            >
                {field.value && (
                    <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                        />
                    </svg>
                )}
            </div>
            <label
                className="cursor-pointer text-sm text-[#9E9E9E]"
                onClick={() => field.onChange(!field.value)}
            >
                {label}
            </label>
        </div>
    );
};
