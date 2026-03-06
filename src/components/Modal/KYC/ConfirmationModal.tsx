import ModalWrapper from '@/components/Modal/ModalWrapper';
import { Button } from '@/components/ui/button';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    isSubmitting?: boolean;
}

const ConfirmationModal = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    isSubmitting = false,
}: ConfirmationModalProps) => {
    return (
        <ModalWrapper isOpen={isOpen} onClose={onClose} closeButton addClass="max-w-[450px] w-full">
            <div className="flex flex-col gap-6">
                <h2 className="text-2xl font-semibold">{title}</h2>
                <p className="text-gray-600">{message}</p>

                <div className="flex justify-end gap-3">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        disabled={isSubmitting}
                        type="button"
                    >
                        Cancel
                    </Button>
                    <Button onClick={onConfirm} disabled={isSubmitting}>
                        {isSubmitting ? 'Processing...' : confirmText}
                    </Button>
                </div>
            </div>
        </ModalWrapper>
    );
};

export default ConfirmationModal;
