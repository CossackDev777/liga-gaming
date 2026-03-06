import { useField } from "formik";

export const RadioButtonGroup = ({ name, label, options, required = false }: {
  name: string;
  label: string;
  options: { label: string; value: string }[];
  required?: boolean;
}) => {
  const [field, , helpers] = useField<string>(name);

   return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#757575]">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="flex gap-2">
        {options.map(({ label: optionLabel, value }) => {
          const isSelected = field.value === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => helpers.setValue(value)}
              className="flex items-center gap-2 px-3 py-2 rounded border text-sm transition-colors flex-1 bg-white text-gray-700 border-gray-200 hover:border-gray-300"
            >
              <div
                className={`
                w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0
                ${isSelected ? "border-blue-600 bg-blue-600" : "border-gray-300"}
              `}
              >
                {isSelected && (
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                )}
              </div>
              <span className="truncate text-left">{optionLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};