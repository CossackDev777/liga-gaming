import { useEffect } from 'react';
import { useFormContext, useFieldArray } from 'react-hook-form';
import { FaX } from 'react-icons/fa6';

interface ShowIpListFormGroupProps {
    name: string;
    label: string;
    initialIps: string[];
}

export const ShowIpListFormGroup = ({ name, initialIps }: ShowIpListFormGroupProps) => {
    const {
        control,
        setValue,
        watch,
        formState: { errors },
    } = useFormContext();

    const { append, remove, replace } = useFieldArray({
        control,
        name,
    });

    const ipList = watch(name) as string[];

    useEffect(() => {
        if (initialIps?.length && (!ipList || ipList.length === 0)) {
            replace(initialIps.map((ip) => ({ value: ip })));
            setValue(name, initialIps);
        }
    }, [initialIps, ipList, name, replace, setValue]);

    const handleAdd = () => append('');
    const handleRemove = (index: number) => remove(index);
    const handleChange = (index: number, value: string) => {
        const updated = [...ipList];
        updated[index] = value;
        setValue(name, updated);
    };

    const fieldError = errors[name];
    const error =
        (typeof fieldError?.message === 'string'
            ? fieldError.message
            : typeof (fieldError as Record<string, unknown>)?.root === 'object' &&
                typeof ((fieldError as Record<string, unknown>).root as Record<string, unknown>)
                    ?.message === 'string'
              ? (((fieldError as Record<string, unknown>).root as Record<string, unknown>)
                    .message as string)
              : '') || '';
    return (
        <div className="space-y-2">
            {ipList?.map((ip, i) => (
                <div
                    key={`${name}-${i}`}
                    className="flex items-center justify-between gap-2 rounded-md border pr-2"
                >
                    <input
                        type="text"
                        value={ip}
                        onChange={(e) => handleChange(i, e.target.value)}
                        className="flex-1 rounded-md p-2 focus:border-none focus:outline-none"
                        placeholder={`IP Address ${i + 1}`}
                        inputMode="numeric"
                    />
                    {ipList.length > 1 && (
                        <button
                            type="button"
                            onClick={() => handleRemove(i)}
                            className="text-red-500 hover:text-red-700"
                            title="Remove IP"
                        >
                            <FaX className="text-sm text-blue-600" />
                        </button>
                    )}
                </div>
            ))}

            <button
                type="button"
                onClick={handleAdd}
                className="text-sm font-medium text-blue-600 hover:underline"
            >
                + Add IP Address
            </button>

            {error && <div className="text-sm text-red-500">{error}</div>}
        </div>
    );
};
