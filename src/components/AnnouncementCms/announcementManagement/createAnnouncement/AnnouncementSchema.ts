import * as Yup from 'yup';

export const AnnouncementSchema = Yup.object({
    type: Yup.string().required('Announcement Type is required'),
    scope: Yup.string().required('Promotion Type is required'),
    visibilityOfScope: Yup.string().required('Visibility Of Scope is required'),
    position: Yup.string().required('Position is required'),
    priority: Yup.number().required('Priority is required'),
    languages: Yup.array().of(Yup.string().required()).min(1).required(),
    selectedLanguage: Yup.string(),
    title: Yup.object().required('Title is required'),
    content: Yup.object().required('Content is required'),
    schedule: Yup.object({
        start_date: Yup.date().nullable().required('Start date is required'),
        end_date: Yup.date().nullable().required('End date is required'),
    }),
    // image: Yup.object().required('Image is required'),
    // button: Yup.object<Record<string, { text: string; url: string }>>().shape({
    //     text: Yup.string().required('Button text is required'),
    //     url: Yup.string().url('Invalid URL').required('Button URL is required')
    // })
});
