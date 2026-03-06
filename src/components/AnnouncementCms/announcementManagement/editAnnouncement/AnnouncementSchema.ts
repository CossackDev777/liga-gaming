import * as Yup from 'yup';

export const AnnouncementSchema = Yup.object({
    scope: Yup.string().required('Promotion Type is required'),
    priority: Yup.number().required('Priority is required'),
    display_order: Yup.number().required('Display Order is required'),
    languages: Yup.array().of(Yup.string().required()).min(1).required(),
    selectedLanguage: Yup.string(),
    title: Yup.object().required('Title is required'),
    content: Yup.object().required('Content is required'),
    schedule: Yup.object({
        start_date: Yup.date().nullable().required('Start date is required'),
        end_date: Yup.date().nullable().required('End date is required'),
    }),
});
