'use client';

import { Card } from 'primereact/card';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';
import { ToggleFormGroup } from '@/components/Forms/FormFields/ToggleFormGroup';
const General = () => {
    const pageOptions = [
        { label: 'FAQ', value: 'FAQ' },
        { label: 'Terms', value: 'Terms' },
    ];
    return (
        <Card className="flex w-full min-w-[340px] flex-col rounded-xl bg-white p-5 shadow-md">
            <div className="flex w-full justify-between py-2">
                <div className="flex flex-wrap gap-5">
                    <div className="max-w-[300px] min-w-[300px] flex-1">
                        <SelectFormGroup
                            name={`page_name`}
                            label="Page"
                            options={pageOptions}
                            placeholder="Select Content Status"
                            addClassName="w-full"
                        />
                    </div>
                    <div className="max-w-[300px] min-w-[300px] flex-1">
                        <InputTextFormGroup
                            name={`page_id`}
                            label="Page ID"
                            placeholder="Enter Page ID"
                            addClassName="w-full"
                            required
                        />
                    </div>
                </div>

                <div className="items-center">
                    <ToggleFormGroup name={`status`} label="Active" value="status" />
                </div>
            </div>
        </Card>
    );
};

export default General;
