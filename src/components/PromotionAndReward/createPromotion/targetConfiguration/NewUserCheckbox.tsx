import { FC } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import * as Checkbox from '@radix-ui/react-checkbox';
import { FaCheck } from 'react-icons/fa6';

type NewUserCheckboxProps = {
    name: string;
};

const NewUserCheckbox: FC<NewUserCheckboxProps> = ({ name }) => {
    const { control } = useFormContext();
    const {
        field: { value, onChange },
    } = useController<Record<string, boolean>>({ name, control });

    return (
        <div className="flex h-full w-full max-w-[410px] flex-col gap-2 rounded-lg border border-gray-200 p-3">
            <div className="flex items-center gap-3">
                <Checkbox.Root
                    id="new-user-checkbox"
                    checked={value as boolean}
                    onCheckedChange={onChange}
                    className="data-[state=checked]:border-primary data-[state=checked]:bg-primary flex size-5 items-center justify-center rounded border border-gray-300 bg-white"
                >
                    <Checkbox.Indicator className="text-white">
                        <FaCheck size={12} />
                    </Checkbox.Indicator>
                </Checkbox.Root>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="new-user-checkbox"
                        className="flex cursor-pointer items-center gap-2"
                    >
                        <img src="/users.svg" alt="Users" />
                        <span className="text-sm font-medium text-black">New User Only</span>
                    </label>

                    <p className="text-sm text-gray-600">
                        Only new user will be able to claim this promotion
                    </p>
                </div>
            </div>
        </div>
    );
};

export default NewUserCheckbox;
