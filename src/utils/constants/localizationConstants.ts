export const TEXT_DIRECTIONS = {
    'Left To Right': 'ltr',
    'Right To Left': 'rtl',
};

export type TextDirection = (typeof TEXT_DIRECTIONS)[keyof typeof TEXT_DIRECTIONS];

export const LANGUAGE_LABELS = {
    Eng: 'eng',
};
