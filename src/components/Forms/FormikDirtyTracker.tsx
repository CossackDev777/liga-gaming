import { useEffect } from "react";
import { useFormikContext } from "formik";

interface FormikDirtyTrackerProps {
  onDirtyChange?: (isDirty: boolean) => void;
}

export const FormikDirtyTracker = ({
  onDirtyChange,
}: FormikDirtyTrackerProps) => {
  const { dirty } = useFormikContext<Record<string, unknown>>();

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  return null;
};
