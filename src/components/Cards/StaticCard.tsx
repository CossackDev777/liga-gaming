import React, { ReactNode } from "react";

interface StaticCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  titleClassName?: string;
  contentClassName?: string;
}

export const StaticCard: React.FC<StaticCardProps> = ({
  title,
  description,
  children,
  className = "",
  titleClassName = "",
  contentClassName = "",
}) => {
  return (
    <div className={`relative w-full ${className}`}>
      <div 
        className="bg-white rounded-lg p-4 pt-6"
        style={{ border: '1px solid var(--200, #EEE)' }}
      >
        {description && (
          <div className="mb-4">
            <p className="font-medium text-sm">Description</p>
            <p className="text-gray-500 text-sm">{description}</p>
          </div>
        )}

        <div className={`${contentClassName}`}>
          {children}
        </div>
      </div>

      <div
        className={`absolute -top-2 left-4 flex items-center justify-between text-xs text-[#757575] py-1 px-3 rounded bg-white z-10 ${titleClassName}`}
        style={{ border: '1px solid var(--200, #EEE)' }}
      >
        <span>{title}</span>
      </div>
    </div>
  );
};