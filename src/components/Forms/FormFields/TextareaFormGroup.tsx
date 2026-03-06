import { useField } from "formik";

interface TextareaFormGroupProps {
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  disabled?: boolean;
}

export const TextareaFormGroup = ({ 
  name, 
  label, 
  placeholder, 
  required = false,
  rows = 3,
  disabled = false
}: TextareaFormGroupProps) => {
  const [field, meta] = useField(name);
  
  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-[#757575]">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <textarea
        {...field}
        id={name}
        placeholder={placeholder}
        rows={rows}
        disabled={disabled}
        className={`w-full p-3 border border-[#e0e0e0] rounded-md text-[#212121] focus:outline-none resize-none ${
          disabled 
            ? 'bg-gray-50 cursor-not-allowed text-gray-700' 
            : 'bg-[#fafafa] focus:ring-2 focus:ring-[#2463eb] focus:border-transparent'
        }`}
      />
      {meta.touched && meta.error && (
        <div className="text-red-500 text-sm">{meta.error}</div>
      )}
    </div>
  );
};