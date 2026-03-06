import { useState } from "react";
import { Category, ProviderPT } from "@/types/ptTypes";
import { Input } from "@/components/ui/input";
import { useField } from "formik";

interface ProvidersInputFormGroupProps {
    name: string;
    label: string;
    categories: Category[];
    required?: boolean;
    disabled?: boolean;
}

export const ProvidersInputTextFormGroup = ({
    name,
    categories,
}: ProvidersInputFormGroupProps) => {
    const [field, , helpers] = useField<Record<string, ProviderPT[]>>(name);

    const [selCategoryId, setSelCategoryId] = useState<string>(categories[0]?.category_code);

    const handleSelCategoryId = (category: Category) => {
        setSelCategoryId(category.category_code);
    };

    const handleUpdate = (index: number, updatedProvider: ProviderPT) => {
        const clampedPercentage = Math.max(0, Math.min(100, updatedProvider.pt_percentage));
        const updated = [...(field.value?.[selCategoryId] || [])];
        updated[index] = { ...updatedProvider, pt_percentage: clampedPercentage };

        helpers.setValue({
            ...field.value,
            [selCategoryId]: updated,
        });
    };

    return (
        <>
            <div className="flex justify-between bg-gray-200 text-gray-800 rounded-md p-1">
                {categories.map((category, index) => {
                    const isActive = category.category_code === selCategoryId;
                    return (
                        <button
                            type="button"
                            key={index}
                            className={`flex-1 h-9 rounded-md cursor-pointer ${isActive ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-800"
                                } text-center flex items-center justify-center`}
                            onClick={() => handleSelCategoryId(category)}
                        >
                            {category.category_name}
                        </button>
                    );
                })}
            </div>
            <div className="mt-[22px]">

                <div className="space-y-2">
                    {
                        field.value?.[selCategoryId]?.map((pt, i) => (
                            <div key={i} className="flex items-center gap-2 rounded-md justify-between w-full">
                                <div className=" w-3/5">
                                    <label
                                    >
                                        {pt.provider_name}
                                    </label>
                                </div>
                                <div className="focus:outline-none border border-gray-200 bg-gray-100 pr-2 rounded-md w-2/5 flex justify-between items-center">
                                    <Input
                                        value={pt.pt_percentage}
                                        onChange={(e) => !isNaN(Number(e.target.value)) && handleUpdate(i, { ...pt, pt_percentage: parseFloat(e.target.value) })}
                                        className="w-full bg-transparent border-0 focus-visible:ring-offset-0 focus:outline-none focus:border-0 focus-visible:ring-0 appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0"
                                        placeholder="Enter PT percentage"
                                    />
                                    %
                                </div>
                            </div>
                        ))
                    }
                </div>
            </div>
        </>
    );
};
