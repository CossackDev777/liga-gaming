import * as yup from 'yup';

export interface LinkTagFormInputs {
    rel: string;
    type: string;
    href: string;
}

export const linkTagValidationSchema = yup.object().shape({
    rel: yup.string().required('Rel is required.'),
    type: yup.string().required('Type is required.'),
    href: yup.string().url('Href must be a valid URL.').required('Href (URL) is required.'),
});
