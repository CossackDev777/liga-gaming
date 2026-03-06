import { useEffect, useState, useCallback } from "react";
import { fetchSystemAccess, putSystemAccess } from "@/data/api/Tenant/tenantManagementTable";
import { useTranslations } from "next-intl";
import { Label } from "@radix-ui/react-label";
import { Input } from "@/components/ui/input";
import { SystemAccess } from "@/types/tenantTypes";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { PtManagementTableDataType } from "@/types/ptTypes";
import { fetchPtTemplateDetail } from "@/data/api/Tenant/ptManagementTable";

type SAKey = keyof SystemAccess;

interface Props {
    agentId: string;
    onBack: () => void;
}

type CategoryItem =
    PtManagementTableDataType["pt_percentage_by_category"][string][number];

const AgentSettings = ({ agentId, onBack }: Props) => {
    const t = useTranslations("tenantManagement.systemAccess");
    const [loading, setLoading] = useState<boolean>(true);
    const { ptTemplateId, ptTemplateName } = useSelector(
        (state: RootState) => state.agentConfiguration
    );
    const [categoryIds, setCategories] = useState<string[]>([]);
    const [selCategoryId, setSelCategoryId] = useState<string>("");

    const [ptTemplateDetail, setPtTemplateDetail] =
        useState<PtManagementTableDataType>({
            id: "",
            name: "",
            description: "",
            pt_percentage_by_category: {},
            created_at: 0,
            updated_at: 0,
        });

    const handleSelCategoryId = (categoryId: string) => {
        setSelCategoryId(categoryId);
    };

    const handleChange = (fieldPath: string, value: string | number) => {
        const match = fieldPath.match(
            /pt_percentage_by_category\.(.+)\[(\d+)\]\.pt_percentage/
        );
        if (match) {
            const categoryId = match[1];
            const idx = Number(match[2]);
            setPtTemplateDetail((prevData) => {
                const newData: PtManagementTableDataType = {
                    ...prevData,
                    pt_percentage_by_category: {
                        ...prevData.pt_percentage_by_category,
                        [categoryId]: [
                            ...prevData.pt_percentage_by_category[categoryId],
                        ],
                    },
                };
                newData.pt_percentage_by_category[categoryId][idx] = {
                    ...newData.pt_percentage_by_category[categoryId][idx],
                    pt_percentage: Math.max(0, Math.min(100, Number(value))),
                };
                return newData;
            });
        }
    };

    const getPtTemplates = useCallback(
        async (templateId: string) => {
            try {
                const updatedPtTemplateDetail = await fetchPtTemplateDetail(
                    agentId,
                    templateId
                );
                setPtTemplateDetail(updatedPtTemplateDetail);

                const updatedCategoryIds = Object.keys(
                    updatedPtTemplateDetail.pt_percentage_by_category
                );
                setCategories(updatedCategoryIds);
                setSelCategoryId((prev) =>
                    prev && updatedCategoryIds.includes(prev)
                        ? prev
                        : updatedCategoryIds[0] ?? ""
                );
            } catch (error: unknown) {
                if (error instanceof Error) {
                    console.error("Error fetching PT Template details:", error.message);
                } else {
                    console.error("Error fetching PT Template details:", error);
                }
            }
        },
        [agentId]
    );

    const [systemAccess, setSystemAccess] = useState<SystemAccess>({
        promotion_enabled: false,
        vip_system_enabled: false,
        affiliate_enabled: false,
        achievement_enabled: false,
        rebate_enabled: false,
        cashback_enabled: false,
        referral_enabled: false,
    });

    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    useEffect(() => {
        let mounted = true;
        const loadData = async () => {
            try {
                setLoading(true);
                const response = await fetchSystemAccess(agentId);
                if (!mounted) return;
                setSystemAccess(response);

                if (ptTemplateId) {
                    await getPtTemplates(ptTemplateId);
                } else {
                    setCategories([]);
                    setSelCategoryId("");
                }
            } finally {
                if (mounted) setLoading(false);
            }
        };
        loadData();
        return () => {
            mounted = false;
        };
    }, [agentId, ptTemplateId, getPtTemplates]);

    if (loading) {
        return (
            <div className="flex justify-center w-full">
                <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-2 text-gray-600">Loading ...</p>
                </div>
            </div>
        );
    }

    const handleCheckboxChange = (feature: keyof SystemAccess) => {
        setSystemAccess((prev) => ({
            ...prev,
            [feature]: !prev[feature],
        }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const response = await putSystemAccess(agentId, systemAccess);
            if (response.success) {
                toast.success(t("toast.systemAccessUpdateSuccess"));
            } else {
                toast.error(t("toast.systemAccessUpdateFailed"));
            }
        } catch (error: unknown) {
            if (error instanceof Error) {
                toast.error(error.message || t("toast.systemAccessUpdateFailed"));
            } else {
                toast.error(String(error) || t("toast.systemAccessUpdateFailed"));
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        onBack();
    };

    return (
        <div className="w-full">
            <div className="text-gray-500 flex justify-between items-center h-5">
                <div className="pr-4 font-work-sans text-gray-500 text-base leading-normal tracking-normal">
                    <span>System Access</span>
                </div>
                <div className="pl-4 flex-grow">
                    <hr className="w-full" />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-gray-500 mt-[30px]">
                {(Object.keys(systemAccess) as SAKey[]).map((key) => {
                    const value = systemAccess[key];
                    return (
                        <div key={key} className="flex items-center gap-2 justify-between">
                            <Label
                                className="inline-flex items-center me-5 cursor-pointer w-[200px] justify-between"
                                onClick={() => handleCheckboxChange(key)}
                            >
                                <span className="mr-3">{t(key)}</span>
                                <Input
                                    type="checkbox"
                                    className="sr-only peer w-0"
                                    checked={value}
                                    onChange={() => handleCheckboxChange(key)}
                                />
                                <div className="relative w-14 h-7 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:start-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all dark:border-gray-600 peer-checked:bg-green-600 dark:peer-checked:bg-green-600"></div>
                            </Label>
                        </div>
                    );
                })}
            </div>

            <div className="text-gray-500 flex justify-between items-center h-5 mt-[30px]">
                <div className="pr-4 font-work-sans text-gray-500 text-base leading-normal tracking-normal">
                    <span>Game Access</span>
                </div>
                <div className="pl-4 flex-grow">
                    <hr className="w-full" />
                </div>
            </div>

            <div className="mt-[30px] text-gray-500 flex justify-between gap-8">
                <div className="">
                    <p className="mb-3 text-black">PT Template</p>
                    <div className="w-[330px] h-[40px] rounded-lg border-1 border-[#EEEEEE] bg-[#FAFAFA] text-[#9E9E9E] flex items-center p-3">
                        <p>{ptTemplateName}</p>
                    </div>
                </div>
            </div>

            <div>
                {categoryIds.length > 0 && (
                    <>
                        <div className="flex justify-between bg-gray-200 text-gray-800 rounded-md p-1 mt-5">
                            {categoryIds.map((categoryId) => {
                                const isActive = categoryId === selCategoryId;
                                return (
                                    <Button
                                        type="button"
                                        key={categoryId}
                                        className={`flex-1 h-9 rounded-md cursor-pointer ${isActive
                                            ? "bg-blue-500 text-white"
                                            : "bg-gray-200 text-gray-800"
                                            } text-center flex items-center justify-center`}
                                        onClick={() => handleSelCategoryId(categoryId)}
                                    >
                                        {categoryId}
                                    </Button>
                                );
                            })}
                        </div>

                        <div className="mt-[22px]">
                            {ptTemplateDetail?.pt_percentage_by_category[
                                selCategoryId
                            ]?.map((category: CategoryItem, index: number) => {
                                return (
                                    <div
                                        key={`${selCategoryId}-${index}`}
                                        className="flex w-full justify-between h-10 items-center mb-[22px]"
                                    >
                                        <div className="px-[15px] py-[10px] text-sm">
                                            {category.provider_name}
                                        </div>
                                        <div className="flex w-[192px] justify-between items-center h-full">
                                            <div className="text-sm">PT Percentage</div>
                                            <div className="w-20 flex h-full justify-between items-center bg-gray-100 rounded-md p-[10px]">
                                                <Input
                                                    value={category.pt_percentage}
                                                    onChange={(e) =>
                                                        !isNaN(Number(e.target.value)) &&
                                                        handleChange(
                                                            `pt_percentage_by_category.${selCategoryId}[${index}].pt_percentage`,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full rounded-md border-0 px-0 py-2 text-base bg-transparent focus:border-0 focus-visible:ring-0 focus-visible:ring-offset-0 border-gray-300"
                                                />
                                                <p className="text-sm">%</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>

            <div className="flex justify-end gap-4 pt-4">
                <button
                    type="button"
                    onClick={handleClose}
                    className="cursor-pointer text-[#757575] border border-[#e0e0e0] rounded-xl px-6 py-3 hover:bg-[#fafafa] disabled:opacity-50"
                >
                    {t("discard_btn")}
                </button>
                <button
                    type="button"
                    onClick={handleSubmit}
                    className="cursor-pointer bg-[#2463eb] text-white px-6 py-3 rounded-xl hover:bg-[#2463eb]/90 disabled:opacity-60"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? t("submitting") : t("save_change_btn")}
                </button>
            </div>
        </div>
    );
};

export default AgentSettings;
