'use client';
import { FC, useState, useEffect } from 'react';
import { Formik, Form, FormikHelpers } from 'formik';
import { Button } from '@/components/ui/button';
import General from './components/general';
import Languages from './components/languages';
import { toast } from 'react-toastify';
import { VipSystemSchema } from './VipSystemSchema';

import { useDispatch } from 'react-redux';
import { editVipSystem } from '@/lib/store/slices/tableSlices/AnnouncementCms/vipSystemConfigurationSlice';

import {
    CmsVipSystemEditFormValues,
    VipSystem,
    UpdateVipSystemRequest,
} from '@/types/vipSystemTypes';

import {
    getVipSystemById,
    submitUpdateVipSystem,
} from '@/data/api/AnnouncementCms/VipSystem/vipSystemTableApi';

interface EditVipSystemProps {
    setTableView: () => void;
    editVipSystemId: string | null;
}
const EditVipSystem: FC<EditVipSystemProps> = ({ setTableView, editVipSystemId }) => {
    const dispatch = useDispatch();
    const [selVipSystem, setSelVipSystem] = useState<VipSystem | null>(null);

    const loadVipSystemById = async (id: string) => {
        try {
            const data: VipSystem = await getVipSystemById(id);
            setSelVipSystem(data);
        } catch (error) {
            console.error('Failed to load vip-system:', error);
            toast.error('Failed to load vip-system details.');
        }
    };
    useEffect(() => {
        if (editVipSystemId) {
            loadVipSystemById(editVipSystemId);
        }
    }, [editVipSystemId]);

    const initialValues: CmsVipSystemEditFormValues = {
        page_name: selVipSystem?.page_name || '',
        vip_tier: selVipSystem?.vip_tier || 'BRONZE',
        status: 'INACTIVE',
        page_id: selVipSystem?.page_id || '',
        languages: ['en'],
        selectedLanguage: 'en',
        title: selVipSystem?.meta_title ? { en: selVipSystem.meta_title } : { en: '' },
        content: selVipSystem?.meta_description
            ? { en: selVipSystem.meta_description }
            : { en: '' },
    };

    const handleSubmit = async (
        data: CmsVipSystemEditFormValues,
        { setSubmitting }: FormikHelpers<CmsVipSystemEditFormValues>,
    ) => {
        try {
            const request: UpdateVipSystemRequest = {
                status: data.status,
                updated_by: 'Admin',
                meta_title: data.title,
                meta_description: data.content,
                translations: {
                    language_code: data.selectedLanguage,
                    title: data.title,
                    content: data.content,
                },
            };
            const response = await submitUpdateVipSystem(request, editVipSystemId ?? '');

            if (response.data && response.success) {
                toast.success('VIP content updated successfully!');

                dispatch(editVipSystem(response.data));
                setTableView();
            } else {
                toast.error(response.error || 'VIP System update failed!');
            }
        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Failed to update VIP System';
            toast.error(errorMsg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="px-8 py-7">
            <Formik
                initialValues={initialValues}
                onSubmit={handleSubmit}
                validationSchema={VipSystemSchema}
                enableReinitialize
            >
                {() => (
                    <Form className="flex flex-col gap-5">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                            <h2 className="text-xl font-semibold text-gray-900">
                                Edit VIP Content
                            </h2>
                        </div>

                        <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-1">
                            <General />
                        </div>

                        <div>
                            <Languages />
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <Button
                                type="button"
                                onClick={setTableView}
                                className="border-stroke rounded-md border bg-[#FAFAFA] px-[22px] py-[10px] text-sm"
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                className="bg-primary rounded-md px-[22px] py-[10px] text-sm text-white disabled:opacity-50"
                            >
                                Update
                            </Button>
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default EditVipSystem;
