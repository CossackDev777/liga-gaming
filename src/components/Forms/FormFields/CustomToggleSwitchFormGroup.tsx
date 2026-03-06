import { useField } from "formik";
import { ToggleSwitch } from "@/components/ToggleSwitch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface CustomToggleSwitchFormGroupProps {
  name: string;
  label?: string;
  disabled?: boolean;
}

export const CustomToggleSwitchFormGroup: React.FC<CustomToggleSwitchFormGroupProps> = ({
  name,
  disabled = false,
}) => {
  const [field, , helpers] = useField(name);

  return (
    <div className="w-full flex items-center gap-3">
      <ToggleSwitch
        enabled={field.value === 'active' ? true : false}
        onChange={(value) => helpers.setValue(value ? 'active' : 'inactive')}
        disabled={disabled}
      />
      <RadioGroup
        value={field.value}
        onValueChange={(val) => helpers.setValue(val)}
        disabled={disabled}
        className="flex items-center gap-6"
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="active" />
        </div>
      </RadioGroup>
      <span>{field.value === 'active' ? 'Active' : 'Inactive'}</span>
    </div>
  );
};