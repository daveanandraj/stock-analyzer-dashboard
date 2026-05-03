"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Eye, EyeOff, Key, Moon, Sun, Monitor, ExternalLink } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { store } from "@/lib/store";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    setApiKey(store.getApiKey());
  }, []);

  function handleSave() {
    store.setApiKey(apiKey.trim());
    toast.success("API key saved securely to your browser");
  }

  function handleClear() {
    setApiKey("");
    store.setApiKey("");
    toast.info("API key removed");
  }

  if (!mounted) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure your API key and preferences
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5 text-emerald-500" />
            Alpha Vantage API Key
          </CardTitle>
          <CardDescription>
            Your API key is stored locally in your browser. It never leaves your
            device.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-key">API Key</Label>
            <div className="relative">
              <Input
                id="api-key"
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Alpha Vantage API key"
                className="pr-10 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
              Save Key
            </Button>
            {apiKey && (
              <Button variant="outline" onClick={handleClear}>
                Clear
              </Button>
            )}
          </div>
          <div className="rounded-lg border border-border bg-muted/50 p-4 text-sm text-muted-foreground space-y-2">
            <p className="font-medium text-foreground">
              How to get a free API key:
            </p>
            <ol className="list-decimal list-inside space-y-1">
              <li>
                Visit{" "}
                <a
                  href="https://www.alphavantage.co/support/#api-key"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-500 hover:underline inline-flex items-center gap-1"
                >
                  Alpha Vantage <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>Fill in your details and click &quot;Get Free API Key&quot;</li>
              <li>Copy your key and paste it above</li>
            </ol>
            <p className="text-xs mt-2">
              Free tier: 25 API requests per day. Premium plans available for
              higher limits.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose your preferred theme</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {[
              { value: "light", icon: Sun, label: "Light" },
              { value: "dark", icon: Moon, label: "Dark" },
              { value: "system", icon: Monitor, label: "System" },
            ].map(({ value, icon: Icon, label }) => (
              <Button
                key={value}
                variant={theme === value ? "default" : "outline"}
                className={
                  theme === value
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : ""
                }
                onClick={() => setTheme(value)}
              >
                <Icon className="h-4 w-4 mr-2" />
                {label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>
            <strong className="text-foreground">Stock Analyzer Dashboard</strong>{" "}
            is a local-first, privacy-focused tool for one-time stock analysis.
          </p>
          <p>
            All data is processed in your browser. Your API key and analysis
            history are stored only in localStorage.
          </p>
          <p className="text-xs italic">
            Disclaimer: This tool is for informational purposes only. Not
            investment advice.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
