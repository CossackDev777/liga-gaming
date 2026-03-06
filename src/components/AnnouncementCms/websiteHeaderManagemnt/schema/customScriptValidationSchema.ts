import * as yup from 'yup';

export interface CustomScriptFormInputs {
    domainName: string;
    gARoot?: string;
    gATenant?: string;
    fbPixelRoot?: string;
    fbPixelTenant?: string;
    tiktokPixelRoot?: string;
    tiktokPixelTenant?: string;
    seoClarityRoot?: string;
    seoClarityTenant?: string;
}

export const customScriptValidationSchema: yup.ObjectSchema<CustomScriptFormInputs> = yup
    .object()
    .shape({
        domainName: yup.string().required('Domain Name is required'),
        gARoot: yup.string().optional(),
        gATenant: yup.string().optional(),
        fbPixelRoot: yup.string().optional(),
        fbPixelTenant: yup.string().optional(),
        tiktokPixelRoot: yup.string().optional(),
        tiktokPixelTenant: yup.string().optional(),
        seoClarityRoot: yup.string().optional(),
        seoClarityTenant: yup.string().optional(),
    });
