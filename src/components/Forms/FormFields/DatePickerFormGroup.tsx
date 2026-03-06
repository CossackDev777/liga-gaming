// DatePickerFormGroup.tsx
import React from 'react';
import { Field, FieldProps } from 'formik';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import classNames from 'classnames';
import { Label } from "@/components/ui/label";

interface DatePickerFormGroupProps {
  name: string;
  label: string;
  required?: boolean;
  showTimePicker?: boolean;
  addClassName?: string;
  disabled?: boolean
}

const DatePickerFormGroup: React.FC<DatePickerFormGroupProps> = ({
  name,
  label,
  required = false,
  showTimePicker = false,
  addClassName = '',
  disabled = false
}) => {
  return (
    <div className={classNames('form-group', addClassName)}>
      <Label htmlFor={name} className="text-[#757575] font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Field name={name}>
        {({ field, form, meta }: FieldProps) => {
          return (
            <>
              <DatePicker
                {...field}
                selected={field.value ? new Date(field.value * 1000) : null}
                onChange={(date: Date | null) => {
                  const timestamp = date ? Math.floor(date.getTime() / 1000) : null;
                  form.setFieldValue(name, timestamp);
                }}
                showTimeSelect={showTimePicker}
                dateFormat={showTimePicker ? "Pp" : "P"}
                className={classNames("mt-2 form-control min-w-[300px] bg-[#fafafa] border border-[#e0e0e0] text-[#212121] focus:outline-none focus:ring-2 focus:ring-[#2463eb] focus:border-transparent px-3 py-2 rounded-md", {
                  'is-invalid': form.touched[name] && form.errors[name],
                })}
                disabled={disabled}
              />
              {meta.touched && meta.error && (
                <div className="text-red-500 text-sm">{meta.error}</div>
              )}
            </>
          )
        }}
      </Field>
    </div>
  );
};

export { DatePickerFormGroup };
