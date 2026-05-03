import {
  StockQuote,
  CompanyOverview,
  TimeSeriesDataPoint,
  AnalysisSignal,
} from "./types";

const BASE = "https://www.alphavantage.co/query";

async function avFetch(
  apiKey: string,
  params: Record<string, string>,
): Promise<Record<string, unknown>> {
  const url = new URL(BASE);
  url.searchParams.set("apikey", apiKey);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`API error: ${res.status}`);

  const data = await res.json();

  if (data["Error Message"])
    throw new Error(data["Error Message"] as string);
  if (data["Note"])
    throw new Error(
      "API rate limit reached. Alpha Vantage free tier allows 25 requests/day. Please wait and try again.",
    );
  if (data["Information"])
    throw new Error(data["Information"] as string);

  return data;
}

function num(v: unknown): number {
  if (typeof v === "number") return v;
  const n = parseFloat(String(v ?? "0").replace(/[%,]/g, ""));
  return isNaN(n) ? 0 : n;
}

export async function fetchQuote(
  apiKey: string,
  symbol: string,
): Promise<StockQuote> {
  const data = await avFetch(apiKey, {
    function: "GLOBAL_QUOTE",
    symbol,
  });
  const q = data["Global Quote"] as Record<string, string>;
  if (!q || !q["01. symbol"]) throw new Error(`No quote data for ${symbol}`);

  return {
    symbol: q["01. symbol"],
    open: num(q["02. open"]),
    high: num(q["03. high"]),
    low: num(q["04. low"]),
    price: num(q["05. price"]),
    volume: num(q["06. volume"]),
    latestTradingDay: q["07. latest trading day"],
    previousClose: num(q["08. previous close"]),
    change: num(q["09. change"]),
    changePercent: num(q["10. change percent"]),
  };
}

export async function fetchOverview(
  apiKey: string,
  symbol: string,
): Promise<CompanyOverview> {
  const d = (await avFetch(apiKey, {
    function: "OVERVIEW",
    symbol,
  })) as Record<string, string>;

  if (!d["Symbol"]) throw new Error(`No overview data for ${symbol}`);

  return {
    symbol: d["Symbol"],
    name: d["Name"],
    description: d["Description"],
    exchange: d["Exchange"],
    currency: d["Currency"],
    country: d["Country"],
    sector: d["Sector"],
    industry: d["Industry"],
    marketCap: num(d["MarketCapitalization"]),
    peRatio: num(d["PERatio"]),
    pegRatio: num(d["PEGRatio"]),
    bookValue: num(d["BookValue"]),
    dividendPerShare: num(d["DividendPerShare"]),
    dividendYield: num(d["DividendYield"]),
    eps: num(d["EPS"]),
    revenuePerShareTTM: num(d["RevenuePerShareTTM"]),
    profitMargin: num(d["ProfitMargin"]),
    operatingMarginTTM: num(d["OperatingMarginTTM"]),
    returnOnAssetsTTM: num(d["ReturnOnAssetsTTM"]),
    returnOnEquityTTM: num(d["ReturnOnEquityTTM"]),
    revenueTTM: num(d["RevenueTTM"]),
    grossProfitTTM: num(d["GrossProfitTTM"]),
    ebitda: num(d["EBITDA"]),
    quarterlyEarningsGrowthYOY: num(d["QuarterlyEarningsGrowthYOY"]),
    quarterlyRevenueGrowthYOY: num(d["QuarterlyRevenueGrowthYOY"]),
    analystTargetPrice: num(d["AnalystTargetPrice"]),
    analystRatingStrongBuy: num(d["AnalystRatingStrongBuy"]),
    analystRatingBuy: num(d["AnalystRatingBuy"]),
    analystRatingHold: num(d["AnalystRatingHold"]),
    analystRatingSell: num(d["AnalystRatingSell"]),
    analystRatingStrongSell: num(d["AnalystRatingStrongSell"]),
    trailingPE: num(d["TrailingPE"]),
    forwardPE: num(d["ForwardPE"]),
    priceToSalesRatioTTM: num(d["PriceToSalesRatioTTM"]),
    priceToBookRatio: num(d["PriceToBookRatio"]),
    evToRevenue: num(d["EVToRevenue"]),
    evToEBITDA: num(d["EVToEBITDA"]),
    beta: num(d["Beta"]),
    fiftyTwoWeekHigh: num(d["52WeekHigh"]),
    fiftyTwoWeekLow: num(d["52WeekLow"]),
    fiftyDayMovingAverage: num(d["50DayMovingAverage"]),
    twoHundredDayMovingAverage: num(d["200DayMovingAverage"]),
    sharesOutstanding: num(d["SharesOutstanding"]),
    dividendDate: d["DividendDate"],
    exDividendDate: d["ExDividendDate"],
  };
}

export async function fetchTimeSeries(
  apiKey: string,
  symbol: string,
  outputSize: "compact" | "full" = "compact",
): Promise<TimeSeriesDataPoint[]> {
  const data = await avFetch(apiKey, {
    function: "TIME_SERIES_DAILY",
    symbol,
    outputsize: outputSize,
  });

  const series = data["Time Series (Daily)"] as Record<
    string,
    Record<string, string>
  >;
  if (!series) throw new Error(`No time series data for ${symbol}`);

  return Object.entries(series)
    .map(([date, values]) => ({
      date,
      open: num(values["1. open"]),
      high: num(values["2. high"]),
      low: num(values["3. low"]),
      close: num(values["4. close"]),
      volume: num(values["5. volume"]),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export async function searchSymbol(
  apiKey: string,
  keywords: string,
): Promise<Array<{ symbol: string; name: string; type: string; region: string }>> {
  const data = await avFetch(apiKey, {
    function: "SYMBOL_SEARCH",
    keywords,
  });

  const matches = data["bestMatches"] as Array<Record<string, string>>;
  if (!matches) return [];

  return matches.map((m) => ({
    symbol: m["1. symbol"],
    name: m["2. name"],
    type: m["3. type"],
    region: m["4. region"],
  }));
}

export function generateSignals(
  overview: CompanyOverview,
  quote: StockQuote,
  timeSeries: TimeSeriesDataPoint[],
): AnalysisSignal[] {
  const signals: AnalysisSignal[] = [];

  if (overview.peRatio > 0 && overview.peRatio < 15) {
    signals.push({
      type: "bullish",
      category: "Valuation",
      message: `Low P/E ratio of ${overview.peRatio.toFixed(1)} suggests undervaluation`,
      weight: 2,
    });
  } else if (overview.peRatio > 40) {
    signals.push({
      type: "bearish",
      category: "Valuation",
      message: `High P/E ratio of ${overview.peRatio.toFixed(1)} suggests overvaluation`,
      weight: 2,
    });
  }

  if (overview.profitMargin > 0.2) {
    signals.push({
      type: "bullish",
      category: "Profitability",
      message: `Strong profit margin of ${(overview.profitMargin * 100).toFixed(1)}%`,
      weight: 2,
    });
  } else if (overview.profitMargin < 0.05 && overview.profitMargin > 0) {
    signals.push({
      type: "bearish",
      category: "Profitability",
      message: `Thin profit margin of ${(overview.profitMargin * 100).toFixed(1)}%`,
      weight: 1,
    });
  }

  if (overview.returnOnEquityTTM > 0.15) {
    signals.push({
      type: "bullish",
      category: "Returns",
      message: `Strong ROE of ${(overview.returnOnEquityTTM * 100).toFixed(1)}%`,
      weight: 2,
    });
  }

  if (overview.quarterlyEarningsGrowthYOY > 0.1) {
    signals.push({
      type: "bullish",
      category: "Growth",
      message: `Earnings growing ${(overview.quarterlyEarningsGrowthYOY * 100).toFixed(1)}% YoY`,
      weight: 3,
    });
  } else if (overview.quarterlyEarningsGrowthYOY < -0.1) {
    signals.push({
      type: "bearish",
      category: "Growth",
      message: `Earnings declining ${(overview.quarterlyEarningsGrowthYOY * 100).toFixed(1)}% YoY`,
      weight: 3,
    });
  }

  if (overview.quarterlyRevenueGrowthYOY > 0.1) {
    signals.push({
      type: "bullish",
      category: "Growth",
      message: `Revenue growing ${(overview.quarterlyRevenueGrowthYOY * 100).toFixed(1)}% YoY`,
      weight: 2,
    });
  }

  if (overview.dividendYield > 0.03) {
    signals.push({
      type: "bullish",
      category: "Income",
      message: `Healthy dividend yield of ${(overview.dividendYield * 100).toFixed(2)}%`,
      weight: 1,
    });
  }

  if (quote.price > 0 && overview.fiftyTwoWeekLow > 0) {
    const distFromLow =
      (quote.price - overview.fiftyTwoWeekLow) / overview.fiftyTwoWeekLow;
    if (distFromLow < 0.1) {
      signals.push({
        type: "bearish",
        category: "Price Action",
        message: `Trading near 52-week low (${distFromLow > 0 ? "+" : ""}${(distFromLow * 100).toFixed(1)}%)`,
        weight: 2,
      });
    }
  }

  if (quote.price > 0 && overview.fiftyTwoWeekHigh > 0) {
    const distFromHigh =
      (overview.fiftyTwoWeekHigh - quote.price) / overview.fiftyTwoWeekHigh;
    if (distFromHigh < 0.05) {
      signals.push({
        type: "bullish",
        category: "Price Action",
        message: "Trading near 52-week high — strong momentum",
        weight: 1,
      });
    }
  }

  if (
    quote.price > 0 &&
    overview.fiftyDayMovingAverage > 0 &&
    overview.twoHundredDayMovingAverage > 0
  ) {
    if (
      overview.fiftyDayMovingAverage > overview.twoHundredDayMovingAverage
    ) {
      signals.push({
        type: "bullish",
        category: "Technical",
        message: "50-day MA above 200-day MA (Golden Cross territory)",
        weight: 2,
      });
    } else {
      signals.push({
        type: "bearish",
        category: "Technical",
        message: "50-day MA below 200-day MA (Death Cross territory)",
        weight: 2,
      });
    }
  }

  if (overview.beta > 1.5) {
    signals.push({
      type: "neutral",
      category: "Risk",
      message: `High beta of ${overview.beta.toFixed(2)} — more volatile than market`,
      weight: 1,
    });
  } else if (overview.beta < 0.5 && overview.beta > 0) {
    signals.push({
      type: "neutral",
      category: "Risk",
      message: `Low beta of ${overview.beta.toFixed(2)} — defensive stock`,
      weight: 1,
    });
  }

  const totalAnalysts =
    overview.analystRatingStrongBuy +
    overview.analystRatingBuy +
    overview.analystRatingHold +
    overview.analystRatingSell +
    overview.analystRatingStrongSell;
  if (totalAnalysts > 0) {
    const buyPct =
      (overview.analystRatingStrongBuy + overview.analystRatingBuy) /
      totalAnalysts;
    if (buyPct > 0.6) {
      signals.push({
        type: "bullish",
        category: "Analyst",
        message: `${(buyPct * 100).toFixed(0)}% of analysts rate Buy/Strong Buy`,
        weight: 2,
      });
    } else if (buyPct < 0.3) {
      signals.push({
        type: "bearish",
        category: "Analyst",
        message: `Only ${(buyPct * 100).toFixed(0)}% of analysts rate Buy/Strong Buy`,
        weight: 2,
      });
    }
  }

  if (overview.analystTargetPrice > 0 && quote.price > 0) {
    const upside =
      (overview.analystTargetPrice - quote.price) / quote.price;
    if (upside > 0.15) {
      signals.push({
        type: "bullish",
        category: "Target",
        message: `Analyst target $${overview.analystTargetPrice.toFixed(2)} implies ${(upside * 100).toFixed(1)}% upside`,
        weight: 2,
      });
    } else if (upside < -0.1) {
      signals.push({
        type: "bearish",
        category: "Target",
        message: `Analyst target $${overview.analystTargetPrice.toFixed(2)} implies ${(upside * 100).toFixed(1)}% downside`,
        weight: 2,
      });
    }
  }

  return signals;
}

export function computeScore(signals: AnalysisSignal[]): number {
  let score = 50;
  for (const s of signals) {
    if (s.type === "bullish") score += s.weight * 5;
    else if (s.type === "bearish") score -= s.weight * 5;
  }
  return Math.max(0, Math.min(100, score));
}
