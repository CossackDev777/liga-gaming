import { modalMotion, motionVariants, overlayMotion } from "@/utils/framerUtil";
import { AnimatePresence, motion } from "framer-motion";
import { FaXmark } from "react-icons/fa6";
import { ReactNode, MouseEvent } from "react";

interface ModalWrapperProps {
    children: ReactNode;
    isOpen: boolean;
    closeButton?: boolean;
    onClose?: () => void;
    addClass?: string;
    modalLocationClass?: string;
}

const ModalWrapper = ({
    children,
    isOpen,
    closeButton = false,
    onClose,
    addClass = "",
    modalLocationClass = "",
}: ModalWrapperProps) => {
    const handleBackdropClick = (e: MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();
        if (onClose) {
            onClose();
        }
    };

    const handleContentClick = (e: MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className={`fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 ${modalLocationClass}`}
                    onClick={handleBackdropClick}
                    {...motionVariants}
                    variants={overlayMotion}
                >
                    <motion.div
                        className={`bg-white rounded-2xl shadow-lg max-w-[720px] p-8 relative ${addClass}`}
                        onClick={handleContentClick}
                        {...motionVariants}
                        variants={modalMotion}
                    >
                        {children}
                        {closeButton && onClose && (
                            <button
                                type="button"
                                className="hover:bg-primary/10 hover:text-primary absolute top-2 right-2 cursor-pointer rounded-full p-2 duration-200"
                                onClick={onClose}
                            >
                                <FaXmark className="size-6" />
                            </button>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ModalWrapper;
