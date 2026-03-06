import { WalletTenantBalanceRecord } from '@/types/tenantWalletTypes';
import { formatNumber } from '@/utils/textFormattingUtil';
import { useTranslations } from 'next-intl';
import Image from 'next/image';

interface TotalBalanceCardProps {
    data: WalletTenantBalanceRecord;
}

export const TotalBalanceCard: React.FC<TotalBalanceCardProps> = ({ data }) => {
    const t = useTranslations('TenantWalletManagement.BalanceCard');

    const { currency, balance, usd_equivalent } = data;

    return (
        <div className="flex h-full flex-col space-y-5 rounded-xl bg-white p-7 shadow-xs">
            <div className="space-y-1.5">
                <div className="flex flex-wrap items-start justify-between">
                    <div className="space-y-1.5 truncate">
                        <h2 className="text-gray-500">{t('totalBalance')}</h2>
                        <div className="flex w-fit items-baseline justify-between gap-2">
                            <p className="text-4xl font-semibold">{formatNumber(balance, 2, 2)}</p>
                            <p className="text-xl">{currency}</p>
                        </div>
                    </div>
                    <div className="size-12 rounded-lg bg-gray-100 p-1.5">
                        <Image
                            src={'/currencyFlags/us.png'}
                            alt="Currency Flag"
                            width={35}
                            height={35}
                        />
                    </div>
                </div>
                <p className="text-gray-500">≈ {formatNumber(usd_equivalent, 2, 2)} USD</p>
            </div>
        </div>
    );
};

export default TotalBalanceCard;
