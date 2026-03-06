export const motionVariants = {
  initial: "hidden",
  animate: "visible",
  exit: "exit",
};

export const pageTransitionMotion = {
  hidden: { opacity: 0, transition: { duration: 0.3, ease: "easeInOut" } },
  visible: { opacity: 1, transition: { duration: 0.3, ease: "easeInOut" } },
  exit: { opacity: 0, transition: { duration: 0.3, ease: "easeInOut" } },
};

export const fadeUp = {
  hidden: {
    opacity: 0,
    y: 10,
    transition: { duration: 0.2, ease: "easeInOut" },
  },
  visible: { opacity: 1, y: 0 },
  transition: { duration: 0.2, ease: "easeInOut" },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.2, ease: "easeInOut" },
  },
};

export const dropdownMotion = (isOpen: boolean) => ({
  hidden: {
    height: 0,
    opacity: 0,
    overflow: "hidden",
    transition: { duration: 0.2, ease: "easeInOut" },
  },
  visible: {
    height: isOpen ? "auto" : 0,
    opacity: isOpen ? 1 : 0,
    overflow: "hidden",
    transition: { duration: 0.2, ease: "easeInOut" },
  },
  exit: {
    height: 0,
    opacity: 0,
    overflow: "hidden",
    transition: { duration: 0.2, ease: "easeInOut" },
  },
});

export const absoluteDropdownMotion = {
  hidden: {
    opacity: 0,
    y: -20,
    transition: { duration: 0.1, ease: "easeInOut" },
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.1, ease: "easeInOut" },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: { duration: 0.1, ease: "easeInOut" },
  },
};

export const overlayMotion = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.1, ease: "easeInOut" },
};

export const modalMotion = {
  hidden: { scale: 0.95, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
  exit: { scale: 0.95, opacity: 0 },
  transition: { duration: 0.1, ease: "easeInOut" },
};

export const fadeToLeftMotion = (index: number) => ({
  hidden: {
    opacity: 0,
    x: 30,
    transition: { delay: index * 0.1, duration: 0.3, ease: "easeInOut" },
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: { delay: index * 0.1, duration: 0.3, ease: "easeInOut" },
  },
  exit: {
    opacity: 0,
    x: 30,
    transition: { delay: index * 0.1, duration: 0.3, ease: "easeInOut" },
  },
});

export const fadeWithBlurXMotion = {
  hidden: {
    opacity: 0,
    x: 50,
    filter: "blur(5px)",
    transition: { duration: 0.3, ease: "easeInOut" },
  },
  visible: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
    transition: { duration: 0.3, ease: "easeInOut" },
  },
  exit: {
    opacity: 0,
    x: -50,
    filter: "blur(5px)",
    transition: { duration: 0.3, ease: "easeInOut" },
  },
};

export const searchMenuMotion = {
  hidden: {
    y: "100%",
    opacity: 0,
    transition: { duration: 0.3, ease: "easeInOut" },
  },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.3, ease: "easeInOut" },
  },
  exit: {
    y: "100%",
    opacity: 0,
    transition: { duration: 0.3, ease: "easeInOut" },
  },
};
