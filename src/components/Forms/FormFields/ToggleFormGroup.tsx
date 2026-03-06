import { ErrorMessage, useField, useFormikContext } from 'formik';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ToggleFormGroupProps {
    name: string;
    label: string;
    value: string;
}

interface FormValues {
    [key: string]: string | boolean | number;
}

export const ToggleFormGroup = ({ name, label }: ToggleFormGroupProps) => {
    const [field] = useField(name);
    const { setFieldValue } = useFormikContext<FormValues>();

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label htmlFor={name} className="me-5 inline-flex cursor-pointer items-center">
                    <span className="mx-3 ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">
                        {label}
                    </span>
                    <Input
                        {...field}
                        id={name}
                        type="checkbox"
                        className="peer sr-only w-0"
                        checked={field.value === 'ACTIVE'}
                        onChange={(e) =>
                            setFieldValue(name, e.target.checked ? 'ACTIVE' : 'INACTIVE')
                        }
                    />
                    <div className="peer relative h-7 w-14 rounded-full bg-gray-200 peer-checked:bg-green-600 peer-focus:outline-none after:absolute after:start-[4px] after:top-0.5 after:h-6 after:w-6 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-checked:after:border-white rtl:peer-checked:after:-translate-x-full dark:border-gray-600 dark:bg-gray-700 dark:peer-checked:bg-green-600"></div>
                </Label>
                <ErrorMessage name={name} component="div" className="text-sm text-red-500" />
            </div>
        </div>
    );
};
