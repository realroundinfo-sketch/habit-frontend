"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  Plus, Check, Flame, X, Repeat, Trash2, ArrowRight, ArrowLeft,
  Droplets, BookOpen, Dumbbell, Brain, Coffee, Moon, Heart,
  Clock, Minus, ChevronRight,
} from "lucide-react";

// ─── Constants ─────────────────────────────────────────────────────
const categories = [
  { value: "health", label: "Health", icon: Heart, emoji: "💪" },
  { value: "work", label: "Work", icon: Brain, emoji: "💼" },
  { value: "learning", label: "Learning", icon: BookOpen, emoji: "📚" },
  { value: "wellness", label: "Wellness", icon: Moon, emoji: "🧘" },
  { value: "social", label: "Social", icon: Coffee, emoji: "🤝" },
  { value: "general", label: "Other", icon: Repeat, emoji: "⭐" },
];

const frequencyOptions = [
  { value: "daily", label: "Every day", desc: "7 days a week" },
  { value: "weekdays", label: "Weekdays", desc: "Mon – Fri" },
  { value: "weekly", label: "X times/week", desc: "Pick how many" },
  { value: "custom", label: "Custom days", desc: "Pick specific days" },
];

const dayLabels = [
  { value: "mon", label: "M" },
  { value: "tue", label: "T" },
  { value: "wed", label: "W" },
  { value: "thu", label: "T" },
  { value: "fri", label: "F" },
  { value: "sat", label: "S" },
  { value: "sun", label: "S" },
];

const targetTypes = [
  { value: "binary", label: "Yes / No", desc: "Just check it off", icon: Check, example: "Meditate, workout, journal" },
  { value: "quantity", label: "Quantity", desc: "Track a number", icon: Droplets, example: "8 glasses water, 20 pages" },
  { value: "time", label: "Time", desc: "Track duration", icon: Clock, example: "30 min exercise, 2h deep work" },
];

const colors = ["#3B82F6", "#06B6D4", "#10B981", "#F59E0B", "#EF4444", "#EC4899", "#8B5CF6", "#F97316"];

// ─── Create Wizard ─────────────────────────────────────────────────
function CreateHabitWizard({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("general");
  const [color, setColor] = useState(colors[0]);
  const [frequency, setFrequency] = useState("daily");
  const [targetDays, setTargetDays] = useState(7);
  const [customDays, setCustomDays] = useState<string[]>([]);
  const [targetType, setTargetType] = useState("binary");
  const [targetValue, setTargetValue] = useState(1);
  const [targetUnit, setTargetUnit] = useState("");
  const [reminderTime, setReminderTime] = useState("");
  const [creating, setCreating] = useState(false);

  const canProceed = () => {
    if (step === 0) return name.trim().length > 0;
    if (step === 1) return true;
    if (step === 2) return targetType === "binary" || (targetValue > 0 && targetUnit.trim().length > 0);
    return true;
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      const days = frequency === "daily" ? 7 : frequency === "weekdays" ? 5 : targetDays;
      await api.createHabit({
        name,
        category,
        color,
        frequency,
        target_days_per_week: days,
        custom_days: frequency === "custom" ? customDays.join(",") : undefined,
        target_type: targetType,
        target_value: targetType === "binary" ? 1 : targetValue,
        target_unit: targetType === "binary" ? "" : targetUnit,
        reminder_time: reminderTime || undefined,
        difficulty: 3,
      });
      onCreated();
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const totalSteps = 4;

  return (
    <Card className="animate-fade-in border-primary/20 overflow-hidden">
      {/* Progress bar */}
      <div className="h-1 bg-secondary">
        <div
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
        />
      </div>

      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-lg">New Habit</h3>
            <p className="text-xs text-muted-foreground">Step {step + 1} of {totalSteps}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-secondary transition-all">
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        {/* Step 0: Name & Category */}
        {step === 0 && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-2">
              <Label className="text-foreground font-medium">What habit do you want to build?</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Drink water, Read, Exercise..."
                className="text-lg h-12"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground font-medium">Category</Label>
              <div className="grid grid-cols-3 gap-2">
                {categories.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => setCategory(c.value)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all",
                      category === c.value
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border text-muted-foreground hover:border-border/80"
                    )}
                  >
                    <span>{c.emoji}</span>
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground font-medium">Color</Label>
              <div className="flex gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn(
                      "w-8 h-8 rounded-full transition-all",
                      color === c && "ring-2 ring-offset-2 ring-offset-background ring-primary scale-110"
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Frequency */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <Label className="text-foreground font-medium">How often?</Label>
            <div className="space-y-2">
              {frequencyOptions.map((f) => (
                <button
                  key={f.value}
                  onClick={() => {
                    setFrequency(f.value);
                    if (f.value === "daily") setTargetDays(7);
                    if (f.value === "weekdays") setTargetDays(5);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-4 py-3.5 rounded-xl border transition-all text-left",
                    frequency === f.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-border/80"
                  )}
                >
                  <div>
                    <p className="font-medium text-sm">{f.label}</p>
                    <p className="text-xs text-muted-foreground">{f.desc}</p>
                  </div>
                  {frequency === f.value && (
                    <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Weekly: pick number */}
            {frequency === "weekly" && (
              <div className="space-y-2 pt-2">
                <Label>Times per week</Label>
                <div className="flex items-center gap-3">
                  <button onClick={() => setTargetDays(Math.max(1, targetDays - 1))}
                    className="h-10 w-10 rounded-lg border border-border flex items-center justify-center hover:bg-secondary transition-all">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="text-2xl font-bold w-8 text-center">{targetDays}</span>
                  <button onClick={() => setTargetDays(Math.min(7, targetDays + 1))}
                    className="h-10 w-10 rounded-lg border border-border flex items-center justify-center hover:bg-secondary transition-all">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Custom: pick days */}
            {frequency === "custom" && (
              <div className="space-y-2 pt-2">
                <Label>Select days</Label>
                <div className="flex gap-2">
                  {dayLabels.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => {
                        setCustomDays((prev) =>
                          prev.includes(d.value)
                            ? prev.filter((x) => x !== d.value)
                            : [...prev, d.value]
                        );
                        setTargetDays(
                          customDays.includes(d.value)
                            ? customDays.length - 1
                            : customDays.length + 1
                        );
                      }}
                      className={cn(
                        "flex-1 h-10 rounded-lg border font-medium text-sm transition-all",
                        customDays.includes(d.value)
                          ? "border-primary bg-primary text-white"
                          : "border-border text-muted-foreground hover:border-border/80"
                      )}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Target Type & Value */}
        {step === 2 && (
          <div className="space-y-5 animate-fade-in">
            <Label className="text-foreground font-medium">How do you measure progress?</Label>
            <div className="space-y-2">
              {targetTypes.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTargetType(t.value)}
                  className={cn(
                    "w-full flex items-center gap-4 px-4 py-3.5 rounded-xl border transition-all text-left",
                    targetType === t.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-border/80"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-lg",
                    targetType === t.value ? "bg-primary/10" : "bg-secondary"
                  )}>
                    <t.icon className={cn("h-4 w-4", targetType === t.value ? "text-primary" : "text-muted-foreground")} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{t.label}</p>
                    <p className="text-xs text-muted-foreground">{t.desc}</p>
                    <p className="text-[10px] text-muted-foreground/70 mt-0.5">{t.example}</p>
                  </div>
                  {targetType === t.value && (
                    <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Target value for quantity/time */}
            {targetType !== "binary" && (
              <div className="space-y-3 pt-2 p-4 rounded-xl bg-secondary/50 border border-border">
                <Label className="text-foreground font-medium">
                  {targetType === "quantity" ? "Daily target" : "Duration target"}
                </Label>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    value={targetValue}
                    onChange={(e) => setTargetValue(Number(e.target.value))}
                    min={1}
                    className="w-24 text-center text-lg font-bold"
                  />
                  <Input
                    value={targetUnit}
                    onChange={(e) => setTargetUnit(e.target.value)}
                    placeholder={targetType === "quantity" ? "glasses, pages, reps..." : "minutes, hours..."}
                    className="flex-1"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Example: {name || "Habit"} — {targetValue} {targetUnit || (targetType === "quantity" ? "units" : "minutes")} per day
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Reminder & Confirm */}
        {step === 3 && (
          <div className="space-y-5 animate-fade-in">
            <div className="space-y-2">
              <Label className="text-foreground font-medium">Reminder (optional)</Label>
              <Input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-40"
              />
              <p className="text-xs text-muted-foreground">Leave empty to skip reminders</p>
            </div>

            {/* Summary card */}
            <div className="p-4 rounded-xl border border-primary/20 bg-primary/[0.02] space-y-3">
              <h4 className="font-semibold text-sm text-foreground">Summary</h4>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-muted-foreground">Habit</span>
                <span className="font-medium text-foreground">{name}</span>
                <span className="text-muted-foreground">Category</span>
                <span className="font-medium capitalize">{category}</span>
                <span className="text-muted-foreground">Frequency</span>
                <span className="font-medium">
                  {frequency === "daily" ? "Every day" :
                   frequency === "weekdays" ? "Weekdays" :
                   frequency === "weekly" ? `${targetDays}x per week` :
                   customDays.join(", ")}
                </span>
                <span className="text-muted-foreground">Tracking</span>
                <span className="font-medium">
                  {targetType === "binary" ? "Yes / No" :
                   `${targetValue} ${targetUnit} per day`}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-6">
          {step > 0 && (
            <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
          )}
          {step < totalSteps - 1 ? (
            <Button onClick={() => setStep(step + 1)} className="flex-1" disabled={!canProceed()}>
              Continue <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleCreate} className="flex-1" disabled={creating || !canProceed()}>
              {creating ? "Creating..." : "Create Habit"} <Check className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Habit Card with Daily Progress ────────────────────────────────
function HabitCard({ habit, onUpdate }: { habit: any; onUpdate: () => void }) {
  const [localProgress, setLocalProgress] = useState(habit.today_progress || 0);
  const [saving, setSaving] = useState(false);

  const isBinary = habit.target_type === "binary";
  const isQuantity = habit.target_type === "quantity";
  const isTime = habit.target_type === "time";
  const progressPct = isBinary
    ? (habit.today_completed ? 100 : 0)
    : Math.min((localProgress / habit.target_value) * 100, 100);

  const logProgress = async (value: number, completed?: boolean) => {
    setSaving(true);
    const today = new Date().toISOString().split("T")[0];
    try {
      await api.logHabit({
        habit_id: habit.id,
        log_date: today,
        completed: completed ?? (value >= habit.target_value),
        progress_value: value,
      });
      onUpdate();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const toggleBinary = () => {
    logProgress(habit.today_completed ? 0 : 1, !habit.today_completed);
  };

  const increment = () => {
    const next = Math.min(localProgress + 1, habit.target_value * 2);
    setLocalProgress(next);
    logProgress(next);
  };

  const decrement = () => {
    const next = Math.max(localProgress - 1, 0);
    setLocalProgress(next);
    logProgress(next);
  };

  return (
    <Card className="group hover:border-border/60 transition-all duration-200">
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-3 h-10 rounded-full"
              style={{ backgroundColor: habit.color || "#3B82F6" }}
            />
            <div>
              <h3 className="font-semibold text-sm">{habit.name}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant="secondary" className="text-[10px] px-1.5 capitalize">{habit.category}</Badge>
                <span className="text-[10px] text-muted-foreground">
                  {habit.frequency === "daily" ? "Daily" :
                   habit.frequency === "weekdays" ? "Weekdays" :
                   `${habit.target_days_per_week}x/week`}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => api.deleteHabit(habit.id).then(onUpdate)}
            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-destructive/10 transition-all"
          >
            <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
          </button>
        </div>

        {/* ── Daily Progress Interaction ── */}
        <div className="mb-4">
          {/* Binary: simple toggle */}
          {isBinary && (
            <button
              onClick={toggleBinary}
              disabled={saving}
              className={cn(
                "w-full flex items-center justify-center gap-3 py-3 rounded-xl border-2 transition-all duration-300 font-medium text-sm",
                habit.today_completed
                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                  : "border-border border-dashed hover:border-primary hover:bg-primary/5 text-muted-foreground"
              )}
            >
              {habit.today_completed ? (
                <><Check className="h-5 w-5" /> Done for today!</>
              ) : (
                <>Mark as complete</>
              )}
            </button>
          )}

          {/* Quantity / Time: +/- controls */}
          {(isQuantity || isTime) && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <button
                  onClick={decrement}
                  disabled={saving || localProgress <= 0}
                  className="h-11 w-11 rounded-xl border border-border flex items-center justify-center hover:bg-secondary transition-all disabled:opacity-30"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <div className="text-center">
                  <div className="flex items-baseline justify-center gap-1">
                    <span className={cn(
                      "text-3xl font-bold tabular-nums transition-colors",
                      progressPct >= 100 ? "text-emerald-400" : "text-foreground"
                    )}>
                      {localProgress}
                    </span>
                    <span className="text-lg text-muted-foreground">/</span>
                    <span className="text-lg text-muted-foreground">{habit.target_value}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{habit.target_unit}</p>
                </div>

                <button
                  onClick={increment}
                  disabled={saving}
                  className="h-11 w-11 rounded-xl border border-primary bg-primary/5 flex items-center justify-center hover:bg-primary/10 transition-all text-primary"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Progress
                value={progressPct}
                className="h-2.5"
                indicatorClassName={progressPct >= 100 ? "bg-emerald-500" : "bg-primary"}
              />
              <p className="text-[10px] text-muted-foreground text-center">
                {progressPct >= 100
                  ? "Target reached! Great job!"
                  : `${Math.round(progressPct)}% — ${Math.max(0, habit.target_value - localProgress)} ${habit.target_unit} to go`}
              </p>
            </div>
          )}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center p-2 rounded-lg bg-secondary/50">
            <div className="flex items-center justify-center gap-1">
              <Flame className="h-3 w-3 text-orange-400" />
              <span className="text-sm font-bold">{habit.current_streak}</span>
            </div>
            <span className="text-[10px] text-muted-foreground">Streak</span>
          </div>
          <div className="text-center p-2 rounded-lg bg-secondary/50">
            <span className="text-sm font-bold">{habit.success_rate}%</span>
            <br /><span className="text-[10px] text-muted-foreground">Success</span>
          </div>
          <div className="text-center p-2 rounded-lg bg-secondary/50">
            <span className="text-sm font-bold">{habit.total_completions}</span>
            <br /><span className="text-[10px] text-muted-foreground">Total</span>
          </div>
        </div>

        {/* Last 7 days dots */}
        <div className="flex gap-1 mt-3 justify-center">
          {Array.from({ length: 7 }).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            const dateStr = d.toISOString().split("T")[0];
            const dayLog = habit.recent_logs?.find((l: any) => l.log_date === dateStr);
            const completed = dayLog?.completed;
            const hasProgress = dayLog && dayLog.progress_value > 0 && !completed;
            return (
              <div key={i} className="flex flex-col items-center gap-0.5">
                <div
                  className={cn(
                    "w-4 h-4 rounded-sm transition-all",
                    completed ? "bg-emerald-500" : hasProgress ? "bg-primary/40" : "bg-secondary"
                  )}
                />
                <span className="text-[8px] text-muted-foreground">
                  {["S","M","T","W","T","F","S"][d.getDay()]}
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────
export default function HabitsPage() {
  const [habits, setHabits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => { loadHabits(); }, []);

  const loadHabits = async () => {
    try {
      const data = await api.getHabits();
      setHabits(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  // Split into today's habits vs completed
  const todayDone = habits.filter((h) => h.today_completed);
  const todayPending = habits.filter((h) => !h.today_completed);
  const totalToday = habits.length;
  const doneToday = todayDone.length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Habits</h1>
            <p className="text-muted-foreground mt-1">
              {totalToday > 0
                ? `${doneToday} of ${totalToday} completed today`
                : "Build consistent routines"}
            </p>
          </div>
          {!showCreate && (
            <Button onClick={() => setShowCreate(true)}>
              <Plus className="mr-2 h-4 w-4" /> New Habit
            </Button>
          )}
        </div>

        {/* Today's progress bar */}
        {totalToday > 0 && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Today&apos;s progress</span>
              <span className="font-medium">{doneToday}/{totalToday}</span>
            </div>
            <Progress
              value={(doneToday / totalToday) * 100}
              className="h-2"
              indicatorClassName={doneToday === totalToday ? "bg-emerald-500" : "bg-primary"}
            />
          </div>
        )}

        {/* Create Wizard */}
        {showCreate && (
          <CreateHabitWizard
            onClose={() => setShowCreate(false)}
            onCreated={() => { setShowCreate(false); loadHabits(); }}
          />
        )}

        {/* Habits Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array(4).fill(0).map((_, i) => <Card key={i} className="animate-pulse"><CardContent className="h-48" /></Card>)}
          </div>
        ) : habits.length === 0 && !showCreate ? (
          <Card className="p-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="p-4 rounded-xl bg-primary/10"><Repeat className="h-8 w-8 text-primary" /></div>
              <h3 className="text-xl font-semibold">No habits yet</h3>
              <p className="text-muted-foreground max-w-md">
                Create your first habit to start building consistent routines.
              </p>
              <Button onClick={() => setShowCreate(true)}>
                <Plus className="mr-2 h-4 w-4" /> Create Your First Habit
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Pending habits */}
            {todayPending.length > 0 && (
              <div className="space-y-3">
                {habits.length > 1 && todayDone.length > 0 && (
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Remaining</h3>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {todayPending.map((habit) => (
                    <HabitCard key={habit.id} habit={habit} onUpdate={loadHabits} />
                  ))}
                </div>
              </div>
            )}

            {/* Completed habits */}
            {todayDone.length > 0 && (
              <div className="space-y-3">
                {todayPending.length > 0 && (
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Completed
                  </h3>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {todayDone.map((habit) => (
                    <HabitCard key={habit.id} habit={habit} onUpdate={loadHabits} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
