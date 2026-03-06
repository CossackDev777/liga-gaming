import { Currency, CurrencyWithoutStats } from "@/types/currenciesTypes";
import { NextRequest, NextResponse } from "next/server";

// Sample data constants
const currencies = [
  "USD",
  "EUR",
  "MYR",
  "THB",
  "BTC",
  "SGD",
  "ETH",
  "LTC",
  "XRP",
  "ADA",
];
const currencyNames = {
  USD: "US Dollar",
  EUR: "Euro",
  MYR: "Malaysian Ringgit",
  THB: "Thai Baht",
  BTC: "Bitcoin",
  SGD: "Singapore Dollar",
  ETH: "Ethereum",
  LTC: "Litecoin",
  XRP: "Ripple",
  ADA: "Cardano",
};
const symbols = {
  USD: "$",
  EUR: "€",
  MYR: "RM",
  THB: "฿",
  BTC: "₿",
  SGD: "S$",
  ETH: "Ξ",
  LTC: "Ł",
  XRP: "✕",
  ADA: "₳",
};
const cryptoFlags = {
  USD: false,
  EUR: false,
  MYR: false,
  THB: false,
  BTC: true,
  SGD: false,
  ETH: true,
  LTC: true,
  XRP: true,
  ADA: true,
};
const networks = {
  USD: null,
  EUR: null,
  MYR: null,
  THB: null,
  BTC: "bitcoin",
  SGD: null,
  ETH: "ethereum",
  LTC: "litecoin",
  XRP: "ripple",
  ADA: "cardano",
};

// Generate mock currencies
const fullList: Currency[] = currencies.map((currencyCode, i) => {
  const id = i + 1;
  const currencyStatus = i % 2 === 0 ? "ACTIVE" : "INACTIVE";
  const isCrypto = cryptoFlags[currencyCode as keyof typeof cryptoFlags];

  // Generate realistic exchange rates
  let exchangeRate: number;
  switch (currencyCode) {
    case "USD":
      exchangeRate = 1.0;
      break;
    case "EUR":
      exchangeRate = 1.08 + (Math.random() * 0.1 - 0.05);
      break;
    case "MYR":
      exchangeRate = 0.22 + (Math.random() * 0.02 - 0.01);
      break;
    case "THB":
      exchangeRate = 0.028 + (Math.random() * 0.002 - 0.001);
      break;
    case "BTC":
      exchangeRate = 43000 + (Math.random() * 5000 - 2500);
      break;
    case "SGD":
      exchangeRate = 0.74 + (Math.random() * 0.05 - 0.025);
      break;
    case "ETH":
      exchangeRate = 2400 + (Math.random() * 400 - 200);
      break;
    case "LTC":
      exchangeRate = 75 + (Math.random() * 15 - 7.5);
      break;
    case "XRP":
      exchangeRate = 0.52 + (Math.random() * 0.1 - 0.05);
      break;
    case "ADA":
      exchangeRate = 0.38 + (Math.random() * 0.08 - 0.04);
      break;
    default:
      exchangeRate = 1.0;
  }

  const decimalPlaces = isCrypto ? (currencyCode === "BTC" ? 8 : 6) : 2;
  const baseTimestamp = 1742503883;
  const createdAt = 1700000000 + id * 3600;
  const updatedAt = baseTimestamp - Math.random() * 3600 * 24;

  return {
    currency_id: `cur-${Math.random().toString(36).substring(2, 10)}-${id.toString().padStart(4, "0")}`,
    currency_code: currencyCode,
    currency_name: currencyNames[currencyCode as keyof typeof currencyNames],
    symbol: symbols[currencyCode as keyof typeof symbols],
    decimal_places: decimalPlaces,
    exchange_rate: Number(exchangeRate.toFixed(isCrypto ? 2 : 4)),
    auto_update_rate: Math.random() > 0.2,
    last_rate_update: Math.floor(updatedAt),
    is_crypto: isCrypto,
    network: networks[currencyCode as keyof typeof networks],
    status: currencyStatus,
    statistics: {
      total_volume_24h: Number((Math.random() * 5000000).toFixed(2)),
      transaction_count_24h: Math.floor(Math.random() * 20000),
    },
    created_at: createdAt,
    updated_at: Math.floor(updatedAt),
  };
});

// Helper function to filter currencies based on query parameters
function filterCurrencies(
  currencies: Currency[],
  searchParams: URLSearchParams,
): Currency[] {
  let filtered = [...currencies];

  // Filter by status
  const statusParam = searchParams.get("status");
  if (statusParam) {
    const statusList = statusParam
      .split(",")
      .map((s) => s.trim().toUpperCase());
    filtered = filtered.filter((c) => statusList.includes(c.status));
  }

  // Filter by is_crypto (fiat/crypto type)
  const isCrypto = searchParams.get("is_crypto");
  if (isCrypto !== null) {
    const cryptoFilter = isCrypto === "true";
    filtered = filtered.filter((c) => c.is_crypto === cryptoFilter);
  }

  // Filter by search term (currency code or name)
  const search = searchParams.get("search");
  if (search) {
    const searchTerm = search.toLowerCase();

    if (searchTerm.includes(",")) {
      const currencyCodes = searchTerm
        .split(",")
        .map((code) => code.trim().toUpperCase());
      filtered = filtered.filter((c) =>
        currencyCodes.includes(c.currency_code.toUpperCase()),
      );
    } else {
      filtered = filtered.filter(
        (c) =>
          c.currency_code.toLowerCase().includes(searchTerm) ||
          c.currency_name.toLowerCase().includes(searchTerm),
      );
    }
  }

  return filtered;
}

// Helper function to paginate results
function paginateResults(
  currencies: Currency[],
  searchParams: URLSearchParams,
) {
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const pageSize = Math.min(
    100,
    Math.max(1, parseInt(searchParams.get("page_size") || "20")),
  );

  const totalCount = currencies.length;
  const totalPages = Math.ceil(totalCount / pageSize);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  const paginatedCurrencies = currencies.slice(startIndex, endIndex);

  return {
    currencies: paginatedCurrencies,
    page,
    pageSize,
    totalCount,
    totalPages,
  };
}

export async function GET(request: NextRequest) {
  try {
    const requestId =
      request.headers.get("X-Request-ID") ||
      `req-${Math.random().toString(36).substring(2, 11)}`;

    const { searchParams } = new URL(request.url);
    let processedCurrencies = fullList;
    processedCurrencies = filterCurrencies(processedCurrencies, searchParams);

    const paginationResult = paginateResults(processedCurrencies, searchParams);
    const includeStats = searchParams.get("include_stats") !== "false";

    let finalCurrencies: (Currency | CurrencyWithoutStats)[] =
      paginationResult.currencies;
    if (!includeStats) {
      finalCurrencies = paginationResult.currencies.map((currency) => {
        const { ...currencyWithoutStats } = currency;
        return currencyWithoutStats as CurrencyWithoutStats;
      });
    }

    const response = {
      currencies: finalCurrencies,
      page: paginationResult.page,
      page_size: paginationResult.pageSize,
      total_count: paginationResult.totalCount,
      total_pages: paginationResult.totalPages,
      timestamp: Math.floor(Date.now() / 1000),
      request_id: requestId,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Currency API error:", error);

    return NextResponse.json(
      {
        error: "INTERNAL_ERROR",
        message: "Server error",
        timestamp: Math.floor(Date.now() / 1000),
        request_id: `req-${Math.random().toString(36).substring(2, 11)}`,
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const requestId =
    request.headers.get("X-Request-ID") ||
    `req-${Math.random().toString(36).substring(2, 11)}`;
  try {
    const body = await request.json();
    const { currency_code, currency_name, symbol, decimal_places } = body;

    // Validation
    if (
      !currency_code ||
      !currency_name ||
      !symbol ||
      decimal_places === undefined
    ) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message:
            "Missing required fields: currency_code, currency_name, symbol, decimal_places",
          timestamp: Math.floor(Date.now() / 1000),
          request_id: requestId,
        },
        { status: 400 },
      );
    }

    // Validate currency code format
    if (!/^[A-Z]{3}$/.test(currency_code)) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message:
            "Currency code must be 3 uppercase letters (ISO 4217 standard)",
          timestamp: Math.floor(Date.now() / 1000),
          request_id: requestId,
        },
        { status: 400 },
      );
    }

    // Validate decimal places
    if (decimal_places < 0 || decimal_places > 8) {
      return NextResponse.json(
        {
          error: "VALIDATION_ERROR",
          message: "Decimal places must be between 0 and 8",
          timestamp: Math.floor(Date.now() / 1000),
          request_id: requestId,
        },
        { status: 400 },
      );
    }

    // Check if currency already exists
    const existingCurrency = fullList.find(
      (c) => c.currency_code.toUpperCase() === currency_code.toUpperCase(),
    );

    if (existingCurrency) {
      return NextResponse.json(
        {
          error: "CONFLICT_ERROR",
          message: `Currency ${currency_code} already exists`,
          timestamp: Math.floor(Date.now() / 1000),
          request_id: requestId,
        },
        { status: 409 },
      );
    }

    const response = {
      message: "Currency created successfully. Please activate to start using.",
      timestamp: Math.floor(Date.now() / 1000),
      request_id: requestId,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error("Currency creation error:", error);

    return NextResponse.json(
      {
        error: "INTERNAL_ERROR",
        message: "Server error",
        timestamp: Math.floor(Date.now() / 1000),
        request_id: requestId,
      },
      { status: 500 },
    );
  }
}
