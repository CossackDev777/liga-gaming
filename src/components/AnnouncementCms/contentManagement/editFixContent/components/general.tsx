'use client';

import { Card } from 'primereact/card';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';
import { InputTextFormGroup } from '@/components/Forms/FormFields/InputTextFormGroup';

const General = () => {
    const pageOptions = [
        { label: 'About Us', value: 'aboutus' },
        { label: 'Contact Us', value: 'contactus' },
        { label: 'FAQ', value: 'faq' },
        { label: 'Terms', value: 'terms' },
        { label: 'Privacy', value: 'privacy' },
        { label: 'Help', value: 'help' },
        { label: 'Support', value: 'support' },
    ];
    return (
        <Card className="flex w-full min-w-[340px] flex-col rounded-xl bg-white p-5 shadow-md">
            <div className="flex flex-wrap gap-5">
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <SelectFormGroup
                        name={`page`}
                        label="Page"
                        options={pageOptions}
                        placeholder="Select Content Status"
                        addClassName="w-full"
                    />
                </div>
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <InputTextFormGroup
                        name={`pageId`}
                        label="Page ID"
                        placeholder="Enter Page ID"
                        addClassName="w-full"
                        required
                    />
                </div>
            </div>
        </Card>
    );
};

export default General;
