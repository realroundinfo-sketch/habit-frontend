"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Plus, Target, X, Trophy, TrendingUp, Trash2 } from "lucide-react";

const goalCategories = ["output", "habit", "time", "learning", "health"];

export default function GoalsPage() {
  const [goals, setGoals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [progressInput, setProgressInput] = useState<Record<string, number>>({});
  const [newGoal, setNewGoal] = useState({
    title: "", description: "", category: "output", metric: "tasks",
    target_value: 10, unit: "units", priority_weight: 1.0,
    start_date: new Date().toISOString().split("T")[0], deadline: "",
  });

  useEffect(() => { loadGoals(); }, []);

  const loadGoals = async () => {
    try { const data = await api.getGoals(); setGoals(data); }
    catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const createGoal = async () => {
    if (!newGoal.title.trim()) return;
    try {
      await api.createGoal({
        ...newGoal,
        target_value: Number(newGoal.target_value),
        priority_weight: Number(newGoal.priority_weight),
        deadline: newGoal.deadline || undefined,
      });
      setShowCreate(false);
      setNewGoal({ title: "", description: "", category: "output", metric: "tasks", target_value: 10, unit: "units", priority_weight: 1.0, start_date: new Date().toISOString().split("T")[0], deadline: "" });
      loadGoals();
    } catch (err) { console.error(err); }
  };

  const addProgress = async (goalId: string) => {
    const value = progressInput[goalId] || 0;
    if (value <= 0) return;
    try {
      await api.addGoalProgress(goalId, value);
      setProgressInput({ ...progressInput, [goalId]: 0 });
      loadGoals();
    } catch (err) { console.error(err); }
  };

  const deleteGoal = async (goalId: string) => {
    try { await api.deleteGoal(goalId); loadGoals(); }
    catch (err) { console.error(err); }
  };

  const activeGoals = goals.filter((g) => g.status === "active");
  const completedGoals = goals.filter((g) => g.status === "completed");

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Goals</h1>
            <p className="text-muted-foreground mt-1">Track weighted performance goals</p>
          </div>
          <Button onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? <X className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
            {showCreate ? "Cancel" : "New Goal"}
          </Button>
        </div>

        {/* Create Form */}
        {showCreate && (
          <Card className="animate-fade-in border-primary/20">
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Goal Title</Label>
                  <Input value={newGoal.title} onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })} placeholder="e.g., Complete 100 deep work hours" />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <div className="flex flex-wrap gap-2">
                    {goalCategories.map((c) => (
                      <button key={c} onClick={() => setNewGoal({ ...newGoal, category: c })}
                        className={cn("px-3 py-1 rounded-full text-xs font-medium border transition-all capitalize", newGoal.category === c ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground")}>{c}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Target Value</Label>
                  <Input type="number" value={newGoal.target_value} onChange={(e) => setNewGoal({ ...newGoal, target_value: Number(e.target.value) })} />
                </div>
                <div className="space-y-2">
                  <Label>Unit</Label>
                  <Input value={newGoal.unit} onChange={(e) => setNewGoal({ ...newGoal, unit: e.target.value })} placeholder="hours, tasks..." />
                </div>
                <div className="space-y-2">
                  <Label>Priority (0.1-3.0)</Label>
                  <Input type="number" value={newGoal.priority_weight} onChange={(e) => setNewGoal({ ...newGoal, priority_weight: Number(e.target.value) })} step={0.1} min={0.1} max={3} />
                </div>
                <div className="space-y-2">
                  <Label>Deadline</Label>
                  <Input type="date" value={newGoal.deadline} onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })} />
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={createGoal}>Create Goal</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="active">
          <TabsList>
            <TabsTrigger value="active">Active ({activeGoals.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedGoals.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4 mt-4">
            {activeGoals.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="p-4 rounded-xl bg-primary/10"><Target className="h-8 w-8 text-primary" /></div>
                  <h3 className="text-xl font-semibold">No active goals</h3>
                  <p className="text-muted-foreground">Set your first goal to start tracking progress.</p>
                </div>
              </Card>
            ) : (
              <div className="space-y-4">
                {activeGoals.map((goal) => (
                  <Card key={goal.id} className="group hover:border-border/60 transition-all">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{goal.title}</h3>
                            <Badge variant="secondary" className="capitalize text-[10px]">{goal.category}</Badge>
                            {goal.priority_weight > 1.5 && <Badge variant="warning" className="text-[10px]">High Priority</Badge>}
                          </div>
                          {goal.description && <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>}
                        </div>
                        <button onClick={() => deleteGoal(goal.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-destructive/10 transition-all">
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 mb-3">
                        <div className="flex-1">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">{goal.current_value} / {goal.target_value} {goal.unit}</span>
                            <span className="font-medium">{goal.progress_percentage?.toFixed(0)}%</span>
                          </div>
                          <Progress value={goal.progress_percentage} indicatorClassName={goal.progress_percentage >= 80 ? "bg-emerald-500" : goal.progress_percentage >= 50 ? "bg-blue-500" : "bg-primary"} />
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Input type="number" placeholder="Add progress" className="max-w-[140px] h-8 text-sm"
                          value={progressInput[goal.id] || ""} onChange={(e) => setProgressInput({ ...progressInput, [goal.id]: Number(e.target.value) })} />
                        <Button size="sm" variant="secondary" onClick={() => addProgress(goal.id)}>
                          <Plus className="mr-1 h-3 w-3" /> Add
                        </Button>
                        {goal.success_probability && (
                          <span className="text-xs text-muted-foreground ml-auto">
                            <TrendingUp className="h-3 w-3 inline mr-1" />
                            {goal.success_probability?.toFixed(0)}% likely to complete
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4 mt-4">
            {completedGoals.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No completed goals yet. Keep pushing!</p>
              </Card>
            ) : (
              completedGoals.map((goal) => (
                <Card key={goal.id} className="border-emerald-500/20 bg-emerald-500/5">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3">
                      <Trophy className="h-5 w-5 text-emerald-400" />
                      <div>
                        <h3 className="font-semibold">{goal.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {goal.target_value} {goal.unit} completed
                        </p>
                      </div>
                      <Badge variant="success" className="ml-auto">Completed</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
