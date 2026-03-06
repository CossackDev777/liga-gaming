interface ToggleSwitchProps {
  enabled: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  readOnly?: boolean;
  label?: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  enabled,
  onChange,
  disabled = false,
  readOnly = false,
}) => {
  const handleClick = () => {
    if (!disabled && !readOnly) {
      onChange(!enabled);
    }
  };

  const getCursorStyle = () => {
    if (disabled) return 'cursor-not-allowed';
    if (readOnly) return 'cursor-default';
    return 'cursor-pointer';
  };

  return (
    <div className="flex h-[42px] items-center">
      <div
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-green-600' : 'bg-[#D9D9D9]'
        } ${getCursorStyle()}`}
        onClick={handleClick}
        title={readOnly ? 'Read-only - can only be changed through Edit Gateway' : undefined}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </div>
    </div>
  );
};
