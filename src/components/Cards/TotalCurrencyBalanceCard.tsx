import { WalletTenantBalanceRecord } from '@/types/tenantWalletTypes';
import { formatNumber } from '@/utils/textFormattingUtil';
import Image from 'next/image';
import { Plus } from 'lucide-react';

interface TotalCurrencyBalanceCardProps {
    data: WalletTenantBalanceRecord;
}

const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    });
};

const formatDailyChange = (change: number, currency: string): string => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${formatNumber(change)} ${currency}`;
};

export const TotalCurrencyBalanceCard: React.FC<TotalCurrencyBalanceCardProps> = ({ data }) => {
    const { currency, available_balance, usd_equivalent, last_transaction, daily_change } = data;

    const isUSD = currency.toUpperCase() === 'USD';

    return (
        <div className="relative flex h-[320px] w-[456px] flex-col space-y-4 rounded-xl bg-white p-7 shadow-xs">
            <div className="absolute top-7 right-7 size-12 rounded-lg bg-gray-100 p-1.5">
                <Image src={'/currencyFlags/us.png'} alt="Currency Flag" width={35} height={35} />
            </div>

            <div className="space-y-3 pr-16">
                <h2 className="text-base text-gray-500">Total Balance ({currency})</h2>

                <div className="flex items-baseline gap-2">
                    <p className="text-[40px] leading-none font-semibold">
                        {formatNumber(available_balance, 2, 2)}
                    </p>
                    <p className="text-[20px] font-normal">{currency}</p>
                </div>

                {!isUSD && usd_equivalent > 0 && (
                    <p className="text-sm text-gray-500">≈${formatNumber(usd_equivalent, 2, 2)}</p>
                )}
            </div>

            {!!last_transaction && (
                <div className="space-y-1 pt-3">
                    <p className="text-sm text-gray-500">Last Transaction Time:</p>
                    <p className="text-base font-medium">{formatTime(last_transaction)}</p>
                </div>
            )}

            {!!daily_change && (
                <div className="space-y-1 pt-3">
                    <p className="text-sm text-gray-500">Last 24h Changes:</p>
                    <p
                        className={`text-base font-medium ${
                            daily_change >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                    >
                        {formatDailyChange(daily_change, currency)}
                    </p>
                </div>
            )}

            <div className="mt-auto pt-4">
                <button className="inline-flex w-full items-center justify-center gap-3 rounded-[10px] border border-[#E0E0E0] bg-[#F5F5F5] px-10 py-3 hover:bg-gray-200">
                    <Plus className="h-5 w-5 text-[#9E9E9E]" />
                    <span className="text-sm font-medium text-[#9E9E9E]">TOP-UP</span>
                </button>
            </div>
        </div>
    );
};

export default TotalCurrencyBalanceCard;
