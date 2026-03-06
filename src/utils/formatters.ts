export function formatTimestamp(timestamp: number): string {
    if (!timestamp) return 'N/A';

    const date = new Date(timestamp * 1000);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const time = date.toLocaleTimeString('en-US', {
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });

    return `${year}-${month}-${day} ${time}`;
}

export function formatAmount(amount: number, currency: string): string {
    const currencySymbols: Record<string, string> = {
        USD: '$',
        EUR: '€',
        GBP: '£',
        MYR: 'RM',
        THB: '฿',
        SGD: 'S$',
        AUD: 'A$',
        JPY: '¥',
        BTC: '₿',
        ETH: 'Ξ',
        USDT: '₮',
    };

    const symbol = currencySymbols[currency] || currency;
    return `${symbol}${amount.toFixed(2)}`;
}

export const STATUS_COLORS: Record<string, string> = {
    pending: 'bg-[rgba(255,149,0,0.15)] text-[#FF9500]',
    approved: 'bg-[rgba(97,196,84,0.10)] text-[#61C454]',
    completed: 'bg-[rgba(97,196,84,0.10)] text-[#61C454]',
    rejected: 'bg-[rgba(236,109,98,0.15)] text-[#EC6D62]',
    failed: 'bg-[rgba(236,109,98,0.15)] text-[#EC6D62]',
    processing: 'bg-[rgba(102,154,200,0.20)] text-[#669AC8]',
    checking: 'bg-[rgba(102,154,200,0.20)] text-[#669AC8]',
};

export function getStatusColor(status: string): string {
    return STATUS_COLORS[status.toLowerCase()] || 'bg-gray-100 text-gray-800';
}

export const RISK_LEVELS = {
    LOW: { threshold: 30, color: 'bg-[rgba(97,196,84,0.10)] text-[#61C454]', label: 'LOW' },
    MEDIUM: { threshold: 70, color: 'bg-[rgba(255,149,0,0.15)] text-[#FF9500]', label: 'MEDIUM' },
    HIGH: {
        threshold: Infinity,
        color: 'bg-[rgba(236,109,98,0.15)] text-[#EC6D62]',
        label: 'HIGH',
    },
} as const;

export function getRiskScoreColor(score: number): string {
    if (score < RISK_LEVELS.LOW.threshold) return RISK_LEVELS.LOW.color;
    if (score < RISK_LEVELS.MEDIUM.threshold) return RISK_LEVELS.MEDIUM.color;
    return RISK_LEVELS.HIGH.color;
}

export function getRiskScoreLabel(score: number): string {
    if (score < RISK_LEVELS.LOW.threshold) return RISK_LEVELS.LOW.label;
    if (score < RISK_LEVELS.MEDIUM.threshold) return RISK_LEVELS.MEDIUM.label;
    return RISK_LEVELS.HIGH.label;
}

export function formatCurrency(amount: number): string {
    return `$${amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export function formatTransactionType(type: string): string {
    return type
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (l: string) => l.toUpperCase());
}

export function formatTransactionId(transactionId: string): string {
    return transactionId.split('-')[1]?.substring(0, 6) || '100012';
}

export function formatUserTags(tags: string[]): string {
    return tags.join(', ');
}
