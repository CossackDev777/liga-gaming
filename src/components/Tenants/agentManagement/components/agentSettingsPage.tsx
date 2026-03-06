"use client";

import { AgentFullInfoType, AgentEditFormValues } from "@/types/agentTypes";
import React, { ReactNode, useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import { Formik, Form } from "formik";
import { FormikDirtyTracker } from "@/components/Forms/FormikDirtyTracker";
import { useTranslations } from "next-intl";
import * as Yup from "yup";
import {
    setIsDirty,
    setPtTemplateId,
    setPtTemplateName,
} from "@/lib/store/slices/modalSlices/Tenant/agentConfigurationSlice";
import { ToggleFormGroup } from "@/components/Forms/FormFields/ToggleFormGroup";
import AgentInformation from "./agentInformation";
import AgentCreditHistory from "./agentCreditHistory";
import AgentSettings from "./agentSettings";
import { putAgentInformation } from "@/data/api/Tenant/agentManagementTable";
import { toast } from "react-toastify";

export interface SettingsTab {
    key: string;
    label: string;
    content: ReactNode;
}

interface AgentSettingsPageProps {
    agent: AgentFullInfoType;
    onBack: () => void;
}

export default function AgentSettingsPage({
    agent,
    onBack,
}: AgentSettingsPageProps) {
    const dispatch = useDispatch();
    const t = useTranslations("agentManagement");

    const categories = useMemo(
        () => [
            { id: "information", value: "Information" },
            { id: "credit_history", value: "Credit History" },
            { id: "settings", value: "Settings" },
        ],
        []
    );

    const [selCategoryId, setSelCategoryId] = useState(categories[0].id);

    useEffect(() => {
        setSelCategoryId(categories[0].id);
        dispatch(setPtTemplateId(agent.pt_template_id));
        dispatch(setPtTemplateName(agent.pt_template_name));
    }, [categories, dispatch, agent.pt_template_id, agent.pt_template_name]);

    const ipRegex =
        /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]?\d)){3}$/;

    const validationSchema = Yup.object({
        whitelisted_ips: Yup.array()
            .of(
                Yup.string()
                    .matches(ipRegex, "Invalid IP address")
                    .required("IP address is required")
            )
            .notRequired(),
    });

    const handleClose = () => {
        onBack();
    };

    const initialAgent: AgentEditFormValues = {
        name: agent.name,
        username: agent.username,
        status: agent.status,
        contact: {
            email: agent.contact.email,
            phone: agent.contact.phone,
        },
        whitelist_ips: agent.whitelist_ips,
        pt_template_id: agent.pt_template_id,
        agent_password: "",
    };

    const handleSelCategoryId = (categoryId: string) => {
        setSelCategoryId(categoryId);
    };

    const handleSubmit = async (values: AgentEditFormValues) => {
        const response = await putAgentInformation(values);
        if (response.success) {
            dispatch(setPtTemplateId(values.pt_template_id));
            dispatch(setPtTemplateName(values.pt_template_name));
            toast.success(t("toast.agentEditSuccess"));
        } else {
            toast.error(t("toast.agentEditFailed"));
        }
    };

    return (
        <div className="w-full bg-white rounded-2xl p-6 shadow-[0px_0px_10px_rgba(0,0,0,0.05)]">
            <div className="mb-6">
                <Button
                    variant="ghost"
                    onClick={handleClose}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 p-0 h-auto"
                >
                    <ArrowLeft size={20} />
                    Back to Agent Management
                </Button>
            </div>
            <div className="bg-white w-full">
                <Formik
                    initialValues={initialAgent}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                    enableReinitialize
                >
                    {({ isSubmitting }) => (
                        <Form>
                            <FormikDirtyTracker
                                onDirtyChange={(dirty) => dispatch(setIsDirty(dirty))}
                            />
                            <div className="flex justify-between w-full py-2">
                                <div className="flex gap-2">
                                    <p className="font-work-sans font-semibold text-[18px] text-[#212121]">
                                        {agent.name}
                                    </p>
                                    <span className="flex px-5 justify-center items-center text-center py-1 rounded-full text-sm font-semibold bg-[#ece7fd] text-[#9d73ff]">
                                        {agent.code}
                                    </span>
                                </div>
                                <div>
                                    <ToggleFormGroup name="status" label="status" value={agent.status} />
                                </div>
                            </div>
                            <div className="mt-[10px] flex font-sans text-gray-500 text-sm leading-tight text-center">
                                <div className="pr-4">
                                    <span>Parent Name:</span>
                                    <span>{agent.parent.name}</span>
                                </div>
                                <div className="px-4 border-l">
                                    <span>Total Player:</span>
                                    <span>{agent.total_players}</span>
                                </div>
                            </div>
                            <div className="flex justify-between bg-gray-200 text-gray-800 rounded-md p-1 mt-[30px]">
                                {categories.map((category) => {
                                    const isActive = category.id === selCategoryId;
                                    return (
                                        <button
                                            type="button"
                                            key={category.id}
                                            className={`flex-1 h-9 rounded-md cursor-pointer ${isActive
                                                    ? "bg-blue-500 text-white"
                                                    : "bg-gray-200 text-gray-800"
                                                } text-center flex items-center justify-center`}
                                            onClick={() => handleSelCategoryId(category.id)}
                                        >
                                            {category.value}
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="flex mt-[30px] text-gray-800 rounded-md p-1">
                                {selCategoryId === categories[0].id && (
                                    <AgentInformation isSubmitting={isSubmitting} onBack={onBack} />
                                )}
                                {selCategoryId === categories[1].id && (
                                    <AgentCreditHistory agentId={agent.id} />
                                )}
                                {selCategoryId === categories[2].id && (
                                    <AgentSettings agentId={agent.id} onBack={onBack} />
                                )}
                            </div>
                        </Form>
                    )}
                </Formik>
            </div>
        </div>
    );
}
