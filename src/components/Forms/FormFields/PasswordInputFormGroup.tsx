import { useState } from 'react';
import { Eye, EyeClosed } from 'lucide-react';
import { useField } from 'formik';

interface PasswordInputFormGroupProps {
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  errorClassName?: string;
  showStrengthIndicator?: boolean;
  autoComplete?: string;
}

export const PasswordInputFormGroup: React.FC<PasswordInputFormGroupProps> = ({
  name,
  label,
  placeholder = 'Enter password',
  required = false,
  disabled = false,
  className = '',
  inputClassName = '',
  labelClassName = '',
  errorClassName = '',
  autoComplete = 'current-password',
}) => {
  const [field, meta] = useField(name);
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <label
        htmlFor={name}
        className={`block text-sm font-medium text-[#757575] ${labelClassName}`}
      >
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <div className="relative">
        <input
          {...field}
          id={name}
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          className={`w-full rounded-md border border-gray-300 px-3 py-2 pr-10 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100 ${meta.touched && meta.error ? 'border-red-500 focus:ring-red-500' : ''} ${inputClassName} `}
        />

        <button
          type="button"
          onClick={togglePasswordVisibility}
          disabled={disabled}
          className={`absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 transition-colors duration-150 hover:text-gray-600 focus:text-gray-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50`}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <Eye className="h-4 w-4" /> : <EyeClosed className="h-4 w-4" />}
        </button>
      </div>

      {meta.touched && meta.error && (
        <p className={`mt-1 text-xs text-red-500 ${errorClassName}`}>{meta.error}</p>
      )}
    </div>
  );
};
