import { WalletTenantBalanceRecord } from "@/types/tenantWalletTypes";
import { NextRequest, NextResponse } from "next/server";

// Mock exchange rates
const mockRates: Record<string, number> = {
  USD: 1,
  MYR: 0.21,
  THB: 0.027,
  JPY: 0.0065,
};

// Generate mock list of balances
function generateBalances(): WalletTenantBalanceRecord[] {
  const currencies: (keyof typeof mockRates)[] = ["USD", "MYR", "THB", "JPY"];
  const now = Math.floor(Date.now() / 1000);
  return currencies.map((c) => {
    const balance = +(5000 + Math.random() * 45000).toFixed(2);
    const locked =
      Math.random() < 0.33
        ? +(balance * (0.05 + Math.random() * 0.1)).toFixed(2)
        : 0;
    const available = +(balance - locked).toFixed(2);
    const daily_change = +(balance * (Math.random() * 0.1 - 0.05)).toFixed(2);
    const usd_equivalent = +(balance * (mockRates[c] || 1)).toFixed(2);
    return {
      currency: c,
      balance,
      available_balance: available,
      locked_balance: locked,
      usd_equivalent,
      last_transaction: now - Math.floor(Math.random() * 6 * 3600),
      daily_change,
    };
  });
}

export async function GET(
  req: NextRequest,
  { params }: { params: { tenantId: string } },
) {
  const { tenantId } = params;
  const searchParams = req.nextUrl.searchParams;
  const includeChildren = searchParams.get("include_children") === "true";
  const convertToRaw = searchParams.get("convert_to");
  const convertTo = convertToRaw ? convertToRaw.toUpperCase() : undefined;

  const balances = generateBalances();
  let finalBalances = balances;

  // Convert if requested
  if (convertTo && mockRates[convertTo]) {
    const totalUsd = balances.reduce((sum, b) => sum + b.usd_equivalent, 0);
    const targetRate = mockRates[convertTo];
    const totalBalanceInTarget = +(totalUsd / targetRate).toFixed(2);
    const totalLockedInUsd = balances.reduce(
      (sum, b) => sum + b.locked_balance * (mockRates[b.currency] || 1),
      0,
    );
    const totalLockedInTarget = +(totalLockedInUsd / targetRate).toFixed(2);
    const totalAvailableInTarget = +(
      totalBalanceInTarget - totalLockedInTarget
    ).toFixed(2);
    const totalDailyChangeUsd = balances.reduce(
      (sum, b) => sum + b.daily_change * (mockRates[b.currency] || 1),
      0,
    );
    const totalDailyChangeTarget = +(totalDailyChangeUsd / targetRate).toFixed(
      2,
    );
    const lastTx = Math.max(...balances.map((b) => b.last_transaction));
    finalBalances = [
      {
        currency: convertTo,
        balance: totalBalanceInTarget,
        available_balance: totalAvailableInTarget,
        locked_balance: totalLockedInTarget,
        usd_equivalent: +totalUsd.toFixed(2),
        last_transaction: lastTx,
        daily_change: totalDailyChangeTarget,
      },
    ];
  }

  // Child balances if requested
  let child_balances:
    | { tenant_id: string; balances: WalletTenantBalanceRecord[] }[]
    | undefined;
  if (includeChildren) {
    const childIds = [tenantId + "-a", tenantId + "-b"];
    child_balances = childIds.map((cid) => {
      const childRaw = generateBalances();
      let childFinal = childRaw;
      if (convertTo && mockRates[convertTo]) {
        const childUsd = childRaw.reduce((sum, b) => sum + b.usd_equivalent, 0);
        const targetRate = mockRates[convertTo];
        const childLockedUsd = childRaw.reduce(
          (sum, b) => sum + b.locked_balance * (mockRates[b.currency] || 1),
          0,
        );
        const childLockedTarget = +(childLockedUsd / targetRate).toFixed(2);
        const childBalanceTarget = +(childUsd / targetRate).toFixed(2);
        const childAvailableTarget = +(
          childBalanceTarget - childLockedTarget
        ).toFixed(2);
        const childDailyChangeUsd = childRaw.reduce(
          (sum, b) => sum + b.daily_change * (mockRates[b.currency] || 1),
          0,
        );
        const childDailyChangeTarget = +(
          childDailyChangeUsd / targetRate
        ).toFixed(2);
        const lastTx = Math.max(...childRaw.map((b) => b.last_transaction));
        childFinal = [
          {
            currency: convertTo,
            balance: childBalanceTarget,
            available_balance: childAvailableTarget,
            locked_balance: childLockedTarget,
            usd_equivalent: +childUsd.toFixed(2),
            last_transaction: lastTx,
            daily_change: childDailyChangeTarget,
          },
        ];
      }
      return { tenant_id: cid, balances: childFinal };
    });
  }

  const total_usd_value = finalBalances.reduce(
    (sum, b) => sum + b.usd_equivalent,
    0,
  );
  const last_activity = Math.max(
    ...finalBalances.map((b) => b.last_transaction),
  );

  const response = {
    tenant: {
      tenant_id: tenantId,
      tenant_name: `Tenant ${tenantId.slice(0, 6)}`,
      tenant_type: "WHITELABEL",
    },
    balances: finalBalances,
    summary: {
      total_usd_value: +total_usd_value.toFixed(2),
      currencies_count: finalBalances.length,
      last_activity,
    },
    ...(includeChildren ? { child_balances } : {}),
    timestamp: Math.floor(Date.now() / 1000),
    request_id:
      req.headers.get("x-request-id") ||
      `req-${Math.random().toString(36).slice(2, 10)}`,
  };

  return NextResponse.json(response);
}
