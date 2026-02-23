import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined) return "--";
  return Math.round(score).toString();
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-blue-400";
  if (score >= 40) return "text-yellow-400";
  if (score >= 20) return "text-orange-400";
  return "text-red-400";
}

export function getRiskColor(category: string): string {
  switch (category) {
    case "low": return "text-emerald-400";
    case "medium": return "text-yellow-400";
    case "high": return "text-orange-400";
    case "critical": return "text-red-400";
    default: return "text-muted-foreground";
  }
}

export function getRiskBgColor(category: string): string {
  switch (category) {
    case "low": return "bg-emerald-500/10 border-emerald-500/20";
    case "medium": return "bg-yellow-500/10 border-yellow-500/20";
    case "high": return "bg-orange-500/10 border-orange-500/20";
    case "critical": return "bg-red-500/10 border-red-500/20";
    default: return "bg-muted";
  }
}

export function getMoodEmoji(mood: string): string {
  const moods: Record<string, string> = {
    great: "😊",
    good: "🙂",
    neutral: "😐",
    bad: "😔",
    terrible: "😢",
  };
  return moods[mood] || "😐";
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatDateFull(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}
