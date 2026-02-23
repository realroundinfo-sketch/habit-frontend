"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  Lightbulb, TrendingUp, AlertTriangle, Trophy, Eye, CheckCheck,
  Brain, Battery, Moon, Target,
} from "lucide-react";

const categoryIcons: Record<string, any> = {
  productivity: Lightbulb,
  energy: Battery,
  sleep: Moon,
  habit: Target,
  burnout: AlertTriangle,
};

const severityConfig: Record<string, { variant: any; icon: any }> = {
  info: { variant: "default", icon: Lightbulb },
  warning: { variant: "warning", icon: AlertTriangle },
  success: { variant: "success", icon: Trophy },
  critical: { variant: "destructive", icon: AlertTriangle },
};

const typeConfig: Record<string, { label: string; color: string }> = {
  observation: { label: "Observation", color: "text-blue-400" },
  recommendation: { label: "Recommendation", color: "text-primary" },
  alert: { label: "Alert", color: "text-orange-400" },
  achievement: { label: "Achievement", color: "text-emerald-400" },
};

export default function InsightsPage() {
  const [insights, setInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => { loadInsights(); }, [filter]);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const data = await api.getInsights(filter === "unread");
      setInsights(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const markRead = async (insightId: string) => {
    try {
      await api.updateInsight(insightId, { is_read: true });
      loadInsights();
    } catch (err) { console.error(err); }
  };

  const dismissInsight = async (insightId: string) => {
    try {
      await api.updateInsight(insightId, { is_dismissed: true });
      loadInsights();
    } catch (err) { console.error(err); }
  };

  const markAllRead = async () => {
    try {
      await api.markAllInsightsRead();
      loadInsights();
    } catch (err) { console.error(err); }
  };

  const unreadCount = insights.filter((i) => !i.is_read).length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Insights</h1>
            <p className="text-muted-foreground mt-1">Personalized behavioral insights</p>
          </div>
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={markAllRead}>
                <CheckCheck className="mr-2 h-4 w-4" /> Mark all read
              </Button>
            )}
            <div className="flex bg-secondary rounded-lg p-0.5">
              <button onClick={() => setFilter("all")}
                className={cn("px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                  filter === "all" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground")}>
                All
              </button>
              <button onClick={() => setFilter("unread")}
                className={cn("px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                  filter === "unread" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground")}>
                Unread {unreadCount > 0 && `(${unreadCount})`}
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array(3).fill(0).map((_, i) => <Card key={i} className="animate-pulse"><CardContent className="h-24" /></Card>)}
          </div>
        ) : insights.length === 0 ? (
          <Card className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 rounded-xl bg-primary/10"><Brain className="h-8 w-8 text-primary" /></div>
              <h3 className="text-xl font-semibold">No insights yet</h3>
              <p className="text-muted-foreground max-w-md">
                Continue logging your daily check-ins. Insights are generated after 7+ days of data.
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {insights.map((insight) => {
              const CategoryIcon = categoryIcons[insight.category] || Lightbulb;
              const typeInfo = typeConfig[insight.insight_type] || typeConfig.observation;
              const severityInfo = severityConfig[insight.severity] || severityConfig.info;

              return (
                <Card
                  key={insight.id}
                  className={cn(
                    "group hover:border-border/60 transition-all duration-200",
                    !insight.is_read && "border-primary/20 bg-primary/[0.02]"
                  )}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={cn("p-2.5 rounded-xl flex-shrink-0",
                        insight.severity === "success" ? "bg-emerald-500/10" :
                        insight.severity === "warning" ? "bg-orange-500/10" :
                        insight.severity === "critical" ? "bg-red-500/10" : "bg-primary/10"
                      )}>
                        <CategoryIcon className={cn("h-5 w-5",
                          insight.severity === "success" ? "text-emerald-400" :
                          insight.severity === "warning" ? "text-orange-400" :
                          insight.severity === "critical" ? "text-red-400" : "text-primary"
                        )} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-sm">{insight.title}</h3>
                          {!insight.is_read && <div className="h-2 w-2 rounded-full bg-primary" />}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{insight.message}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant={severityInfo.variant} className="text-[10px]">{insight.severity}</Badge>
                          <span className={cn("text-[10px] font-medium", typeInfo.color)}>{typeInfo.label}</span>
                          {insight.confidence && (
                            <span className="text-[10px] text-muted-foreground">
                              {(insight.confidence * 100).toFixed(0)}% confidence
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                        {!insight.is_read && (
                          <button onClick={() => markRead(insight.id)}
                            className="p-1.5 rounded-md hover:bg-accent transition-all"
                            title="Mark as read">
                            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                        )}
                        <button onClick={() => dismissInsight(insight.id)}
                          className="p-1.5 rounded-md hover:bg-destructive/10 transition-all"
                          title="Dismiss">
                          <span className="text-xs text-muted-foreground">✕</span>
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
