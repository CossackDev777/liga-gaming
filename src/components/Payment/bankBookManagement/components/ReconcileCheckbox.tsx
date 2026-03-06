import React, { useEffect, useState } from 'react';

interface ReconcileCheckboxProps {
  entryId: string;
  isReconciled: boolean;
  isSelected: boolean;
  onToggle: (entryId: string, selected: boolean) => void;
}

const ReconcileCheckbox: React.FC<ReconcileCheckboxProps> = ({
  entryId,
  isReconciled,
  isSelected,
  onToggle,
}) => {
  const [localChecked, setLocalChecked] = useState(isSelected);

  useEffect(() => {
    setLocalChecked(isSelected);
  }, [isSelected]);

  const handleToggle = () => {
    const newChecked = !localChecked;
    setLocalChecked(newChecked);
    onToggle(entryId, newChecked);
  };

  if (isReconciled) {
    return (
      <div className="flex">
        <div
          className="flex h-4 w-4 cursor-not-allowed rounded border-2 border-blue-600 bg-blue-600 opacity-50"
          title="Already reconciled - cannot be modified"
        >
          <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <div
        className={`flex h-4 w-4 cursor-pointer rounded border-2 transition-colors ${
          localChecked ? 'border-blue-600 bg-blue-600' : 'border-gray-300 hover:border-gray-400'
        }`}
        onClick={handleToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggle();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Toggle reconcile for ${entryId}`}
      >
        {localChecked && (
          <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </div>
    </div>
  );
};

export default ReconcileCheckbox;
