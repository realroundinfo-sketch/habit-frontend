"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { cn, getMoodEmoji, formatScore, getScoreColor } from "@/lib/utils";
import { Check, Zap, Clock } from "lucide-react";

const moods = [
  { value: "great", emoji: "😊", label: "Great" },
  { value: "good", emoji: "🙂", label: "Good" },
  { value: "neutral", emoji: "😐", label: "Okay" },
  { value: "bad", emoji: "😔", label: "Bad" },
  { value: "terrible", emoji: "😢", label: "Terrible" },
];

export default function CheckinPage() {
  const router = useRouter();
  const [existingLog, setExistingLog] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [startTime] = useState(Date.now());

  // Form state
  const [workHours, setWorkHours] = useState(8);
  const [deepWork, setDeepWork] = useState(3);
  const [tasksCompleted, setTasksCompleted] = useState(5);
  const [tasksPlanned, setTasksPlanned] = useState(8);
  const [interruptions, setInterruptions] = useState(3);
  const [focusScore, setFocusScore] = useState(6);
  const [energyScore, setEnergyScore] = useState(6);
  const [stressLevel, setStressLevel] = useState(4);
  const [mood, setMood] = useState("neutral");
  const [sleepHours, setSleepHours] = useState(7);
  const [exerciseMinutes, setExerciseMinutes] = useState(0);
  const [socialInteraction, setSocialInteraction] = useState(5);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    checkExisting();
  }, []);

  const checkExisting = async () => {
    try {
      const log = await api.getTodayCheckin();
      if (log) {
        setExistingLog(log);
        // Populate form with existing data
        setWorkHours(log.work_hours);
        setDeepWork(log.deep_work_hours);
        setTasksCompleted(log.tasks_completed);
        setTasksPlanned(log.tasks_planned);
        setInterruptions(log.interruptions);
        setFocusScore(log.focus_score);
        setEnergyScore(log.energy_score);
        setStressLevel(log.stress_level);
        setMood(log.mood);
        setSleepHours(log.sleep_hours);
        setExerciseMinutes(log.exercise_minutes);
        setSocialInteraction(log.social_interaction);
        setNotes(log.notes || "");
      }
    } catch (err) {
      // No existing log
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const timeToComplete = Math.round((Date.now() - startTime) / 1000);
    const today = new Date().toISOString().split("T")[0];

    try {
      if (existingLog) {
        await api.updateCheckin(today, {
          work_hours: workHours,
          deep_work_hours: deepWork,
          tasks_completed: tasksCompleted,
          tasks_planned: tasksPlanned,
          interruptions,
          focus_score: focusScore,
          energy_score: energyScore,
          stress_level: stressLevel,
          mood,
          sleep_hours: sleepHours,
          exercise_minutes: exerciseMinutes,
          social_interaction: socialInteraction,
          notes: notes || undefined,
        });
      } else {
        await api.createCheckin({
          log_date: today,
          work_hours: workHours,
          deep_work_hours: deepWork,
          tasks_completed: tasksCompleted,
          tasks_planned: tasksPlanned,
          interruptions,
          focus_score: focusScore,
          energy_score: energyScore,
          stress_level: stressLevel,
          mood,
          sleep_hours: sleepHours,
          exercise_minutes: exerciseMinutes,
          social_interaction: socialInteraction,
          notes: notes || undefined,
          time_to_complete_seconds: timeToComplete,
        });
      }
      setSubmitted(true);
      setTimeout(() => router.push("/dashboard"), 2000);
    } catch (err: any) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 rounded-lg bg-primary/20 animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  if (submitted) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-20 animate-fade-in">
          <Card className="w-full max-w-md text-center p-8">
            <div className="flex items-center justify-center w-16 h-16 mx-auto rounded-full bg-emerald-500/10 mb-4">
              <Check className="h-8 w-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Check-in Complete!</h2>
            <p className="text-muted-foreground">Great job keeping the streak alive. Redirecting...</p>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Daily Check-in</h1>
            <p className="text-muted-foreground mt-1">
              {existingLog ? "Update today's entry" : "Log your day in under 60 seconds"}
            </p>
          </div>
          {existingLog && (
            <Badge variant="success">
              <Check className="mr-1 h-3 w-3" /> Already logged
            </Badge>
          )}
        </div>

        {/* Work Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" /> Work Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Work Hours</Label>
                <Input type="number" value={workHours} onChange={(e) => setWorkHours(Number(e.target.value))} min={0} max={24} step={0.5} />
              </div>
              <div className="space-y-2">
                <Label>Deep Work Hours</Label>
                <Input type="number" value={deepWork} onChange={(e) => setDeepWork(Number(e.target.value))} min={0} max={24} step={0.5} />
              </div>
              <div className="space-y-2">
                <Label>Tasks Completed</Label>
                <Input type="number" value={tasksCompleted} onChange={(e) => setTasksCompleted(Number(e.target.value))} min={0} />
              </div>
              <div className="space-y-2">
                <Label>Tasks Planned</Label>
                <Input type="number" value={tasksPlanned} onChange={(e) => setTasksPlanned(Number(e.target.value))} min={0} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Interruptions: {interruptions}</Label>
              <Slider value={[interruptions]} onValueChange={(v) => setInterruptions(v[0])} max={20} step={1} />
            </div>
          </CardContent>
        </Card>

        {/* Subjective Scores */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" /> How Did You Feel?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Focus Score</Label>
                <Badge variant="outline">{focusScore}/10</Badge>
              </div>
              <Slider value={[focusScore]} onValueChange={(v) => setFocusScore(v[0])} min={1} max={10} step={1} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Energy Level</Label>
                <Badge variant="outline">{energyScore}/10</Badge>
              </div>
              <Slider value={[energyScore]} onValueChange={(v) => setEnergyScore(v[0])} min={1} max={10} step={1} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Stress Level</Label>
                <Badge variant={stressLevel >= 7 ? "destructive" : stressLevel >= 5 ? "warning" : "success"}>
                  {stressLevel}/10
                </Badge>
              </div>
              <Slider value={[stressLevel]} onValueChange={(v) => setStressLevel(v[0])} min={1} max={10} step={1} />
            </div>

            {/* Mood selector */}
            <div className="space-y-2">
              <Label>Mood</Label>
              <div className="flex gap-2">
                {moods.map((m) => (
                  <button
                    key={m.value}
                    onClick={() => setMood(m.value)}
                    className={cn(
                      "flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border transition-all duration-200",
                      mood === m.value
                        ? "border-primary bg-primary/5 scale-105"
                        : "border-border hover:border-border/80"
                    )}
                  >
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="text-xs text-muted-foreground">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Wellness */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Wellness</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Sleep (hours)</Label>
                <Input type="number" value={sleepHours} onChange={(e) => setSleepHours(Number(e.target.value))} min={0} max={24} step={0.5} />
              </div>
              <div className="space-y-2">
                <Label>Exercise (min)</Label>
                <Input type="number" value={exerciseMinutes} onChange={(e) => setExerciseMinutes(Number(e.target.value))} min={0} />
              </div>
              <div className="space-y-2">
                <Label>Social ({socialInteraction}/10)</Label>
                <Slider value={[socialInteraction]} onValueChange={(v) => setSocialInteraction(v[0])} min={1} max={10} step={1} className="mt-3" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <Label>Notes (optional)</Label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any highlights or thoughts about today..."
                className="flex w-full rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm min-h-[80px] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end pb-8">
          <Button onClick={handleSubmit} size="lg" disabled={submitting} className="min-w-[200px]">
            {submitting ? "Saving..." : existingLog ? "Update Check-in" : "Complete Check-in"}
            <Check className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
