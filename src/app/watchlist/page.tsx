"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Star,
  Trash2,
  Search,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/store";
import type { WatchlistItem } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

export default function WatchlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setItems(store.getWatchlist());
  }, []);

  function remove(symbol: string) {
    store.removeFromWatchlist(symbol);
    setItems(store.getWatchlist());
    toast.info(`${symbol} removed from watchlist`);
  }

  if (!mounted) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Watchlist</h1>
          <p className="text-muted-foreground mt-1">
            Stocks you&apos;re keeping an eye on
          </p>
        </div>
        <Button
          className="bg-emerald-600 hover:bg-emerald-700"
          onClick={() => router.push("/search")}
        >
          <Search className="h-4 w-4 mr-2" />
          Find Stocks
        </Button>
      </div>

      {items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Star className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">
              Your watchlist is empty
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mb-4">
              Analyze a stock and click the star icon to add it to your
              watchlist for easy access later.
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
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.symbol}>
              <CardContent className="flex items-center justify-between py-4">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <Star className="h-5 w-5 text-amber-500" fill="currentColor" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-lg">{item.symbol}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Added{" "}
                      {formatDistanceToNow(new Date(item.addedAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      router.push(`/search?symbol=${item.symbol}`)
                    }
                  >
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Analyze
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(item.symbol)}
                    className="text-muted-foreground hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
