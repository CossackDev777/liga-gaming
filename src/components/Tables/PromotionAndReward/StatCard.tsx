import { ReactNode, FC } from 'react';

interface StatCardProps {
    label: string;
    value?: string;
    children?: ReactNode;
    icon?: ReactNode;
    variant?: 'default' | 'danger';
}

const StatCard: FC<StatCardProps> = ({ label, value, children, icon, variant = 'default' }) => (
    <div className="inline-flex min-w-56 items-center justify-start gap-3 rounded-xl border border-black/10 px-3.5 py-5">
        {icon && !children && (
            <div
                className={`flex size-14 items-center justify-center rounded-full p-4 ${
                    variant === 'danger' ? 'bg-red-50 text-red-500' : 'text-primary bg-[#F4F7FE]'
                }`}
            >
                {icon}
            </div>
        )}
        <div className="flex flex-1 flex-col items-start justify-center gap-1">
            <div className="flex w-full items-center justify-between gap-2">
                <div className="text-sm font-medium wrap-break-word text-gray-500 capitalize">
                    {label}
                </div>
                {icon && children && (
                    <div
                        className={`flex size-4 items-center justify-center ${
                            variant === 'danger' ? 'text-red-500' : 'text-primary'
                        }`}
                    >
                        {icon}
                    </div>
                )}
            </div>
            {value ? (
                <div className="text-2xl font-bold wrap-break-word text-[#2B3674] capitalize">
                    {value}
                </div>
            ) : (
                <div className="mt-1 flex flex-col items-start justify-start gap-1">{children}</div>
            )}
        </div>
    </div>
);

export default StatCard;
