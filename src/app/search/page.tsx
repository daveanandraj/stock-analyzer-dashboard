"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Search,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Star,
  TrendingUp,
  Building2,
  DollarSign,
  BarChart3,
  Target,
  ShieldAlert,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StockChart } from "@/components/stock-chart";
import { ScoreRing } from "@/components/score-ring";
import { store } from "@/lib/store";
import {
  fetchQuote,
  fetchOverview,
  fetchTimeSeries,
  searchSymbol,
  generateSignals,
  computeScore,
} from "@/lib/api";
import type { AnalysisResult } from "@/lib/types";

function formatNum(n: number, decimals = 2): string {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(decimals)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(decimals)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(decimals)}M`;
  return `$${n.toLocaleString()}`;
}

function pct(n: number): string {
  return `${(n * 100).toFixed(2)}%`;
}

export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<
    Array<{ symbol: string; name: string; type: string; region: string }>
  >([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const apiKey = typeof window !== "undefined" ? store.getApiKey() : "";

  const doSearch = useCallback(
    async (q: string) => {
      if (!apiKey || q.length < 1) {
        setSuggestions([]);
        return;
      }
      setSearching(true);
      try {
        const results = await searchSymbol(apiKey, q);
        setSuggestions(results.slice(0, 6));
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    },
    [apiKey],
  );

  useEffect(() => {
    if (query.length < 1) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(() => doSearch(query), 400);
    return () => clearTimeout(t);
  }, [query, doSearch]);

  useEffect(() => {
    if (initialized) return;
    setInitialized(true);
    const params = new URLSearchParams(window.location.search);
    const sym = params.get("symbol");
    if (sym && apiKey) {
      analyze(sym);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialized, apiKey]);

  async function analyze(symbol: string) {
    if (!apiKey) {
      toast.error("Please set your API key in Settings first");
      router.push("/settings");
      return;
    }

    setLoading(true);
    setSuggestions([]);
    setQuery(symbol);

    try {
      const [quote, overview, timeSeries] = await Promise.all([
        fetchQuote(apiKey, symbol),
        fetchOverview(apiKey, symbol),
        fetchTimeSeries(apiKey, symbol),
      ]);

      const signals = generateSignals(overview, quote, timeSeries);
      const score = computeScore(signals);

      const analysisResult: AnalysisResult = {
        symbol,
        name: overview.name,
        analyzedAt: new Date().toISOString(),
        quote,
        overview,
        timeSeries,
        score,
        signals,
      };

      setResult(analysisResult);
      store.saveAnalysis(analysisResult);
      store.addRecentSearch(symbol);
      setInWatchlist(store.isInWatchlist(symbol));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  function toggleWatchlist() {
    if (!result) return;
    if (inWatchlist) {
      store.removeFromWatchlist(result.symbol);
      setInWatchlist(false);
      toast.info(`${result.symbol} removed from watchlist`);
    } else {
      store.addToWatchlist({
        symbol: result.symbol,
        name: result.name,
        addedAt: new Date().toISOString(),
        notes: "",
      });
      setInWatchlist(true);
      toast.success(`${result.symbol} added to watchlist`);
    }
  }

  const r = result;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Stock Analysis
        </h1>
        <p className="text-muted-foreground mt-1">
          Search for any stock and get a comprehensive one-time analysis
        </p>
      </div>

      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value.toUpperCase())}
            onKeyDown={(e) => {
              if (e.key === "Enter" && query) analyze(query);
            }}
            placeholder="Search by ticker symbol (e.g. AAPL, MSFT, GOOGL)"
            className="pl-10 pr-24 h-12 text-base"
          />
          <Button
            onClick={() => query && analyze(query)}
            disabled={loading || !query}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-emerald-600 hover:bg-emerald-700"
            size="sm"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Analyze"
            )}
          </Button>
        </div>

        {suggestions.length > 0 && (
          <div className="absolute z-50 w-full mt-1 rounded-lg border border-border bg-card shadow-lg">
            {suggestions.map((s) => (
              <button
                key={s.symbol}
                onClick={() => analyze(s.symbol)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-muted transition-colors first:rounded-t-lg last:rounded-b-lg"
              >
                <div>
                  <span className="font-medium">{s.symbol}</span>
                  <span className="text-muted-foreground ml-2 text-sm">
                    {s.name}
                  </span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {s.region}
                </Badge>
              </button>
            ))}
          </div>
        )}
      </div>

      {!apiKey && (
        <Card className="border-amber-500/50">
          <CardContent className="flex items-center gap-3 py-4">
            <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0" />
            <p className="text-sm">
              You need an API key to analyze stocks.{" "}
              <button
                onClick={() => router.push("/settings")}
                className="text-emerald-500 hover:underline font-medium"
              >
                Go to Settings
              </button>{" "}
              to add your free Alpha Vantage key.
            </p>
          </CardContent>
        </Card>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          <p className="text-muted-foreground">
            Fetching data and analyzing...
          </p>
        </div>
      )}

      {r && !loading && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-3xl font-bold">{r.symbol}</h2>
                <Badge variant="secondary">{r.overview.exchange}</Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleWatchlist}
                  className={inWatchlist ? "text-amber-400" : ""}
                >
                  <Star
                    className="h-5 w-5"
                    fill={inWatchlist ? "currentColor" : "none"}
                  />
                </Button>
              </div>
              <p className="text-lg text-muted-foreground">{r.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-2xl font-semibold">
                  ${r.quote.price.toFixed(2)}
                </span>
                <span
                  className={`flex items-center gap-1 text-sm font-medium ${
                    r.quote.change >= 0
                      ? "text-emerald-500"
                      : "text-red-500"
                  }`}
                >
                  {r.quote.change >= 0 ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4" />
                  )}
                  {r.quote.change >= 0 ? "+" : ""}
                  {r.quote.change.toFixed(2)} (
                  {r.quote.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
            <ScoreRing score={r.score} />
          </div>

          <Tabs defaultValue="chart" className="w-full">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="chart">Chart</TabsTrigger>
              <TabsTrigger value="fundamentals">Fundamentals</TabsTrigger>
              <TabsTrigger value="signals">Signals</TabsTrigger>
              <TabsTrigger value="about">About</TabsTrigger>
            </TabsList>

            <TabsContent value="chart" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Price History (100 days)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <StockChart data={r.timeSeries} height={350} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="fundamentals" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      Valuation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <Row label="Market Cap" value={formatNum(r.overview.marketCap)} />
                    <Row label="P/E (TTM)" value={r.overview.trailingPE.toFixed(2)} />
                    <Row label="Forward P/E" value={r.overview.forwardPE.toFixed(2)} />
                    <Row label="PEG Ratio" value={r.overview.pegRatio.toFixed(2)} />
                    <Row label="P/S Ratio" value={r.overview.priceToSalesRatioTTM.toFixed(2)} />
                    <Row label="P/B Ratio" value={r.overview.priceToBookRatio.toFixed(2)} />
                    <Row label="EV/Revenue" value={r.overview.evToRevenue.toFixed(2)} />
                    <Row label="EV/EBITDA" value={r.overview.evToEBITDA.toFixed(2)} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
                      <DollarSign className="h-4 w-4" />
                      Profitability
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <Row label="EPS" value={`$${r.overview.eps.toFixed(2)}`} />
                    <Row label="Revenue (TTM)" value={formatNum(r.overview.revenueTTM)} />
                    <Row label="EBITDA" value={formatNum(r.overview.ebitda)} />
                    <Row label="Profit Margin" value={pct(r.overview.profitMargin)} />
                    <Row label="Operating Margin" value={pct(r.overview.operatingMarginTTM)} />
                    <Row label="ROE" value={pct(r.overview.returnOnEquityTTM)} />
                    <Row label="ROA" value={pct(r.overview.returnOnAssetsTTM)} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
                      <TrendingUp className="h-4 w-4" />
                      Growth & Dividend
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <Row
                      label="Earnings Growth (QoQ)"
                      value={pct(r.overview.quarterlyEarningsGrowthYOY)}
                    />
                    <Row
                      label="Revenue Growth (QoQ)"
                      value={pct(r.overview.quarterlyRevenueGrowthYOY)}
                    />
                    <Row
                      label="Dividend/Share"
                      value={`$${r.overview.dividendPerShare.toFixed(2)}`}
                    />
                    <Row
                      label="Dividend Yield"
                      value={pct(r.overview.dividendYield)}
                    />
                    <Row label="Ex-Dividend" value={r.overview.exDividendDate || "N/A"} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
                      <BarChart3 className="h-4 w-4" />
                      Technical
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <Row label="Beta" value={r.overview.beta.toFixed(2)} />
                    <Row label="52W High" value={`$${r.overview.fiftyTwoWeekHigh.toFixed(2)}`} />
                    <Row label="52W Low" value={`$${r.overview.fiftyTwoWeekLow.toFixed(2)}`} />
                    <Row label="50-Day MA" value={`$${r.overview.fiftyDayMovingAverage.toFixed(2)}`} />
                    <Row label="200-Day MA" value={`$${r.overview.twoHundredDayMovingAverage.toFixed(2)}`} />
                  </CardContent>
                </Card>

                <Card className="md:col-span-2">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2 text-muted-foreground">
                      <Target className="h-4 w-4" />
                      Analyst Ratings
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 mb-3">
                      <span className="text-sm text-muted-foreground">
                        Target Price:
                      </span>
                      <span className="text-lg font-semibold">
                        ${r.overview.analystTargetPrice.toFixed(2)}
                      </span>
                      {r.overview.analystTargetPrice > 0 && r.quote.price > 0 && (
                        <Badge
                          variant={
                            r.overview.analystTargetPrice > r.quote.price
                              ? "default"
                              : "destructive"
                          }
                          className={
                            r.overview.analystTargetPrice > r.quote.price
                              ? "bg-emerald-600"
                              : ""
                          }
                        >
                          {(
                            ((r.overview.analystTargetPrice - r.quote.price) /
                              r.quote.price) *
                            100
                          ).toFixed(1)}
                          % upside
                        </Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-5 gap-2 text-center text-xs">
                      {[
                        {
                          label: "Strong Buy",
                          count: r.overview.analystRatingStrongBuy,
                          color: "bg-emerald-600",
                        },
                        {
                          label: "Buy",
                          count: r.overview.analystRatingBuy,
                          color: "bg-emerald-500",
                        },
                        {
                          label: "Hold",
                          count: r.overview.analystRatingHold,
                          color: "bg-amber-500",
                        },
                        {
                          label: "Sell",
                          count: r.overview.analystRatingSell,
                          color: "bg-red-400",
                        },
                        {
                          label: "Strong Sell",
                          count: r.overview.analystRatingStrongSell,
                          color: "bg-red-600",
                        },
                      ].map((r) => (
                        <div key={r.label} className="space-y-1">
                          <div
                            className={`${r.color} text-white rounded-md py-2 font-bold text-lg`}
                          >
                            {r.count}
                          </div>
                          <div className="text-muted-foreground">{r.label}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="signals" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Analysis Signals</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {r.signals.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No strong signals detected.
                    </p>
                  )}
                  {r.signals.map((s, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 rounded-lg border border-border p-3"
                    >
                      <div
                        className={`mt-0.5 h-2 w-2 rounded-full shrink-0 ${
                          s.type === "bullish"
                            ? "bg-emerald-500"
                            : s.type === "bearish"
                              ? "bg-red-500"
                              : "bg-amber-500"
                        }`}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="secondary"
                            className="text-xs"
                          >
                            {s.category}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              s.type === "bullish"
                                ? "border-emerald-500 text-emerald-500"
                                : s.type === "bearish"
                                  ? "border-red-500 text-red-500"
                                  : "border-amber-500 text-amber-500"
                            }`}
                          >
                            {s.type}
                          </Badge>
                        </div>
                        <p className="text-sm mt-1">{s.message}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="about" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Company Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {r.overview.description || "No description available."}
                  </p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <Row label="Sector" value={r.overview.sector} />
                    <Row label="Industry" value={r.overview.industry} />
                    <Row label="Country" value={r.overview.country} />
                    <Row label="Currency" value={r.overview.currency} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {!r && !loading && apiKey && (
        <RecentSearches onSelect={analyze} />
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function RecentSearches({
  onSelect,
}: {
  onSelect: (symbol: string) => void;
}) {
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setRecent(store.getRecentSearches());
  }, []);

  if (recent.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent Searches</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {recent.map((s) => (
            <Button
              key={s}
              variant="outline"
              size="sm"
              onClick={() => onSelect(s)}
            >
              {s}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
