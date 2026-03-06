import { FC, useEffect, useState, useMemo } from 'react';
import { Formik, Form, FormikHelpers } from 'formik';
import { Button } from '@/components/ui/button';
import { Announcement, AnnouncementDetail, EditAnnouncementFormValues, EditAnnouncementRequest, EditAnnouncementStatusRequest } from '@/types/announcementTypes';
import PositionAndPriority from './components/PositionAndPriority';
import ScheduleConfiguration from './components/ScheduleConfiguration';
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { CustomToggleSwitchFormGroup } from '@/components/Forms/FormFields/CustomToggleSwitchFormGroup';
import { getAnnouncementById, submitEditAnnouncement, submitEditAnnouncementStatus } from "@/data/api/AnnouncementCms/Announcement/announcementTableApi";
import ContentAndTranslation from './components/ContentAndTranslation';
import ModalWrapper from '@/components/Modal/ModalWrapper';
import { DatePickerFormGroup } from '@/components/Forms/FormFields/DatePickerFormGroup';
import { TextareaFormGroup } from '@/components/Forms/FormFields/TextareaFormGroup';
import { ToggleSwitch } from "@/components/ToggleSwitch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { AnnouncementSchema } from './AnnouncementSchema';
import { editAnnouncement, editAnnouncementStatus } from '@/lib/store/slices/tableSlices/AnnouncementCms/announcementManagementSlice';

type Props = {
  setTableView: () => void;
  editAnnouncementId: string | null;
};

const EditAnnouncement: FC<Props> = ({ setTableView, editAnnouncementId }) => {
  const [selAnnouncement, setSelAnnouncement] = useState<AnnouncementDetail | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editEnabled, setEditEnabled] = useState(false);

  const currentDate = useMemo(() => Math.floor(Date.now() / 1000), []);

  const loadAnnouncementById = async (id: string) => {
    try {
      const data: AnnouncementDetail = await getAnnouncementById(id);
      setSelAnnouncement(data);
    } catch (error) {
      console.error("Failed to load announcement:", error);
      toast.error("Failed to load announcement details.");
    }
  };

  useEffect(() => {
    if (editAnnouncementId) {
      loadAnnouncementById(editAnnouncementId);
    }
  }, [editAnnouncementId]);

  const t = useTranslations("announcementManagement");
  const dispatch = useDispatch();

  const initialValues: EditAnnouncementFormValues | null = selAnnouncement as EditAnnouncementFormValues | null;

  const handleSubmitConfirm = () => {
    setShowModal(true);
  };

  const handleModalSubmit = async (data: EditAnnouncementFormValues,
    { setSubmitting, resetForm }: FormikHelpers<EditAnnouncementFormValues>
  ) => {
    if (!editAnnouncementId) {
      toast.error("Announcement ID is required for submission.");
      setSubmitting(false);
      return;
    }
    setShowModal(false);
    try {
      const request: EditAnnouncementRequest = {
        title: data.title,
        content: data.content,
        image: data.image,
        button: data.button,
        position: data.position,
        display_order: data.display_order,
        priority: data.priority,
        schedule: data.schedule,
        reason: data.reason,
      };
      const response = await submitEditAnnouncement(editAnnouncementId, request);
      if (response.data && response.success) {
        const editAnnouncementValue: Announcement = response.data;
        dispatch(editAnnouncement(editAnnouncementValue));
        toast.success(t("toast.announcementEditSuccess"));
      } else {
        toast.error(response.error || t("toast.announcementEditFailed"));
        resetForm();
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message || t("toast.announcementEditFailed"));
      } else {
        toast.error(String(err) || t("toast.announcementEditFailed"));
      }
    } finally {
      setSubmitting(false);
    }
    if (data.status) {
      try {
        console.log(data.status, 'data.status======')
        const request: EditAnnouncementStatusRequest = {
          status: data.status === 'active' ? 'active' : 'inactive',
          reason: data.reason,
          effective_date: Math.floor(Date.now() / 1000)
        }
        const response = await submitEditAnnouncementStatus(editAnnouncementId, request);
        if (response.data && response.success) {
          const editAnnouncementStatusId = response.data.announcement_id;
          const status = response.data.status;
          dispatch(editAnnouncementStatus({ announcement_id: editAnnouncementStatusId, status: status }))
        } else {
          toast.error(response.error || t("toast.announcementEditFailed"));
        }
      } catch (error) {
        if (error instanceof Error) {
          toast.error(error.message || t("toast.announcementStatusEditFailed"));
        } else {
          toast.error(String(error) || t("toast.announcementStatusEditFailed"));
        }
      }
    }
  };

  const renderAnnouncementStatus = () => {
    if (selAnnouncement?.schedule.start_date && selAnnouncement?.schedule.end_date) {
      const isExpired = currentDate > selAnnouncement.schedule.end_date;
      const isScheduled = currentDate > selAnnouncement.schedule.start_date && currentDate < selAnnouncement.schedule.end_date;

      if (isExpired) {
        return (
          <div className="w-full flex items-center gap-3">
            <RadioGroup value={'inactive'} className="flex items-center gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="inactive" className="text-gray-500 border-gray-500" />
              </div>
            </RadioGroup>
            <span className='text-gray-500'>Expired</span>
          </div>
        );
      }

      if (isScheduled) {
        return (
          <div className="w-full flex items-center gap-3">
            <ToggleSwitch
              enabled={editEnabled}
              onChange={() => setEditEnabled(!editEnabled)}
            />
            <RadioGroup
              value={editEnabled ? 'active' : 'inactive'}
              onValueChange={() => setEditEnabled(!editEnabled)}
              className="flex items-center gap-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="active" className={editEnabled ? `text-yellow-500 border-yellow-500` : `text-gray-500 border-gray-500`} />
              </div>
            </RadioGroup>
            <span className={editEnabled ? `text-yellow-500` : `text-gray-500`}>Scheduled</span>
          </div>
        );
      }

      return (
        <CustomToggleSwitchFormGroup name="status" label="status" />
      );
    }
  };

  if (initialValues === null) return <div>Loading...</div>;

  return (
    <div className="px-8 py-7">
      <Formik
        initialValues={initialValues}
        validationSchema={AnnouncementSchema}
        onSubmit={handleModalSubmit}
      >
        {() => (
          <Form className="flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-gray-200 pb-4">
              <h2 className="text-xl font-semibold text-gray-900">Edit Announcement</h2>
            </div>
            <div className="grid gap-5 grid-cols-1 lg:grid-cols-2 w-full">
              <PositionAndPriority isExpired={selAnnouncement?.schedule.end_date && currentDate < selAnnouncement?.schedule.end_date ? true : false} />
              <ScheduleConfiguration editEnabled={editEnabled} />
            </div>
            <ContentAndTranslation isExpired={selAnnouncement?.schedule.end_date && currentDate < selAnnouncement?.schedule.end_date ? true : false} />
            <div className='mt-6 flex justify-between'>
              {renderAnnouncementStatus()}
              {!(selAnnouncement?.schedule.start_date && selAnnouncement?.schedule.end_date && currentDate > selAnnouncement?.schedule.start_date && currentDate > selAnnouncement?.schedule.end_date) && (
                <div className="flex justify-end gap-3">
                  <Button
                    type="button"
                    onClick={setTableView}
                    className="border-stroke rounded-md border bg-[#FAFAFA] px-[22px] py-[10px] text-sm"
                  >
                    Discard
                  </Button>
                  {selAnnouncement?.schedule.start_date && selAnnouncement?.schedule.end_date && currentDate < selAnnouncement?.schedule.start_date && currentDate < selAnnouncement?.schedule.end_date && (
                    <Button
                      type="button"
                      onClick={handleSubmitConfirm}
                      className="bg-primary rounded-md px-[22px] py-[10px] text-sm text-white disabled:opacity-50"
                    >
                      Save
                    </Button>
                  )}
                  {selAnnouncement?.schedule.start_date && selAnnouncement?.schedule.end_date && currentDate > selAnnouncement?.schedule.start_date && currentDate < selAnnouncement?.schedule.end_date && (
                    <Button
                      type="submit"
                      className="bg-primary rounded-md px-[22px] py-[10px] text-sm text-white disabled:opacity-50"
                    >
                      Save
                    </Button>
                  )}
                </div>
              )}
            </div>

            <ModalWrapper
              isOpen={showModal}
              onClose={() => setShowModal(false)}
              closeButton={true}
              addClass='flex flex-col gap-5'
            >
              <h2 className='font-bold'>Update Announcement</h2>
              <div className='w-[300px] flex justify-center'>
                <DatePickerFormGroup
                  name={`schedule.start_date`}
                  label='Start Date & Time'
                  required
                  showTimePicker
                  addClassName='w-full'
                />
              </div>
              <div className='w-[300px] flex justify-center'>
                <DatePickerFormGroup
                  name={`schedule.end_date`}
                  label='End Date & Time'
                  required
                  showTimePicker
                  addClassName='w-full'
                />
              </div>
              <div className='w-[300px]'>
                <TextareaFormGroup
                  name={`schedule.reason`}
                  label='Reason Of Change (Optional)'
                />
              </div>
              <div className="flex justify-end gap-3 mt-4">
                <Button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="bg-gray-300 px-4 py-2 text-sm text-black"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-primary px-4 py-2 text-sm text-white"
                >
                  Submit
                </Button>
              </div>
            </ModalWrapper>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default EditAnnouncement;
