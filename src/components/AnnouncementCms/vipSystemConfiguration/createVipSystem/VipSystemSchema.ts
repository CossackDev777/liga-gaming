import * as Yup from 'yup';

export const VipSystemSchema = Yup.object({
    page_name: Yup.string().notRequired(),
    page_id: Yup.string().required('PageID is required'),
    languages: Yup.array().of(Yup.string().required()).min(1).required(),
    selectedLanguage: Yup.string(),
    title: Yup.object({
        en: Yup.string().required('Title is required'),
    }),
    content: Yup.object({
        en: Yup.string().required('Content is required'),
    }),
});
