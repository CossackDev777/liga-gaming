import * as Dialog from '@radix-ui/react-dialog';

interface LanguageRemoveConfirmModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  onDiscard: () => void;
}

const LanguageRemoveConfirmModal = ({
  isOpen,
  onOpenChange,
  onConfirm,
  onDiscard,
}: LanguageRemoveConfirmModalProps) => {
  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-lg">
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-[60px] w-[60px]">
              <div className="absolute inset-0 rounded-full border-[6px] border-blue-600" />
              <div className="absolute top-[15px] left-[27px] h-5 w-1 bg-blue-600" />
              <div className="absolute top-[38px] left-[26px] h-1.5 w-1.5 rounded-full bg-blue-600" />
            </div>
            <Dialog.Title className="sr-only">Remove Language</Dialog.Title>
            <p className="font-work-sans text-center text-sm leading-6 font-medium text-gray-500">
              This language will be removed. You can add it back anytime.
            </p>
            <div className="flex w-full gap-2">
              <button
                onClick={onDiscard}
                className="flex-1 rounded border border-gray-200 bg-white py-2 text-xs font-normal text-gray-500 capitalize hover:bg-gray-50"
              >
                Discard
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 rounded bg-blue-600 py-2 text-xs font-normal text-gray-50 hover:bg-blue-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default LanguageRemoveConfirmModal;
