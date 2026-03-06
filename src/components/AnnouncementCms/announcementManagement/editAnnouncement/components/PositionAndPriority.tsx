"use client";

import { FC } from 'react';
import { Card } from 'primereact/card';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';

type Props = {
    isExpired: boolean
}
const PositionAndPriority: FC<Props> = ({ isExpired }) => {
    const positionOptions = [
        { label: 'Modal', value: 'modal' },
        { label: 'Header', value: 'header' },
        { label: 'Top', value: 'top' },
    ];

    return (
        <Card className="flex w-full flex-col rounded-xl bg-white p-5 shadow-md min-w-[340px]">
            <div className="flex items-center justify-between border-gray-200 pb-4">
                <h2 className="text-base font-medium text-gray-900">Position & Priority</h2>
            </div>
            <div className="flex flex-wrap gap-5">
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <SelectFormGroup
                        name={`position`}
                        label="Position"
                        options={positionOptions}
                        placeholder="Select Position"
                        addClassName="w-full"
                        required
                        disabled={!isExpired}
                    />
                </div>
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <InputTextFormGroup
                        name={`priority`}
                        label="Priority"
                        subLabel='0 (Highest) ← → 999 (Lowest)'
                        type='number'
                        placeholder="Fill in promotion name"
                        addClassName="w-full"
                        required
                        disabled={!isExpired}
                    />
                </div>
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <InputTextFormGroup
                        name={`display_order`}
                        label="Display Order"
                        type='number'
                        addClassName="w-full"
                        required
                        disabled={!isExpired}
                    />
                </div>
            </div>
        </Card>
    )
}

export default PositionAndPriority