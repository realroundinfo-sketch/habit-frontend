"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { api } from "@/lib/api";
import { cn, getRiskColor, getRiskBgColor } from "@/lib/utils";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  AlertTriangle, Shield, TrendingUp, TrendingDown, Minus,
  Battery, Brain, Moon, Zap, Activity,
} from "lucide-react";

const riskFactorIcons: Record<string, any> = {
  "High Workload": Zap,
  "Energy Declining": Battery,
  "Sleep Deficit": Moon,
  "High Stress": Brain,
  "Productivity Declining": TrendingDown,
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass rounded-lg p-3 shadow-xl border border-border/50">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} className="text-sm font-medium" style={{ color: entry.color }}>
            {entry.name}: {entry.value?.toFixed(1)}%
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function BurnoutPage() {
  const [burnout, setBurnout] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadBurnout(); }, []);

  const loadBurnout = async () => {
    try {
      const data = await api.getBurnout();
      setBurnout(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const getRiskGradient = (score: number) => {
    if (score >= 75) return "from-red-500/20 to-red-500/5";
    if (score >= 50) return "from-orange-500/20 to-orange-500/5";
    if (score >= 30) return "from-yellow-500/20 to-yellow-500/5";
    return "from-emerald-500/20 to-emerald-500/5";
  };

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Burnout Risk</h1>
          <p className="text-muted-foreground mt-1">Monitor your well-being and prevent burnout</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => <Card key={i} className="animate-pulse"><CardContent className="h-40" /></Card>)}
          </div>
        ) : burnout ? (
          <>
            {/* Main risk gauge */}
            <Card className={cn("bg-gradient-to-b", getRiskGradient(burnout.current_risk_score))}>
              <CardContent className="p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Current Risk Score</p>
                    <div className="flex items-baseline gap-3">
                      <span className={cn("text-6xl font-bold tracking-tight", getRiskColor(burnout.risk_category))}>
                        {burnout.current_risk_score?.toFixed(0)}
                      </span>
                      <span className="text-2xl text-muted-foreground">/100</span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Badge variant={
                        burnout.risk_category === "low" ? "success" :
                        burnout.risk_category === "medium" ? "warning" : "destructive"
                      } className="text-sm px-3 py-1">
                        {burnout.risk_category.charAt(0).toUpperCase() + burnout.risk_category.slice(1)} Risk
                      </Badge>
                      <div className="flex items-center gap-1 text-sm">
                        {burnout.trend_direction === "improving" ? (
                          <><TrendingDown className="h-4 w-4 text-emerald-400" /><span className="text-emerald-400">Improving</span></>
                        ) : burnout.trend_direction === "worsening" ? (
                          <><TrendingUp className="h-4 w-4 text-red-400" /><span className="text-red-400">Worsening</span></>
                        ) : (
                          <><Minus className="h-4 w-4 text-muted-foreground" /><span className="text-muted-foreground">Stable</span></>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className={cn("p-4 rounded-2xl",
                    burnout.risk_category === "low" ? "bg-emerald-500/10" :
                    burnout.risk_category === "medium" ? "bg-yellow-500/10" : "bg-red-500/10"
                  )}>
                    {burnout.risk_category === "low" ? (
                      <Shield className="h-12 w-12 text-emerald-400" />
                    ) : (
                      <AlertTriangle className={cn("h-12 w-12", getRiskColor(burnout.risk_category))} />
                    )}
                  </div>
                </div>

                {/* Risk bar */}
                <div className="mt-6">
                  <div className="flex justify-between text-xs text-muted-foreground mb-2">
                    <span>Low</span><span>Medium</span><span>High</span><span>Critical</span>
                  </div>
                  <div className="relative h-3 rounded-full bg-secondary overflow-hidden">
                    <div className="absolute inset-0 flex">
                      <div className="flex-1 bg-emerald-500/20" />
                      <div className="flex-1 bg-yellow-500/20" />
                      <div className="flex-1 bg-orange-500/20" />
                      <div className="flex-1 bg-red-500/20" />
                    </div>
                    <div
                      className={cn("absolute top-0 h-full w-1 rounded-full",
                        burnout.risk_category === "low" ? "bg-emerald-400" :
                        burnout.risk_category === "medium" ? "bg-yellow-400" :
                        burnout.risk_category === "high" ? "bg-orange-400" : "bg-red-400"
                      )}
                      style={{ left: `${Math.min(burnout.current_risk_score, 100)}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Risk Factors */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Risk Factors</CardTitle>
                  <CardDescription>Contributing signals to your risk score</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {burnout.risk_factors && burnout.risk_factors.length > 0 ? (
                    burnout.risk_factors.map((factor: any, i: number) => {
                      const Icon = riskFactorIcons[factor.factor] || Activity;
                      return (
                        <div key={i} className="flex items-center gap-3">
                          <div className={cn("p-2 rounded-lg",
                            factor.severity === "high" ? "bg-red-500/10" : "bg-yellow-500/10"
                          )}>
                            <Icon className={cn("h-4 w-4",
                              factor.severity === "high" ? "text-red-400" : "text-yellow-400"
                            )} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-medium">{factor.factor}</span>
                              <Badge variant={factor.severity === "high" ? "destructive" : "warning"} className="text-[10px]">
                                {factor.severity}
                              </Badge>
                            </div>
                            <Progress value={factor.score} indicatorClassName={factor.severity === "high" ? "bg-red-500" : "bg-yellow-500"} />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex items-center gap-3 p-4 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                      <Shield className="h-5 w-5 text-emerald-400" />
                      <p className="text-sm text-emerald-400">No significant risk factors detected. Keep it up!</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Recommendations</CardTitle>
                  <CardDescription>Actions to reduce burnout risk</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {burnout.recommendations?.map((rec: string, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                        <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs font-bold text-primary">{i + 1}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{rec}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* History chart */}
            {burnout.history && burnout.history.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Risk Score Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={burnout.history.reverse().map((h: any) => ({
                      date: new Date(h.score_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
                      risk: h.risk_score,
                    }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" tick={{ fill: "#71717a", fontSize: 11 }} />
                      <YAxis tick={{ fill: "#71717a", fontSize: 11 }} domain={[0, 100]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="risk" stroke="#EF4444" strokeWidth={2} dot={{ fill: "#EF4444", r: 3 }} name="Risk Score" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </>
        ) : (
          <Card className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <Shield className="h-8 w-8 text-muted-foreground" />
              <h3 className="text-xl font-semibold">Not enough data</h3>
              <p className="text-muted-foreground">Complete at least 5 daily check-ins to get your burnout risk assessment.</p>
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
