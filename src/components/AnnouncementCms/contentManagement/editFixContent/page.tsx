'use client';
import { FC, useState, useEffect } from 'react';
import { Formik, Form, FormikHelpers } from 'formik';
import { Button } from '@/components/ui/button';
import General from './components/general';
import Languages from './components/languages';
import { toast } from 'react-toastify';
import { FixContentSchema } from './FixContentSchema';
import {
    submitEditFixContent,
    getFixContentById,
} from '@/data/api/AnnouncementCms/Content/contentTableApi';
import {
    fixContentType,
    CmsFixContentFormValues,
    fixcontentDetail,
} from '@/types/announcementCmsTypes';
import { useDispatch } from 'react-redux';
import { addFixContent } from '@/lib/store/slices/tableSlices/AnnouncementCms/cmsManagement/fixContentSlice';
type Props = {
    setTableView: () => void;
    editFixContentId: string | null;
};
const EditFixContent: FC<Props> = ({ setTableView, editFixContentId }) => {
    const dispatch = useDispatch();
    const [selFixContent, setSelFixContent] = useState<fixcontentDetail | null>(null);
    const loadAnnouncementById = async (id: string) => {
        try {
            const data: fixcontentDetail = await getFixContentById(id);
            setSelFixContent(data);
        } catch (error) {
            console.error('Failed to load fix-content:', error);
            toast.error('Failed to load fix-content details.');
        }
    };
    useEffect(() => {
        if (editFixContentId) {
            loadAnnouncementById(editFixContentId);
        }
    }, [editFixContentId]);
    if (!selFixContent) {
        return <div>Loading...</div>;
    }

    const initialValues: CmsFixContentFormValues = {
        page: selFixContent ? selFixContent.page : '',
        pageId: selFixContent ? selFixContent.pageId : '',
        languages: selFixContent ? selFixContent.languages : ['en'],
        selectedLanguage: selFixContent ? selFixContent.selectedLanguage : 'en',
        title: selFixContent ? selFixContent.title : { en: '' },
        content: selFixContent ? selFixContent.content : { en: '' },
    };

    const handleSubmit = async (
        data: CmsFixContentFormValues,
        { setSubmitting, resetForm }: FormikHelpers<CmsFixContentFormValues>,
    ) => {
        try {
            if (!editFixContentId) {
                toast.error('Fix-Content ID is required for submission.');
                setSubmitting(false);
                return;
            }
            const response = await submitEditFixContent(editFixContentId, data);
            if (response.data && response.success) {
                toast.success('Fix content updated successfully!');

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
                toast.error(response.error || 'Fix content updating failed!');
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
                            <h2 className="text-xl font-semibold text-gray-900">
                                Edit Fix Content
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

export default EditFixContent;
