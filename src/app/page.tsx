"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Star,
  Settings,
  TrendingUp,
  Activity,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/score-ring";
import { store } from "@/lib/store";
import type { AnalysisResult, WatchlistItem } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

export default function DashboardPage() {
  const router = useRouter();
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [hasKey, setHasKey] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setAnalyses(store.getAnalyses());
    setWatchlist(store.getWatchlist());
    setHasKey(!!store.getApiKey());
  }, []);

  if (!mounted) return null;

  if (!hasKey) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white mb-6">
          <Activity className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight mb-3">
          Welcome to Stock Analyzer
        </h1>
        <p className="text-muted-foreground max-w-md mb-8">
          A local-first, privacy-focused stock analysis tool. Get comprehensive
          fundamentals, technicals, and actionable signals — all from your
          browser.
        </p>
        <div className="space-y-3">
          <Button
            size="lg"
            className="bg-emerald-600 hover:bg-emerald-700"
            onClick={() => router.push("/settings")}
          >
            <Settings className="h-4 w-4 mr-2" />
            Set Up Your API Key
          </Button>
          <p className="text-xs text-muted-foreground">
            Free Alpha Vantage key required — 25 requests/day
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Your analysis overview at a glance
          </p>
        </div>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => router.push("/search")}
        >
          <Search className="h-4 w-4 mr-2" />
          New Analysis
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center gap-4 py-5">
            <div className="h-10 w-10 rounded-lg bg-emerald-600/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{analyses.length}</p>
              <p className="text-xs text-muted-foreground">
                Stocks Analyzed
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 py-5">
            <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Star className="h-5 w-5 text-amber-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">{watchlist.length}</p>
              <p className="text-xs text-muted-foreground">
                In Watchlist
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 py-5">
            <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <Activity className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {analyses.filter((a) => a.score >= 70).length}
              </p>
              <p className="text-xs text-muted-foreground">
                Bullish Signals
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {analyses.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-muted-foreground" />
            Recent Analyses
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analyses.slice(0, 6).map((a) => (
              <Card
                key={a.symbol}
                className="cursor-pointer hover:border-emerald-500/50 transition-colors"
                onClick={() => {
                  router.push(`/search?symbol=${a.symbol}`);
                }}
              >
                <CardContent className="py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg">{a.symbol}</span>
                        <Badge variant="secondary" className="text-xs">
                          {a.overview.exchange}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {a.name}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="font-semibold">
                          ${a.quote.price.toFixed(2)}
                        </span>
                        <span
                          className={`flex items-center text-xs font-medium ${
                            a.quote.change >= 0
                              ? "text-emerald-500"
                              : "text-red-500"
                          }`}
                        >
                          {a.quote.change >= 0 ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" />
                          )}
                          {a.quote.changePercent.toFixed(2)}%
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(a.analyzedAt), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                    <ScoreRing score={a.score} size={64} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {watchlist.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" />
            Watchlist
          </h2>
          <Card>
            <CardContent className="py-2">
              {watchlist.map((w, i) => (
                <div
                  key={w.symbol}
                  className={`flex items-center justify-between py-3 ${
                    i < watchlist.length - 1 ? "border-b border-border" : ""
                  }`}
                >
                  <div>
                    <span className="font-medium">{w.symbol}</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      {w.name}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => router.push(`/search?symbol=${w.symbol}`)}
                  >
                    Analyze
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {analyses.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Search className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">
              No analyses yet
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-4">
              Search for a stock symbol to get a comprehensive analysis with
              fundamentals, technicals, and actionable signals.
            </p>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={() => router.push("/search")}
            >
              <Search className="h-4 w-4 mr-2" />
              Start Analyzing
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
