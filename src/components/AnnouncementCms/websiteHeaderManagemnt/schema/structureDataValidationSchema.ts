import * as yup from 'yup';

export interface StructureDataFormInputs {
    context: string;
    type: string;
    name: string;
    url: string;
}

export const structureDataValidationSchema = yup.object().shape({
    context: yup.string().required('@Context is required'),
    type: yup.string().required('@Type is required'),
    name: yup.string().required('Name is required'),
    url: yup.string().url('URL must be a valid URL').required('URL is required'),
});
