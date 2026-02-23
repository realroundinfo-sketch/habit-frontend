"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Zap, ArrowRight, Briefcase, Moon, Target, BarChart } from "lucide-react";
import { cn } from "@/lib/utils";

const workTypes = [
  { value: "remote", label: "Remote", icon: "🏠" },
  { value: "office", label: "Office", icon: "🏢" },
  { value: "hybrid", label: "Hybrid", icon: "🔄" },
  { value: "freelance", label: "Freelance", icon: "💼" },
];

const goals = [
  "Increase productivity",
  "Reduce burnout risk",
  "Build better habits",
  "Improve work-life balance",
  "Track performance",
  "Optimize energy levels",
];

const levels = [
  { value: "beginner", label: "Beginner", desc: "New to productivity tracking" },
  { value: "intermediate", label: "Intermediate", desc: "Some experience with habit tracking" },
  { value: "advanced", label: "Advanced", desc: "Experienced quantified self practitioner" },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [workType, setWorkType] = useState("remote");
  const [workHours, setWorkHours] = useState(8);
  const [sleepTarget, setSleepTarget] = useState(7.5);
  const [primaryGoal, setPrimaryGoal] = useState(goals[0]);
  const [experience, setExperience] = useState("beginner");
  const [loading, setLoading] = useState(false);
  const { setUser } = useStore();
  const router = useRouter();

  const handleComplete = async () => {
    setLoading(true);
    try {
      const user = await api.completeOnboarding({
        work_type: workType,
        work_hours_target: workHours,
        sleep_target: sleepTarget,
        primary_goal: primaryGoal,
        experience_level: experience,
      });
      setUser(user);
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    // Step 0: Work type
    <div key="work" className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Briefcase className="h-5 w-5 text-primary" />
        <h3 className="font-semibold">How do you work?</h3>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {workTypes.map((t) => (
          <button
            key={t.value}
            onClick={() => setWorkType(t.value)}
            className={cn(
              "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-200",
              workType === t.value
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border hover:border-border/80 text-muted-foreground"
            )}
          >
            <span className="text-2xl">{t.icon}</span>
            <span className="text-sm font-medium">{t.label}</span>
          </button>
        ))}
      </div>
      <div className="space-y-2 mt-4">
        <Label>Target work hours per day</Label>
        <Input
          type="number"
          value={workHours}
          onChange={(e) => setWorkHours(Number(e.target.value))}
          min={1}
          max={16}
          step={0.5}
        />
      </div>
    </div>,

    // Step 1: Sleep & Wellness
    <div key="sleep" className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Moon className="h-5 w-5 text-primary" />
        <h3 className="font-semibold">Sleep & Wellness</h3>
      </div>
      <div className="space-y-2">
        <Label>Target sleep hours</Label>
        <Input
          type="number"
          value={sleepTarget}
          onChange={(e) => setSleepTarget(Number(e.target.value))}
          min={4}
          max={12}
          step={0.5}
        />
        <p className="text-xs text-muted-foreground">
          Recommended: 7-9 hours for optimal cognitive performance
        </p>
      </div>
    </div>,

    // Step 2: Primary goal
    <div key="goal" className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Target className="h-5 w-5 text-primary" />
        <h3 className="font-semibold">What&apos;s your primary goal?</h3>
      </div>
      <div className="space-y-2">
        {goals.map((g) => (
          <button
            key={g}
            onClick={() => setPrimaryGoal(g)}
            className={cn(
              "w-full text-left px-4 py-3 rounded-lg border transition-all duration-200",
              primaryGoal === g
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border hover:border-border/80 text-muted-foreground"
            )}
          >
            {g}
          </button>
        ))}
      </div>
    </div>,

    // Step 3: Experience level
    <div key="exp" className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <BarChart className="h-5 w-5 text-primary" />
        <h3 className="font-semibold">Your experience level</h3>
      </div>
      <div className="space-y-3">
        {levels.map((l) => (
          <button
            key={l.value}
            onClick={() => setExperience(l.value)}
            className={cn(
              "w-full text-left px-4 py-3 rounded-lg border transition-all duration-200",
              experience === l.value
                ? "border-primary bg-primary/5"
                : "border-border hover:border-border/80"
            )}
          >
            <div className="font-medium text-sm">{l.label}</div>
            <div className="text-xs text-muted-foreground">{l.desc}</div>
          </button>
        ))}
      </div>
    </div>,
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <Card className="w-full max-w-lg relative glass border-border/50">
        <CardHeader className="text-center space-y-2">
          <div className="flex items-center justify-center mx-auto w-12 h-12 rounded-xl bg-primary/10 mb-2">
            <Zap className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Setup your profile</CardTitle>
          <CardDescription>Step {step + 1} of {steps.length}</CardDescription>
          {/* Progress dots */}
          <div className="flex items-center justify-center gap-2 pt-2">
            {steps.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === step ? "w-8 bg-primary" : i < step ? "w-4 bg-primary/50" : "w-4 bg-border"
                )}
              />
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="animate-fade-in">{steps[step]}</div>

          <div className="flex gap-3">
            {step > 0 && (
              <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
                Back
              </Button>
            )}
            {step < steps.length - 1 ? (
              <Button onClick={() => setStep(step + 1)} className="flex-1">
                Continue <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={handleComplete} className="flex-1" disabled={loading}>
                {loading ? "Setting up..." : "Get Started"} <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
