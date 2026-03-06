"use client";

import React, { useState, KeyboardEvent } from "react";
import { Label } from "@/components/ui/label";
import { ErrorMessage, useField } from "formik";

interface IpTagInputProps {
    name: string;
    label?: string;
    placeholder?: string;
    required?: boolean;
}

const IpTagInputFormGroup: React.FC<IpTagInputProps> = ({
    name,
    label,
    required
}) => {
    const [ips, setIps] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState<string>("");
    const [, , helpers] = useField<string[]>({ name });

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            const newIp = inputValue.trim();
            if (newIp && !ips.includes(newIp)) {
                const updatedIps = [...ips, newIp];
                helpers.setValue(updatedIps);
                setIps(updatedIps);
                setInputValue("");
            }
        }
    };

    const handleRemove = (ip: string) => {
        const updatedIps = ips.filter((item) => item !== ip);
        helpers.setValue(updatedIps);
        setIps(updatedIps);
    };

    return (
        <div className={`space-y-2`}>
            <div className="flex items-center justify-between">
                <Label className="text-[#757575] font-medium">
                    {label}
                    {required && <span className="text-red-500 ml-1">*</span>}
                </Label>
            </div>
            <div className="flex flex-wrap items-center gap-2 px-2 py-1 border rounded-lg bg-[#fafafa] border-[#e0e0e0] text-[#212121] focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[#2463eb] focus-within:border-transparent">
                {ips.map((ip) => (
                    <div
                        key={ip}
                        className="flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-600 text-white"
                    >
                        <span>{ip}</span>
                        <button
                            onClick={() => handleRemove(ip)}
                            className="text-white font-bold leading-none hover:text-red-200 focus:outline-none"
                            aria-label={`Remove ${ip}`}
                            type="button"
                        >
                            ×
                        </button>
                    </div>
                ))}
                <input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 min-w-[100px] p-1 bg-transparent outline-none border-none"
                    placeholder="Add IP..."
                />
            </div>
            <ErrorMessage name={name} component="div" className="text-red-500 text-sm" />
        </div>
    );
};

export default IpTagInputFormGroup;
