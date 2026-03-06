'use client';

export default function WalletBalanceSummary({
    totalUSD = 0.0,
    totalTHB = 0.0,
    totalRevenueUSD = 0.0,
}) {
    const formatNumber = (value: number) =>
        value.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    return (
        <div className="w-full">
            <div className="rounded-md bg-white p-4 shadow-sm">
                <p className="text-1xl mb-4 font-semibold text-black">WALLET BALANCE SUMMARY</p>

                <div className="flex items-center justify-between gap-4 rounded-md border border-gray-200 p-2">
                    <div className="flex items-center gap-4">
                        <div>
                            <p className="text-xs text-gray-500">Total Wallet Balance in USD</p>

                            <div className="mt-2 flex items-center gap-3">
                                <div
                                    className="flex h-7 w-7 items-center justify-center rounded-sm text-xs font-semibold"
                                    aria-hidden="true"
                                >
                                    USD
                                </div>

                                <p className="text-3xl leading-none font-bold">
                                    {formatNumber(totalRevenueUSD)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="rounded-md bg-blue-50 px-3 py-1 text-sm text-blue-600">
                            USD {formatNumber(totalUSD)}
                        </span>
                        <span className="rounded-md bg-blue-50 px-3 py-1 text-sm text-blue-600">
                            THB {formatNumber(totalTHB)}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
