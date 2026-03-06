/**
 * Capitalizes the first letter of each word in a string
 * @param str - The string to capitalize
 * @returns The capitalized string
 */
export function capitalizeWords(str: string): string {
    if (!str) return '';

    return str
        .toLowerCase()
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

/**
 * Capitalizes the first letter of a string
 * @param str - The string to capitalize
 * @returns The capitalized string
 */
export function capitalizeFirst(str: string): string {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Formats content format for display
 * @param format - The content format (plain, html, markdown)
 * @returns Formatted display string
 */
export function formatContentFormat(format: string): string {
    switch (format.toLowerCase()) {
        case 'html':
            return 'HTML Format';
        case 'markdown':
            return 'Markdown Format';
        case 'plain':
            return 'Plain Text';
        default:
            return capitalizeWords(format);
    }
}

/**
 * Formats channel for display
 * @param channel - The channel (email, sms, push)
 * @returns Formatted display string
 */
export function formatChannel(channel: string): string {
    switch (channel.toLowerCase()) {
        case 'email':
            return 'Email';
        case 'sms':
            return 'SMS';
        case 'push':
            return 'Push';
        default:
            return capitalizeWords(channel);
    }
}

/**
 * Formats UNIX into readable date time
 * @param input - UNIX timestamp
 * @returns Formatted DateTime
 */
export const formatDateTime = (input: string | number) => {
    const timestamp = typeof input === 'string' ? parseInt(input, 10) : input;
    const date = new Date(timestamp * 1000);
    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).format(date);
};

/**
 * Format a number using the current runtime locale's grouping and decimal separators.
 * @param n The numeric value to format.
 * @param maximumFractionDigits Maximum fraction digits to display (default 2).
 * @returns Localized formatted numeric string.
 */
export const formatNumber = (
    n: number | null | undefined,
    maximumFractionDigits = 2,
    minimumFractionDigits = 0,
) => {
    if (n === null || n === undefined || isNaN(n)) return '-';
    return new Intl.NumberFormat(undefined, {
        maximumFractionDigits,
        minimumFractionDigits,
    }).format(n);
};

/**
 * 2025-11-30T16%3A00%3A00.000Z -> 2025-11-30
 * Format a date string to 'YYYY-MM-DD' format.
 * @param dateStr The input date string.
 * @returns Formatted date string in 'YYYY-MM-DD' format.
 */
export const formatDateString = (dateStr: string): string => {
    const date = new Date(dateStr);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};
