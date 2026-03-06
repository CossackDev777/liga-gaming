import { NextRequest, NextResponse } from "next/server";

const GLOBAL_SUMMARY = {
  total_count: 50,
  by_type: {
    DEPOSIT: 6,
    WITHDRAWAL: 7,
    BET: 7,
    WIN: 6,
    ADJUSTMENT: 6,
    TRANSFER: 6,
    BONUS: 6,
    REFUND: 6,
  },
  by_status: {
    PENDING: 10,
    PROCESSING: 10,
    COMPLETED: 10,
    FAILED: 10,
    CANCELLED: 10,
  },
  total_amount: {
    DEPOSIT: { USD: 2384.95 },
    WITHDRAWAL: { USD: 3681.04 },
    BET: { USD: -3926.6 },
    WIN: { USD: 2525.35 },
    ADJUSTMENT: { USD: 3057.01 },
    TRANSFER: { USD: 5115.28 },
    BONUS: { USD: 3000.24 },
    REFUND: { USD: 3594.68 },
  },
};

const transactionTypes = [
  "DEPOSIT",
  "WITHDRAWAL",
  "BET",
  "WIN",
  "ADJUSTMENT",
  "TRANSFER",
  "BONUS",
  "REFUND",
];
const currencies = ["USD", "EUR", "MYR", "SGD"];
const walletTypes = ["MAIN", "BONUS"];
const statuses = ["PENDING", "PROCESSING", "COMPLETED", "FAILED", "CANCELLED"];
const TOTAL_COUNT = 50;
interface Txn {
  transaction_id: string;
  wallet_id: string;
  user_id: string;
  username: string;
  email: string;
  phone: string;
  type: string;
  bank_info: {
    bank_name: string;
    account_number: string;
    account_name: string;
  };
  amount: number;
  currency: string;
  wallet_type: string;
  balance_before: number;
  balance_after: number;
  status: string;
  reference_id: string;
  payment_reference: string | null;
  description: string;
  metadata: {
    transaction_source: string;
    ip_address: string;
    user_agent: string;
  };
  related_transaction_id: string | null;
  created_at: number;
  updated_at: number;
  completed_at: number | null;
  processing_time: number | null;
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;

  // Pagination
  const page = parseInt(searchParams.get("page") || "1", 10);
  const pageSize = Math.min(
    parseInt(searchParams.get("page_size") || "20", 10),
    100,
  );

  // Filters
  const userId = searchParams.get("user_id") || "";
  const searchUsername =
    searchParams.get("search_username")?.trim().toLowerCase() || "";
  const selectedTypes =
    searchParams
      .get("type")
      ?.split(",")
      .map((t) => t.toUpperCase()) || [];
  const selectedStatuses =
    searchParams
      .get("status")
      ?.split(",")
      .map((s) => s.toUpperCase()) || [];
  const selectedCurrencies =
    searchParams
      .get("currency")
      ?.split(",")
      .map((c) => c.toUpperCase()) || [];
  const walletType = searchParams.get("wallet_type")?.toUpperCase() || "";
  const dateFrom = searchParams.get("date_from")
    ? parseInt(searchParams.get("date_from")!, 10)
    : null;
  const dateTo = searchParams.get("date_to")
    ? parseInt(searchParams.get("date_to")!, 10)
    : null;

  // Generate mock data
  const baseTimestamp = Math.floor(Date.now() / 1000) - 3600;
  const fullList: Txn[] = Array.from({ length: TOTAL_COUNT }).map((_, idx) => {
    const id = idx + 1;
    const type = transactionTypes[id % transactionTypes.length];
    const currency = currencies[id % currencies.length];
    const wallet_type = walletTypes[id % walletTypes.length];
    const status = statuses[id % statuses.length];
    const amountBase = ((id * 73.41) % 1000) + 10;
    const amount =
      type === "BET"
        ? -parseFloat(amountBase.toFixed(2))
        : parseFloat(amountBase.toFixed(2));
    const balance_before = parseFloat(
      (((id * 131.77) % 5000) + 100).toFixed(2),
    );
    const created_at = baseTimestamp - (TOTAL_COUNT - id) * 60;
    const processingSeconds = 30 + ((id * 17) % 300);
    const completed_at =
      status === "COMPLETED" ? created_at + processingSeconds : null;
    return {
      transaction_id: `txn-${id.toString().padStart(8, "0")}`,
      wallet_id: `wal-${(id % 100).toString().padStart(3, "0")}`,
      user_id: `usr-${(id % 500).toString().padStart(3, "0")}`,
      username: `player${id % 500}`,
      email: `player${id % 500}@example.com`,
      phone: `+123456${(7890 + (id % 500)).toString().padStart(4, "0")}`,
      type,
      bank_info: {
        bank_name: ["Bank of America", "Chase Bank", "Wells Fargo", "Citibank"][
          id % 4
        ],
        account_number: `${1234567890 + (id % 500)}`,
        account_name: `User ${id % 500}`,
      },
      amount,
      currency,
      wallet_type,
      balance_before,
      balance_after: parseFloat((balance_before + amount).toFixed(2)),
      status,
      reference_id: `ref-${id.toString().padStart(6, "0")}`,
      payment_reference:
        type === "DEPOSIT" || type === "WITHDRAWAL"
          ? `PAY-${id.toString().padStart(6, "0")}`
          : null,
      description: `${type.toLowerCase()} transaction #${id}`,
      metadata: {
        transaction_source: "web_portal",
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
      },
      related_transaction_id:
        id % 11 === 0
          ? `txn-${(id + 1).toString().padStart(8, "0")}-related`
          : null,
      created_at,
      updated_at: created_at + 1,
      completed_at,
      processing_time: completed_at ? processingSeconds * 1000 : null,
    };
  });

  // Apply filters
  const filteredList = fullList.filter((txn) => {
    if (searchUsername && !txn.username.toLowerCase().includes(searchUsername))
      return false;
    if (userId && !txn.user_id.toLowerCase().includes(userId.toLowerCase()))
      return false;
    if (selectedTypes.length > 0 && !selectedTypes.includes(txn.type))
      return false;
    if (selectedStatuses.length > 0 && !selectedStatuses.includes(txn.status))
      return false;
    if (
      selectedCurrencies.length > 0 &&
      !selectedCurrencies.includes(txn.currency)
    )
      return false;
    if (walletType && txn.wallet_type !== walletType) return false;
    if (dateFrom && txn.created_at < dateFrom) return false;
    if (dateTo && txn.created_at > dateTo) return false;
    return true;
  });

  const paginatedList = filteredList.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  return NextResponse.json({
    transactions: paginatedList,
    summary: GLOBAL_SUMMARY,
    page,
    page_size: pageSize,
    total_count: filteredList.length,
    total_pages: Math.ceil(filteredList.length / pageSize),
    timestamp: Math.floor(Date.now() / 1000),
    request_id: `req-${Math.random().toString(36).slice(2, 8)}`,
  });
}
