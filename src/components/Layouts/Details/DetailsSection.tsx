"use client";

import React, { ReactNode } from "react";

interface DetailsSectionProps {
  title?: string;
  children: ReactNode;
  className?: string;
  numbered?: boolean;
  sectionNumber?: number;
}

export default function DetailsSection({
  title,
  children,
  className = "",
  numbered = false,
  sectionNumber,
}: DetailsSectionProps) {
  const displayTitle = numbered && sectionNumber 
    ? `${sectionNumber}. ${title}` 
    : title;

  return (
    <div className={className}>
      <h3 className="text-lg font-medium text-gray-900 mb-4">
        {displayTitle}
      </h3>
      {children}
    </div>
  );
}

export const GridLayout = {
  OneColumn: "grid grid-cols-1 gap-4",
  TwoColumns: "grid grid-cols-1 md:grid-cols-2 gap-4",
  ThreeColumns: "grid grid-cols-1 md:grid-cols-3 gap-4",
  FourColumns: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4",
  FiveColumns: "grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4",  
};