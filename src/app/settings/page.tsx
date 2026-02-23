"use client";

import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Save, User, Bell, Clock, Shield, Check, KeyRound } from "lucide-react";

export default function SettingsPage() {
  const { user, setUser } = useStore();
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: "", new: "", confirm: "" });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    timezone: "UTC",
    work_type: "",
    work_hours_target: 8,
    sleep_target: 7.5,
    daily_reminder_time: "21:00",
    weekly_report_enabled: true,
    notification_enabled: true,
  });

  useEffect(() => {
    if (user) {
      setForm({
        full_name: user.full_name || "",
        timezone: user.timezone || "UTC",
        work_type: user.work_type || "",
        work_hours_target: user.work_hours_target || 8,
        sleep_target: user.sleep_target || 7.5,
        daily_reminder_time: user.daily_reminder_time || "21:00",
        weekly_report_enabled: user.weekly_report_enabled ?? true,
        notification_enabled: user.notification_enabled ?? true,
      });
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateMe(form);
      setUser(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordMessage(null);
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordMessage({ type: "error", text: "New passwords do not match." });
      return;
    }
    if (passwordForm.new.length < 6) {
      setPasswordMessage({ type: "error", text: "New password must be at least 6 characters." });
      return;
    }
    setPasswordSaving(true);
    try {
      await api.changePassword(passwordForm.current, passwordForm.new);
      setPasswordMessage({ type: "success", text: "Password updated successfully." });
      setPasswordForm({ current: "", new: "", confirm: "" });
    } catch (err: any) {
      setPasswordMessage({ type: "error", text: err.message || "Failed to update password." });
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground mt-1">Manage your profile and preferences</p>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saved ? (
              <><Check className="mr-2 h-4 w-4 text-emerald-400" /> Saved</>
            ) : saving ? "Saving..." : (
              <><Save className="mr-2 h-4 w-4" /> Save Changes</>
            )}
          </Button>
        </div>

        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4 text-primary" /> Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={user?.email || ""} disabled className="opacity-60" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Timezone</Label>
                <Input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} placeholder="UTC" />
              </div>
              <div className="space-y-2">
                <Label>Work Type</Label>
                <div className="flex gap-2">
                  {["remote", "office", "hybrid", "freelance"].map((t) => (
                    <button key={t} onClick={() => setForm({ ...form, work_type: t })}
                      className={cn("px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize",
                        form.work_type === t ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-border/80")}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Targets */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" /> Targets
            </CardTitle>
            <CardDescription>Your daily goals used for scoring calculations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Work Hours Target</Label>
                <Input type="number" value={form.work_hours_target}
                  onChange={(e) => setForm({ ...form, work_hours_target: Number(e.target.value) })} min={1} max={16} step={0.5} />
              </div>
              <div className="space-y-2">
                <Label>Sleep Target (hours)</Label>
                <Input type="number" value={form.sleep_target}
                  onChange={(e) => setForm({ ...form, sleep_target: Number(e.target.value) })} min={4} max={12} step={0.5} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" /> Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Daily Reminders</p>
                <p className="text-xs text-muted-foreground">Get reminded to complete your check-in</p>
              </div>
              <button
                onClick={() => setForm({ ...form, notification_enabled: !form.notification_enabled })}
                className={cn("w-11 h-6 rounded-full transition-all duration-200 relative",
                  form.notification_enabled ? "bg-primary" : "bg-secondary")}>
                <div className={cn("absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all duration-200",
                  form.notification_enabled ? "left-[22px]" : "left-0.5")} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Weekly Reports</p>
                <p className="text-xs text-muted-foreground">Receive weekly performance summaries</p>
              </div>
              <button
                onClick={() => setForm({ ...form, weekly_report_enabled: !form.weekly_report_enabled })}
                className={cn("w-11 h-6 rounded-full transition-all duration-200 relative",
                  form.weekly_report_enabled ? "bg-primary" : "bg-secondary")}>
                <div className={cn("absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all duration-200",
                  form.weekly_report_enabled ? "left-[22px]" : "left-0.5")} />
              </button>
            </div>

            <div className="space-y-2">
              <Label>Reminder Time</Label>
              <Input type="time" value={form.daily_reminder_time}
                onChange={(e) => setForm({ ...form, daily_reminder_time: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        {/* Change password */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-primary" /> Change Password
            </CardTitle>
            <CardDescription>Update your account password</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {passwordMessage && (
              <div className={passwordMessage.type === "success" ? "p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm" : "p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"}>
                {passwordMessage.text}
              </div>
            )}
            <div className="space-y-2">
              <Label>Current password</Label>
              <Input type="password" placeholder="••••••••" value={passwordForm.current} onChange={(e) => setPasswordForm((p) => ({ ...p, current: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>New password</Label>
              <Input type="password" placeholder="••••••••" value={passwordForm.new} onChange={(e) => setPasswordForm((p) => ({ ...p, new: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>Confirm new password</Label>
              <Input type="password" placeholder="••••••••" value={passwordForm.confirm} onChange={(e) => setPasswordForm((p) => ({ ...p, confirm: e.target.value }))} />
            </div>
            <Button onClick={handleChangePassword} disabled={passwordSaving}>
              {passwordSaving ? "Updating..." : "Update Password"}
            </Button>
          </CardContent>
        </Card>

        {/* Account */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" /> Account
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Account Status</p>
                <p className="text-xs text-muted-foreground">Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}</p>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <div>
                <p className="text-sm font-medium text-destructive">Danger Zone</p>
                <p className="text-xs text-muted-foreground">Permanently delete your account and all data</p>
              </div>
              <Button variant="destructive" size="sm" disabled>Delete Account</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
