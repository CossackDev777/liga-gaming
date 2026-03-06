import * as Yup from 'yup';

export const FixContentSchema = Yup.object({
    page: Yup.string().notRequired(),
    pageId: Yup.string().required('PageID is required'),
    languages: Yup.array().of(Yup.string().required()).min(1).required(),
    selectedLanguage: Yup.string(),
    title: Yup.object({
        en: Yup.string().required('Title is required'),
    }),
    content: Yup.object({
        en: Yup.string().required('Content is required'),
    }),
});
