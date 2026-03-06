'use client';

import { Formik, Form, FormikHelpers } from 'formik';
import { Button } from '@/components/ui/button';
import General from './components/general';
import Languages from './components/languages';
import { toast } from 'react-toastify';
import { FixContentSchema } from './FixContentSchema';
import { submitAddFixContent } from '@/data/api/AnnouncementCms/Content/contentTableApi';
import { fixContentType, CmsFixContentFormValues } from '@/types/announcementCmsTypes';
import { useDispatch } from 'react-redux';
import { addFixContent } from '@/lib/store/slices/tableSlices/AnnouncementCms/cmsManagement/fixContentSlice';

const CreateFixContent = ({ setTableView }: { setTableView: () => void }) => {
    const dispatch = useDispatch();

    const initialValues: CmsFixContentFormValues = {
        page: '',
        pageId: '',
        languages: ['en'],
        selectedLanguage: 'en',
        title: { en: '' },
        content: { en: '' },
    };

    const handleSubmit = async (
        data: CmsFixContentFormValues,
        { setSubmitting, resetForm }: FormikHelpers<CmsFixContentFormValues>,
    ) => {
        try {
            const response = await submitAddFixContent(data);

            if (response.data && response.success) {
                toast.success('Fix content saved successfully!');

                const engStatus = response.data.languages.includes('en')
                    ? 'Configured'
                    : 'Not Configured';

                const thStatus = response.data.languages.includes('th')
                    ? 'Configured'
                    : 'Not Configured';

                const newFixContent: fixContentType = {
                    id: response.data.id,
                    page: response.data.page,
                    page_id: response.data.pageId,
                    title_eng: response.data.title.en,
                    title_th: response.data.title.th,
                    eng_status: engStatus,
                    th_status: thStatus,
                    updated_at: response.data.updated_at,
                    updated_by: response.data.content.en,
                };

                dispatch(addFixContent(newFixContent));
                resetForm();
                setTableView();
            } else {
                toast.error(response.error || 'Fix content saving failed!');
                resetForm();
            }
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Failed to save fix content';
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
                validationSchema={FixContentSchema}
            >
                {() => (
                    <Form className="flex flex-col gap-5">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                            <h2 className="text-xl font-semibold text-gray-900">New Fix Content</h2>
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

export default CreateFixContent;
