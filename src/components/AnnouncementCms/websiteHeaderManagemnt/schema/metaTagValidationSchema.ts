import * as yup from 'yup';

export const metaTagValidationSchema = yup.object().shape({
    name: yup.string().required('Meta tag Name is required'),
    content: yup.string().required('Meta tag Content is required'),
});

export type MetaTagFormInputs = yup.InferType<typeof metaTagValidationSchema>;
