import { useField } from "formik";

export const CheckboxFormGroup = ({
  name,
  label,
}: {
  name: string;
  label: string;
}) => {
  const [field, , helpers] = useField(name);

  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-4 h-4 border-2 rounded cursor-pointer flex items-center justify-center ${
          field.value ? "bg-blue-600 border-blue-600" : "border-gray-300"
        }`}
        onClick={() => helpers.setValue(!field.value)}
      >
        {field.value && (
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </div>
      <label
        className="text-sm cursor-pointer text-[#9E9E9E]"
        onClick={() => helpers.setValue(!field.value)}
      >
        {label}
      </label>
    </div>
  );
};
