'use client';

import React from 'react';
import { Info, CircleCheck } from 'lucide-react';
import ModalWrapper from '../ModalWrapper';

interface PaymentConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'enable' | 'disable' | 'success';
  paymentType: 'fiat' | 'crypto';
  onConfirm?: () => void;
  finalPaymentTypes?: {
    accepts_fiat: boolean;
    accepts_crypto: boolean;
  };
}

const PaymentConfigModal: React.FC<PaymentConfigModalProps> = ({
  isOpen,
  onClose,
  type,
  paymentType,
  onConfirm,
  finalPaymentTypes,
}) => {
  const getModalContent = () => {
    const paymentTypeLabel = paymentType === 'fiat' ? 'Fiat' : 'Crypto';

    switch (type) {
      case 'enable':
        return {
          icon: <Info className="h-[70px] w-[70px] text-blue-600" />,
          title: `Enable ${paymentTypeLabel} Payment?`,
          description: `You're about to enable ${paymentTypeLabel} payment acceptance. Users will be able to transact using the supported currencies.`,
          showButtons: true,
        };

      case 'disable':
        return {
          icon: <Info className="h-[70px] w-[70px] text-blue-600" />,
          title: `Disable ${paymentTypeLabel} Payment?`,
          description: `Disabling ${paymentTypeLabel} payments will prevent users from transacting using the supported currencies.`,
          showButtons: true,
        };

      case 'success':
        const getSuccessMessage = () => {
          if (!finalPaymentTypes) return 'payments';

          if (finalPaymentTypes.accepts_fiat && finalPaymentTypes.accepts_crypto) {
            return 'Fiat and Crypto payments';
          } else if (finalPaymentTypes.accepts_fiat) {
            return 'Fiat payments only';
          } else if (finalPaymentTypes.accepts_crypto) {
            return 'Crypto payments only';
          }
          return 'payments';
        };

        return {
          icon: <CircleCheck className="h-[70px] w-[70px] text-blue-600" />,
          title: 'Settings Updated Successfully',
          description: `Your payment acceptance preference has been saved. This tenant is now configured to accept ${getSuccessMessage()}.`,
          showButtons: false,
        };

      default:
        return {
          icon: <Info className="h-[70px] w-[70px] text-blue-600" />,
          title: 'Payment Configuration',
          description: 'Payment configuration modal',
          showButtons: true,
        };
    }
  };

  const content = getModalContent();

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} addClass="!max-w-[350px] !w-[350px] p-6">
      <div className="flex w-full flex-col items-center justify-center gap-[22px]">
        <div className="aspect-square">{content.icon}</div>

        <h2 className="font-work-sans text-base font-semibold text-[#212121]">{content.title}</h2>

        <p className="font-work-sans text-center text-sm font-normal text-[#757575]">
          {content.description}
        </p>

        {content.showButtons ? (
          <div className="flex w-full gap-3">
            <button
              onClick={onClose}
              className="flex flex-1 items-center justify-center gap-2 rounded-md border border-[#E0E0E0] bg-[#FAFAFA] px-[22px] py-[10px] text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Discard
            </button>

            <button
              onClick={() => {
                onConfirm?.();
                onClose();
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm font-medium text-white hover:bg-blue-700"
            >
              Confirm
            </button>
          </div>
        ) : (
          <button
            onClick={onClose}
            className="w-full rounded-md bg-[#2463EB] px-[22px] py-[10px] text-sm font-medium text-white hover:bg-blue-700"
          >
            Done
          </button>
        )}
      </div>
    </ModalWrapper>
  );
};

export default PaymentConfigModal;
