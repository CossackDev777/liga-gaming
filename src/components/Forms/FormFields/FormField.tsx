import { ReactNode } from 'react';
import { ErrorMessage } from 'formik';

const FormField = ({
  label,
  name,
  required,
  children,
}: {
  label: string;
  name: string;
  required?: boolean;
  children: ReactNode;
}) => (
  <div className="flex w-full flex-col gap-1">
    <label className="text-sm font-medium text-[#757575]">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    {children}
    <ErrorMessage name={name} component="div" className="text-xs text-red-500" />
  </div>
);

export default FormField;
