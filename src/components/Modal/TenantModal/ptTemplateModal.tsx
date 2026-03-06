'use client';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslations } from 'next-intl';

import { closeModal } from '@/lib/store/slices/modalSlices/Tenant/ptTemplateModalSlice';
import { RootState } from '@/lib/store';
import ModalWrapper from '../ModalWrapper';

export default function PtTemplateModal() {
    interface Category {
        provider_name: string;
        pt_percentage: number;
    }

    const dispatch = useDispatch();
    const t = useTranslations('tenantManagement');
    const { isOpen, ptTemplateConfigData } = useSelector(
        (state: RootState) => state.ptTemplateModal,
    );

    const categoryIds = Object.keys(ptTemplateConfigData.pt_percentage_by_category);

    const [selCategoryId, setSelCategoryId] = useState<string>(categoryIds[0]);
    const [ptTemplateData, setPtTemplateData] = useState(
        ptTemplateConfigData.pt_percentage_by_category,
    );

    useEffect(() => {
        const tempCategoryIds = Object.keys(ptTemplateConfigData.pt_percentage_by_category);
        if (tempCategoryIds.length > 0) {
            setSelCategoryId(tempCategoryIds[0]);
            setPtTemplateData(ptTemplateConfigData.pt_percentage_by_category);
        }
    }, [isOpen, ptTemplateConfigData.pt_percentage_by_category]);

    const handleSelCategoryId = (categoryId: string) => {
        setSelCategoryId(categoryId);
    };

    return (
        <ModalWrapper
            isOpen={isOpen}
            onClose={() => dispatch(closeModal())}
            closeButton={true}
            addClass="w-[720px]"
            modalLocationClass="items-center justify-center"
        >
            <div className="w-full">
                <div className="mb-5 flex h-[30px] w-full items-center justify-start">
                    {t('modal.ptTemplate')}
                </div>
                <div className="flex justify-between rounded-md bg-gray-200 p-1 text-gray-800">
                    {categoryIds.map((categoryId, index) => {
                        return (
                            <button
                                type="button"
                                key={index}
                                className={`h-9 flex-1 cursor-pointer rounded-md ${
                                    categoryId === selCategoryId
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-gray-200 text-gray-800'
                                } flex items-center justify-center text-center`}
                                onClick={() => handleSelCategoryId(categoryId)}
                            >
                                {categoryId}
                            </button>
                        );
                    })}
                </div>
                <div className="mt-[22px]">
                    {ptTemplateData[selCategoryId]?.map((category: Category, index: number) => {
                        return (
                            <div
                                key={index}
                                className="mb-[22px] flex h-10 w-full items-center justify-between"
                            >
                                <div className="px-[15px] py-[10px] text-sm">
                                    {category.provider_name}
                                </div>
                                <div className="flex h-full w-[192px] items-center justify-between">
                                    <div className="text-sm">PT Percentage</div>
                                    <div className="flex h-full w-20 items-center justify-between rounded-md bg-gray-100 p-[10px]">
                                        <p className="text-sm">{category.pt_percentage}</p>
                                        <p className="text-sm">%</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </ModalWrapper>
    );
}
