import { useField } from "formik";
import { ToggleSwitch } from "@/components/ToggleSwitch";

interface ToggleSwitchFormGroupProps {
  name: string;
  label?: string;
  disabled?: boolean;
}

export const ToggleSwitchFormGroup: React.FC<ToggleSwitchFormGroupProps> = ({
  name,
  label,
  disabled = false,
}) => {
  const [field, , helpers] = useField(name);

  return (
    <div className="w-full">
      {label && (
        <label className="text-[#757575] font-medium text-sm">
          {label}
        </label>
      )}
      
      <ToggleSwitch
        enabled={field.value}
        onChange={(value) => helpers.setValue(value)}
        disabled={disabled}
      />
    </div>
  );
};