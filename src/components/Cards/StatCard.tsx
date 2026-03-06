import { ReactNode } from 'react';

export interface StatCardProps {
  icon: ReactNode;
  title: ReactNode;
  amount?: string | number | null;
  amountPrefix?: string;
  description?: ReactNode;
  variant?: 1 | 2;
}

export const StatCard = ({
  icon,
  title,
  amount,
  amountPrefix = '$',
  description,
  variant = 1,
}: StatCardProps) => {
  const secondVariant = variant === 2;
  const displayAmount =
    amount === null || amount === undefined || amount === '' || Number.isNaN(amount) ? '-' : amount;

  return (
    <div className="flex items-center justify-center gap-5 rounded-lg bg-white p-4">
      <div className="flex size-12 shrink-0 items-center justify-center rounded-full border border-yellow-500 p-2">
        {icon}
      </div>
      <div className={`flex flex-1 flex-col truncate ${secondVariant && 'gap-3'}`}>
        {typeof title === 'string' ? <p className="text-gray-500">{title}</p> : title}
        <span className="text-primary truncate text-3xl font-semibold">
          {secondVariant && amountPrefix}
          {displayAmount}
        </span>
        {description ? <span className="text-wrap text-gray-500">{description}</span> : null}
      </div>
    </div>
  );
};

export default StatCard;
