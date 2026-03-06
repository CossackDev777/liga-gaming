'use client';
import { FC } from 'react';
import { Formik, Form, FormikHelpers } from 'formik';
import { Button } from '@/components/ui/button';
import General from './components/general';
import Languages from './components/languages';
import { toast } from 'react-toastify';
import { VipSystemSchema } from './VipSystemSchema';
import { submitAddVipSystem } from '@/data/api/AnnouncementCms/VipSystem/vipSystemTableApi';
import { useDispatch } from 'react-redux';
import { addVipSystem } from '@/lib/store/slices/tableSlices/AnnouncementCms/vipSystemConfigurationSlice';
import { CmsVipSystemFormValues, VipSystem, AddVipSystemRequest } from '@/types/vipSystemTypes';

interface CreateVipSystemProps {
    setTableView: () => void;
}

const CreateVipSystem: FC<CreateVipSystemProps> = ({ setTableView }) => {
    const dispatch = useDispatch();

    const initialValues: CmsVipSystemFormValues = {
        page_name: '',
        vip_tier: 'BRONZE',
        page_id: '',
        languages: ['en'],
        selectedLanguage: 'en',
        title: { en: '' },
        content: { en: '' },
    };

    const handleSubmit = async (
        data: CmsVipSystemFormValues,
        { setSubmitting, resetForm }: FormikHelpers<CmsVipSystemFormValues>,
    ) => {
        try {
            const request: AddVipSystemRequest = {
                page_name: data.page_name,
                vip_tier: data.vip_tier,
                page_id: data.page_id,
                tenant_id: true,
                status: 'ACTIVE',
                create_by: 'Joseph',
                meta_title: data.title,
                meta_description: data.content,
                translations: {
                    language_code: data.selectedLanguage,
                    title: data.title,
                    content: data.content,
                },
            };
            const response = await submitAddVipSystem(request);
            if (response.data && response.success) {
                toast.success('Fix content saved successfully!');

                const newVipSystem: VipSystem = {
                    vip_config_id: response.data.vip_config_id,
                    tenant_id: response.data.tenant_id,
                    page_name: response.data.page_name,
                    vip_tier: response.data.vip_tier,
                    page_id: response.data.page_id,
                    meta_title: response.data.meta_title,
                    meta_description: response.data.meta_description,
                    status: response.data.status,
                    created_by: response.data.created_by,
                    updated_by: response.data.updated_by,
                    updated_at: response.data.updated_at,
                    created_at: response.data.created_at,
                };
                dispatch(addVipSystem(newVipSystem));
                resetForm();
                setTableView();
            } else {
                toast.error(response.error || 'VIP System saving failed!');
                resetForm();
            }
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Failed to save VIP System';
            console.log('errorMSG: ', errorMsg);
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
            >
                {() => (
                    <Form className="flex flex-col gap-5">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                            <h2 className="text-xl font-semibold text-gray-900">
                                Add New VIP Content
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
                                Discard
                            </Button>

                            <Button
                                type="submit"
                                className="bg-primary rounded-md px-[22px] py-[10px] text-sm text-white disabled:opacity-50"
                            >
                                Save
                            </Button>
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default CreateVipSystem;
