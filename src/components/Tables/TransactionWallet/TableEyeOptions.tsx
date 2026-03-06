import { Eye } from 'lucide-react';
import { useRef, useEffect, useState } from 'react';
import ViewColumnOption from '../../ViewOption/viewColumnOption';
import { TableColumn } from '@/lib/useTableColumnVisibility';

interface TableEyeOptionsProps {
    columns: TableColumn[];
    checkedItems: Record<string, boolean>;
    showDropdown: boolean;
    dropdownRef: React.RefObject<HTMLDivElement | null>;
    onToggleDropdown: () => void;
    onToggleOption: (key: string) => void;
    disabledItems: Record<string, boolean>;
}

const TableEyeOptions = ({
    columns,
    checkedItems,
    showDropdown,
    dropdownRef,
    onToggleDropdown,
    onToggleOption,
    disabledItems,
}: TableEyeOptionsProps) => {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });

    useEffect(() => {
        if (showDropdown && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 8,
                right: window.innerWidth - rect.right,
            });
        }
    }, [showDropdown]);

    return (
        <div className="relative inline-block" ref={dropdownRef}>
            <button ref={buttonRef} onClick={onToggleDropdown}>
                <Eye className="text-primary mx-auto size-4" />
            </button>
            {showDropdown && (
                <ViewColumnOption
                    options={columns}
                    checkedItems={checkedItems}
                    onToggle={onToggleOption}
                    disabledItems={disabledItems}
                    position={dropdownPosition}
                />
            )}
        </div>
    );
};

export default TableEyeOptions;
