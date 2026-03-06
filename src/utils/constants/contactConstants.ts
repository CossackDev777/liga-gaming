export const CONTACT_TYPES = {
    WhatsApp: 'WhatsApp',
    Telegram: 'Telegram',
    Line: 'Line',
    Messenger: 'Messenger',
    Livechat: 'Livechat',
} as const;

export type ContactType = (typeof CONTACT_TYPES)[keyof typeof CONTACT_TYPES];

export const CONTACT_POSITIONS = {
    P0: '0',
    P1: '1',
    P2: '2',
    P3: '3',
    P4: '4',
    P5: '5',
    P6: '6',
    P7: '7',
    P8: '8',
    P9: '9',
} as const;

export type ContactPosition = (typeof CONTACT_POSITIONS)[keyof typeof CONTACT_POSITIONS];
