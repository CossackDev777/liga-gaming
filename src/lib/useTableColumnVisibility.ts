import { useEffect, useRef, useState } from "react";

export interface TableColumn {
  key: string;
  label: string;
}

export const useTableColumnVisibility = (columns: TableColumn[]) => {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(
    Object.fromEntries(columns.map((col) => [col.key, true])),
  );
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const getColumnLabel = (key: string) => {
    return columns.find((col) => col.key === key)?.label || key;
  };

  const toggleOption = (key: string) => {
    setCheckedItems((prev) => {
      const checkedCount = Object.values(prev).filter(Boolean).length;
      if (prev[key] && checkedCount === 1) {
        return prev;
      }

      return {
        ...prev,
        [key]: !prev[key],
      };
    });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getDisabledItems = () => {
    const checkedCount = Object.values(checkedItems).filter(Boolean).length;
    return checkedCount === 1
      ? Object.fromEntries(
          Object.entries(checkedItems).map(([key, isChecked]) => [
            key,
            isChecked,
          ]),
        )
      : {};
  };

  return {
    checkedItems,
    showDropdown,
    setShowDropdown,
    dropdownRef,
    getColumnLabel,
    toggleOption,
    getDisabledItems,
  };
};
