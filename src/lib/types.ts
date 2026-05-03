export interface StockQuote {
  symbol: string;
  open: number;
  high: number;
  low: number;
  price: number;
  volume: number;
  latestTradingDay: string;
  previousClose: number;
  change: number;
  changePercent: number;
}

export interface CompanyOverview {
  symbol: string;
  name: string;
  description: string;
  exchange: string;
  currency: string;
  country: string;
  sector: string;
  industry: string;
  marketCap: number;
  peRatio: number;
  pegRatio: number;
  bookValue: number;
  dividendPerShare: number;
  dividendYield: number;
  eps: number;
  revenuePerShareTTM: number;
  profitMargin: number;
  operatingMarginTTM: number;
  returnOnAssetsTTM: number;
  returnOnEquityTTM: number;
  revenueTTM: number;
  grossProfitTTM: number;
  ebitda: number;
  quarterlyEarningsGrowthYOY: number;
  quarterlyRevenueGrowthYOY: number;
  analystTargetPrice: number;
  analystRatingStrongBuy: number;
  analystRatingBuy: number;
  analystRatingHold: number;
  analystRatingSell: number;
  analystRatingStrongSell: number;
  trailingPE: number;
  forwardPE: number;
  priceToSalesRatioTTM: number;
  priceToBookRatio: number;
  evToRevenue: number;
  evToEBITDA: number;
  beta: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  fiftyDayMovingAverage: number;
  twoHundredDayMovingAverage: number;
  sharesOutstanding: number;
  dividendDate: string;
  exDividendDate: string;
}

export interface TimeSeriesDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  addedAt: string;
  notes: string;
}

export interface AnalysisResult {
  symbol: string;
  name: string;
  analyzedAt: string;
  quote: StockQuote;
  overview: CompanyOverview;
  timeSeries: TimeSeriesDataPoint[];
  score: number;
  signals: AnalysisSignal[];
}

export interface AnalysisSignal {
  type: "bullish" | "bearish" | "neutral";
  category: string;
  message: string;
  weight: number;
}

export interface AppSettings {
  apiKey: string;
  theme: "light" | "dark" | "system";
  defaultMarket: string;
}
