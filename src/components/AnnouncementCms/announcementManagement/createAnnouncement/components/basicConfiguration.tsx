"use client";

import { Card } from 'primereact/card';
import { SelectFormGroup } from '@/components/Forms/FormFields/SelectFormGroup';

const BasicConfiguration = () => {
    const typeOptions = [
        { label: 'Pop Up', value: 'popup' },
        { label: 'Banner', value: 'banner' },
        { label: 'Notice', value: 'notice' },
    ];
    const scopeOptions = [
        { label: 'User Facing', value: 'USER_FACING' },
        { label: 'Admin Panel', value: 'ADMIN_PANEL' },
        { label: 'Both', value: 'BOTH' },
    ];
    const visibilityOfScopeOptions = [
        { label: 'Tenant Only', value: 'TENANT_ONLY' },
        { label: 'Global', value: 'GLOBAL' },
        { label: 'Tenant and Children', value: 'TENANT_AND_CHILDREN' },
    ];

    return (
        <Card className="flex w-full flex-col rounded-xl bg-white p-5 shadow-md min-w-[340px]">
            <div className="flex items-center justify-between border-gray-200 pb-4">
                <h2 className="text-base font-medium text-gray-900">Basic Configuration</h2>
            </div>
            <div className="flex flex-wrap gap-5">
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <SelectFormGroup
                        name={`type`}
                        label="Type"
                        options={typeOptions}
                        placeholder="Select Type"
                        addClassName="w-full"
                        required
                    />
                </div>
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <SelectFormGroup
                        name={`scope`}
                        label="Scope"
                        options={scopeOptions}
                        placeholder="Select Scope"
                        addClassName="w-full"
                        required
                    />
                </div>
                <div className="max-w-[300px] min-w-[300px] flex-1">
                    <SelectFormGroup
                        name={`visibilityOfScope`}
                        label="Visibility Of Scope"
                        options={visibilityOfScopeOptions}
                        placeholder="Select Visibility of Scope"
                        addClassName="w-full"
                        required
                    />
                </div>
            </div>
        </Card>
    );
};

export default BasicConfiguration;
