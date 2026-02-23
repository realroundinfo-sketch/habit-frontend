"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { BarChart3, TrendingUp, Brain, Zap } from "lucide-react";

const COLORS = ["#3B82F6", "#06B6D4", "#10B981", "#F59E0B", "#EF4444"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg p-3 shadow-xl border border-border/50">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} className="text-sm font-medium" style={{ color: entry.color }}>
            {entry.name}: {entry.value?.toFixed(1)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(30);

  useEffect(() => { loadAnalytics(); }, [period]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await api.getAnalytics(period);
      setAnalytics(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
            <p className="text-muted-foreground mt-1">Deep dive into your work patterns</p>
          </div>
          <div className="flex gap-2">
            {[7, 14, 30, 90].map((d) => (
              <button key={d} onClick={() => setPeriod(d)}
                className={cn("px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                  period === d ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground")}>
                {d}d
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {Array(4).fill(0).map((_, i) => <Card key={i} className="animate-pulse"><CardContent className="h-72" /></Card>)}
          </div>
        ) : analytics ? (
          <>
            {/* Correlations */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="hover:scale-[1.02] transition-all">
                <CardContent className="p-5 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Best Day</p>
                  <p className="text-2xl font-bold text-primary">{analytics.best_day_of_week || "--"}</p>
                </CardContent>
              </Card>
              <Card className="hover:scale-[1.02] transition-all">
                <CardContent className="p-5 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Sleep → Productivity</p>
                  <p className={cn("text-2xl font-bold", analytics.sleep_productivity_correlation > 0.3 ? "text-emerald-400" : "text-muted-foreground")}>
                    {analytics.sleep_productivity_correlation > 0 ? "+" : ""}{(analytics.sleep_productivity_correlation * 100).toFixed(0)}%
                  </p>
                </CardContent>
              </Card>
              <Card className="hover:scale-[1.02] transition-all">
                <CardContent className="p-5 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Exercise → Productivity</p>
                  <p className={cn("text-2xl font-bold", analytics.exercise_productivity_correlation > 0.3 ? "text-emerald-400" : "text-muted-foreground")}>
                    {analytics.exercise_productivity_correlation > 0 ? "+" : ""}{(analytics.exercise_productivity_correlation * 100).toFixed(0)}%
                  </p>
                </CardContent>
              </Card>
              <Card className="hover:scale-[1.02] transition-all">
                <CardContent className="p-5 text-center">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Volatility</p>
                  <p className={cn("text-2xl font-bold", analytics.performance_volatility > 15 ? "text-orange-400" : "text-emerald-400")}>
                    {analytics.performance_volatility?.toFixed(1)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Productivity Trend */}
              <Card>
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><Zap className="h-4 w-4 text-primary" /> Productivity Trend</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={analytics.productivity_trend}>
                      <defs>
                        <linearGradient id="prodGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fill: "#71717a", fontSize: 11 }} />
                      <YAxis tick={{ fill: "#71717a", fontSize: 11 }} domain={[0, 100]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="url(#prodGrad)" strokeWidth={2} name="Productivity" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Energy Trend */}
              <Card>
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4 text-blue-400" /> Energy Trend</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={analytics.energy_trend}>
                      <defs>
                        <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fill: "#71717a", fontSize: 11 }} />
                      <YAxis tick={{ fill: "#71717a", fontSize: 11 }} domain={[0, 100]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="url(#energyGrad)" strokeWidth={2} name="Energy" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Focus & Stress */}
              <Card>
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><Brain className="h-4 w-4 text-emerald-400" /> Focus vs Stress</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={analytics.focus_trend.map((f: any, i: number) => ({
                      date: f.date,
                      focus: f.value,
                      stress: analytics.stress_trend[i]?.value || 0,
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fill: "#71717a", fontSize: 11 }} />
                      <YAxis tick={{ fill: "#71717a", fontSize: 11 }} domain={[0, 10]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Line type="monotone" dataKey="focus" stroke="#10B981" strokeWidth={2} dot={false} name="Focus" />
                      <Line type="monotone" dataKey="stress" stroke="#EF4444" strokeWidth={2} dot={false} name="Stress" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Mood Distribution */}
              <Card>
                <CardHeader><CardTitle className="text-base">Mood Distribution</CardTitle></CardHeader>
                <CardContent>
                  {Object.keys(analytics.mood_distribution).length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={Object.entries(analytics.mood_distribution).map(([name, value]) => ({ name, value }))}
                          cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                          paddingAngle={4} dataKey="value"
                        >
                          {Object.keys(analytics.mood_distribution).map((_, i) => (
                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">
                      Not enough data yet
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Sleep Trend */}
              <Card className="lg:col-span-2">
                <CardHeader><CardTitle className="text-base">Sleep Pattern</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={analytics.sleep_trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" tickFormatter={formatDate} tick={{ fill: "#71717a", fontSize: 11 }} />
                      <YAxis tick={{ fill: "#71717a", fontSize: 11 }} domain={[0, 12]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Sleep Hours" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <Card className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <BarChart3 className="h-8 w-8 text-muted-foreground" />
              <h3 className="text-xl font-semibold">No data yet</h3>
              <p className="text-muted-foreground">Complete daily check-ins to see your analytics.</p>
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
