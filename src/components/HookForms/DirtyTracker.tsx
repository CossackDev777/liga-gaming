import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';

interface DirtyTrackerProps {
    onDirtyChange?: (isDirty: boolean) => void;
}

export const DirtyTracker = ({ onDirtyChange }: DirtyTrackerProps) => {
    const {
        formState: { isDirty },
    } = useFormContext();

    useEffect(() => {
        onDirtyChange?.(isDirty);
    }, [isDirty, onDirtyChange]);

    return null;
};
