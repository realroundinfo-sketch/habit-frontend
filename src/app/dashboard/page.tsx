"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { api } from "@/lib/api";
import { cn, formatScore, getScoreColor, getRiskColor, getRiskBgColor } from "@/lib/utils";
import Link from "next/link";
import {
  Zap, TrendingUp, TrendingDown, Brain, Battery, Target, Repeat,
  AlertTriangle, Lightbulb, ClipboardCheck, Flame, ArrowUpRight,
  ArrowDownRight, Minus,
} from "lucide-react";

function ScoreCard({
  title, value, icon: Icon, trend, subtitle, color,
}: {
  title: string; value: string; icon: any; trend?: number; subtitle?: string; color?: string;
}) {
  return (
    <Card className="group hover:border-border/60 transition-all duration-200 hover:scale-[1.02]">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
            <p className={cn("text-3xl font-bold tracking-tight", color || "text-foreground")}>{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          <div className={cn("p-2.5 rounded-xl", color ? "bg-current/10" : "bg-primary/10")}>
            <Icon className={cn("h-5 w-5", color || "text-primary")} />
          </div>
        </div>
        {trend !== undefined && (
          <div className="flex items-center gap-1 mt-3">
            {trend > 0 ? (
              <ArrowUpRight className="h-3 w-3 text-emerald-400" />
            ) : trend < 0 ? (
              <ArrowDownRight className="h-3 w-3 text-red-400" />
            ) : (
              <Minus className="h-3 w-3 text-muted-foreground" />
            )}
            <span className={cn(
              "text-xs font-medium",
              trend > 0 ? "text-emerald-400" : trend < 0 ? "text-red-400" : "text-muted-foreground"
            )}>
              {Math.abs(trend).toFixed(1)}% vs last month
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await api.getDashboard();
      setDashboard(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Your performance at a glance</p>
          </div>
          <Link href="/checkin">
            <Button className={cn(!dashboard?.has_checked_in_today && "animate-pulse-glow")}>
              <ClipboardCheck className="mr-2 h-4 w-4" />
              {dashboard?.has_checked_in_today ? "View Check-in" : "Daily Check-in"}
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array(4).fill(0).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-5 h-32" />
              </Card>
            ))}
          </div>
        ) : dashboard ? (
          <>
            {/* Score Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <ScoreCard
                title="Productivity"
                value={formatScore(dashboard.today_productivity)}
                icon={Zap}
                trend={dashboard.monthly_productivity_trend}
                subtitle={`Weekly avg: ${formatScore(dashboard.weekly_avg_productivity)}`}
                color={dashboard.today_productivity ? getScoreColor(dashboard.today_productivity) : undefined}
              />
              <ScoreCard
                title="Energy"
                value={formatScore(dashboard.today_energy)}
                icon={Battery}
                trend={dashboard.monthly_energy_trend}
                subtitle={`Weekly avg: ${formatScore(dashboard.weekly_avg_energy)}`}
              />
              <ScoreCard
                title="Focus"
                value={dashboard.today_focus ? `${dashboard.today_focus}/10` : "--"}
                icon={Brain}
                subtitle={`Weekly avg: ${dashboard.weekly_avg_focus?.toFixed(1)}/10`}
              />
              <ScoreCard
                title="Consistency"
                value={`${formatScore(dashboard.consistency_score)}%`}
                icon={Target}
                subtitle={`${dashboard.checkin_streak} day streak`}
              />
            </div>

            {/* Middle row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Streak */}
              <Card className="hover:border-border/60 transition-all">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Check-in Streak</CardTitle>
                    <Flame className="h-4 w-4 text-orange-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-orange-400">{dashboard.checkin_streak}</span>
                    <span className="text-sm text-muted-foreground">days</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Longest: {dashboard.longest_checkin_streak} days
                  </p>
                </CardContent>
              </Card>

              {/* Burnout Risk */}
              <Card className={cn("hover:border-border/60 transition-all", getRiskBgColor(dashboard.burnout_risk_category))}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Burnout Risk</CardTitle>
                    <AlertTriangle className={cn("h-4 w-4", getRiskColor(dashboard.burnout_risk_category))} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline gap-2">
                    <span className={cn("text-4xl font-bold", getRiskColor(dashboard.burnout_risk_category))}>
                      {dashboard.burnout_risk_score?.toFixed(0) || 0}%
                    </span>
                  </div>
                  <Badge
                    variant={
                      dashboard.burnout_risk_category === "low" ? "success" :
                      dashboard.burnout_risk_category === "medium" ? "warning" : "destructive"
                    }
                    className="mt-2"
                  >
                    {dashboard.burnout_risk_category} risk
                  </Badge>
                </CardContent>
              </Card>

              {/* Habits Progress */}
              <Card className="hover:border-border/60 transition-all">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Today&apos;s Habits</CardTitle>
                    <Repeat className="h-4 w-4 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold">{dashboard.habits_completed_today}</span>
                    <span className="text-sm text-muted-foreground">/ {dashboard.habits_total_today}</span>
                  </div>
                  <Progress
                    value={dashboard.habits_total_today > 0 ? (dashboard.habits_completed_today / dashboard.habits_total_today) * 100 : 0}
                    className="mt-3"
                    indicatorClassName="bg-emerald-500"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Goals & Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Active Goals */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Goals</CardTitle>
                    <Link href="/goals">
                      <Button variant="ghost" size="sm">View all</Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between py-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold">{dashboard.active_goals}</p>
                      <p className="text-xs text-muted-foreground">Active</p>
                    </div>
                    <div className="h-8 w-px bg-border" />
                    <div className="text-center">
                      <p className="text-2xl font-bold text-emerald-400">{dashboard.completed_goals}</p>
                      <p className="text-xs text-muted-foreground">Completed</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Insights */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Insights</CardTitle>
                    <Link href="/insights">
                      <Button variant="ghost" size="sm">
                        View all
                        {dashboard.unread_insights > 0 && (
                          <Badge className="ml-2" variant="default">{dashboard.unread_insights}</Badge>
                        )}
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {dashboard.unread_insights > 0 ? (
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/10">
                      <Lightbulb className="h-5 w-5 text-primary flex-shrink-0" />
                      <p className="text-sm">
                        You have <span className="font-semibold text-primary">{dashboard.unread_insights}</span> new
                        {dashboard.unread_insights === 1 ? " insight" : " insights"} based on your recent data.
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground py-4 text-center">
                      Keep logging to get personalized insights
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        ) : (
          <Card className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 rounded-xl bg-primary/10">
                <ClipboardCheck className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Start your first check-in</h3>
              <p className="text-muted-foreground max-w-md">
                Complete your first daily check-in to start building your performance profile.
              </p>
              <Link href="/checkin">
                <Button>Start Check-in <ArrowUpRight className="ml-2 h-4 w-4" /></Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
