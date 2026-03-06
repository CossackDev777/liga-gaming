import * as Dialog from '@radix-ui/react-dialog';

interface CurrencyRemoveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
}

const CurrencyRemoveModal = ({ open, onOpenChange, onClose }: CurrencyRemoveModalProps) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-lg">
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-[60px] w-[60px]">
              <div className="absolute inset-0 rounded-full border-[6px] border-blue-600" />
              <div className="absolute top-[15px] left-[27px] h-5 w-1 bg-blue-600" />
              <div className="absolute top-[38px] left-[26px] h-1.5 w-1.5 rounded-full bg-blue-600" />
            </div>
            <Dialog.Title className="sr-only">Tier Restriction</Dialog.Title>
            <Dialog.Description className="font-work-sans text-center text-sm leading-6 font-normal text-gray-500">
              Each currency must have at least one tier. <br />
              Unable to delete the last remaining tier.
            </Dialog.Description>
            <div className="flex w-full">
              <button
                onClick={onClose}
                className="flex-1 rounded bg-blue-600 py-2 text-xs font-normal text-gray-50 hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default CurrencyRemoveModal;
