import React, { ReactNode } from "react";
import { ChevronUpIcon, ChevronDownIcon } from "lucide-react";

interface ExpandableCardProps {
  title: string;
  description?: string;
  expanded: boolean;
  onToggle: (expanded: boolean) => void;
  children: ReactNode;
  className?: string;
  titleClassName?: string;
  contentClassName?: string;
  disabled?: boolean;
}

export const ExpandableCard: React.FC<ExpandableCardProps> = ({
  title,
  description,
  expanded,
  onToggle,
  children,
  className = "",
  titleClassName = "",
  contentClassName = "",
  disabled = false,
}) => {
  return (
    <div className={`relative ${className}`}>
      <div className="bg-white border border-gray-200 rounded-lg p-4 pt-6">
        {description && (
          <div className="mb-4">
            <p className="font-medium text-sm">Description</p>
            <p className="text-gray-500 text-sm">{description}</p>
          </div>
        )}

        <div
          className={`overflow-hidden transition-all duration-300 ${
            expanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          } ${contentClassName}`}
        >
          <div>{children}</div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => !disabled && onToggle(!expanded)}
        disabled={disabled}
        className={`absolute -top-2 left-4 flex items-center justify-between text-xs font-semibold text-gray-700 py-1 px-3 rounded border border-gray-300 bg-white hover:bg-gray-50 shadow-sm z-10 ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        } ${titleClassName}`}
      >
        <span>{title}</span>
        {expanded ? (
          <ChevronUpIcon size={14} className="ml-2" />
        ) : (
          <ChevronDownIcon size={14} className="ml-2" />
        )}
      </button>
    </div>
  );
};

export const useExpandable = (initialState: boolean = false) => {
  const [expanded, setExpanded] = React.useState(initialState);

  const toggle = React.useCallback((newState?: boolean) => {
    setExpanded(prev => newState !== undefined ? newState : !prev);
  }, []);

  return { expanded, toggle, setExpanded };
};