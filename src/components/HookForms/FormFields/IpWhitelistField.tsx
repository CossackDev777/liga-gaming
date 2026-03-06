import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { InputTextFormGroup } from '@/components/HookForms/FormFields/InputTextFormGroup';
import { toast } from 'react-toastify';

interface IpWhitelistFieldProps {
    name: string;
    label: string;
    disabled?: boolean;
}

export const IpWhitelistField: React.FC<IpWhitelistFieldProps> = ({
    name,
    label,
    disabled = false,
}) => {
    const { setValue, watch } = useFormContext();
    const ips = watch(name) || [];
    const [ipInput, setIpInput] = useState('');

    const handleAddIp = (ip: string) => {
        const trimmed = ip.trim();
        if (trimmed && !ips.includes(trimmed)) {
            setValue(name, [...ips, trimmed]);
        } else if (ips.includes(trimmed)) {
            toast.error(`IP ${trimmed} already exists.`);
        }
        setIpInput('');
    };

    const handleRemove = (ip: string) => {
        setValue(
            name,
            ips.filter((x: string) => x !== ip),
        );
    };

    if (disabled) {
        return (
            <InputTextFormGroup
                name={name}
                label={label}
                disabled
                placeholder={ips.length ? ips.join(', ') : 'No IPs configured'}
            />
        );
    }

    return (
        <div className="w-full md:col-span-1">
            <label className="mb-2 block text-sm font-medium text-gray-700">{label}</label>

            <input
                type="text"
                placeholder="Enter IP address"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddIp(ipInput))}
                className="mb-2 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />

            <div className="flex flex-col gap-2">
                {ips.map((ip: string) => (
                    <div
                        key={ip}
                        className="flex items-center justify-between rounded border border-gray-300 bg-gray-200 px-3 py-2 text-sm text-gray-700"
                    >
                        <span>{ip}</span>
                        <button
                            type="button"
                            onClick={() => handleRemove(ip)}
                            className="ml-2 text-gray-500 hover:text-gray-800"
                        >
                            ×
                        </button>
                    </div>
                ))}
                {ips.length === 0 && (
                    <p className="text-sm text-gray-500">No IP addresses added yet</p>
                )}
            </div>
        </div>
    );
};
