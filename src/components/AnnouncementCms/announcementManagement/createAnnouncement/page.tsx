'use client';

import { Formik, Form, FormikHelpers } from 'formik';
import { Button } from '@/components/ui/button';
import {
    AddAnnouncementRequest,
    Announcement,
    AnnouncementFormValues,
} from '@/types/announcementTypes';
import BasicConfiguration from './components/basicConfiguration';
import PositionAndPriority from './components/positionAndPriority';
import ContentAndTranslation from './components/contentAndTranslation';
import ScheduleConfiguration from './components/scheduleConfiguration';
import { AnnouncementSchema } from './AnnouncementSchema';
import { useTranslations } from 'next-intl';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { submitAddAnnouncement } from '@/data/api/AnnouncementCms/Announcement/announcementTableApi';
import { CustomToggleSwitchFormGroup } from '@/components/Forms/FormFields/CustomToggleSwitchFormGroup';
import { addAnnouncement } from '@/lib/store/slices/tableSlices/AnnouncementCms/announcementManagementSlice';

const CreateAnnouncement = ({ setTableView }: { setTableView: () => void }) => {
    const t = useTranslations('announcementManagement');
    const dispatch = useDispatch();

    const initialValues: AnnouncementFormValues = {
        type: '',
        scope: 'USER_FACING',
        visibilityOfScope: 'TENANT_ONLY',
        position: '',
        priority: 1,
        status: 'inactive',
        languages: ['en'],
        selectedLanguage: 'en',
        title: { en: '' },
        content: { en: '' },
        image: { en: '' },
        button: { en: { text: '', url: '' } },
        schedule: { start_date: null, end_date: null },
    };

    const handleSubmittedData = async (
        data: AnnouncementFormValues,
        { setSubmitting, resetForm }: FormikHelpers<AnnouncementFormValues>,
    ) => {
        try {
            const request: AddAnnouncementRequest = (({
                languages: _languages,
                selectedLanguage: _selectedLanguage,
                ...rest
            }) => rest)(data);
            const response = await submitAddAnnouncement(request);

            if (response.data && response.success) {
                toast.success(t('toast.announcementAddSuccess'));
                const newAnnouncement: Announcement = {
                    announcement_id: response.data.announcement_id,
                    type: response.data.type,
                    scope: response.data.scope,
                    position: response.data.position,
                    priority: response.data.priority,
                    status: response.data.status,
                    title: response.data.title,
                    schedule: response.data.schedule,
                    created_at: response.data.created_at,
                    updated_at: response.data.updated_at,
                };
                console.log(newAnnouncement, 'newAnnouncement');
                dispatch(addAnnouncement(newAnnouncement));
                resetForm();
                setTableView();
            } else {
                toast.error(response.error || t('toast.announcementSubmitFailed'));
                resetForm();
            }
        } catch (err: unknown) {
            if (err instanceof Error) {
                toast.error(err.message || t('toast.announcementSubmitFailed'));
            } else {
                toast.error(String(err) || t('toast.announcementSubmitFailed'));
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="px-8 py-7">
            <Formik
                initialValues={initialValues}
                validationSchema={AnnouncementSchema}
                onSubmit={handleSubmittedData}
            >
                {() => (
                    <Form className="flex flex-col gap-5">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                            <h2 className="text-xl font-semibold text-gray-900">
                                New Announcement
                            </h2>
                        </div>
                        <div className="grid w-full grid-cols-1 gap-5 lg:grid-cols-2">
                            <BasicConfiguration />
                            <PositionAndPriority />
                        </div>
                        <ContentAndTranslation />
                        <ScheduleConfiguration />
                        <div className="mt-6 flex justify-between">
                            <CustomToggleSwitchFormGroup name="status" label="status" />
                            <div className="flex justify-end gap-3">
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
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    );
};

export default CreateAnnouncement;
