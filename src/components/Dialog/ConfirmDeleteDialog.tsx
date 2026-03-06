'use client';
import { useTranslations } from 'next-intl';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FaExclamationTriangle } from 'react-icons/fa';

interface ConfirmDeleteDialogProps {
    open: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    message?: string;
    reason: string;
    setReason: (reason: string) => void;
}

export default function ConfirmDeleteDialog({
    open,
    onConfirm,
    onCancel,
    message = 'Are you sure?',
    reason,
    setReason,
}: ConfirmDeleteDialogProps) {
    const T = useTranslations('confirmDialog');
    const handleReasonChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setReason(e.target.value);
    };

    return (
        <Dialog open={open} onOpenChange={onCancel}>
            <DialogContent className="w-[450px]">
                <DialogHeader className="my-2">
                    <div className="flex justify-center">
                        <FaExclamationTriangle className="h-15 w-15 text-3xl text-yellow-500" />
                    </div>
                    <DialogTitle className="font-work-sans mt-3 text-center text-lg leading-[100%] font-semibold tracking-normal">
                        {message}
                    </DialogTitle>
                    <DialogDescription className="text-center">
                        This action cannot be undone.
                    </DialogDescription>
                    <textarea
                        onChange={handleReasonChange}
                        placeholder="Please enter the reason to delete (optional)"
                        value={reason}
                        className="font-work-sans mt-5 h-[80px] rounded-md border border-gray-300 p-2 text-sm opacity-100 focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                    />
                </DialogHeader>
                <DialogFooter className="flex justify-center gap-2 sm:justify-center">
                    <Button
                        variant="outline"
                        className="w-full cursor-pointer rounded-md border-none bg-gray-200 opacity-100 hover:bg-gray-300"
                        onClick={onCancel}
                    >
                        {T('Discard')}
                    </Button>
                    <Button
                        className="w-full cursor-pointer bg-red-600 text-white hover:bg-red-700"
                        onClick={onConfirm}
                    >
                        {T('Ok')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
