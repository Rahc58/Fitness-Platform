// src/app/profile/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Users,
  Clock,
  Save,
  CheckCircle,
  History,
  Flame,
  Edit3,
  Search,
  LogOut
} from "lucide-react";
import AppNavbar from "@/components/layout/AppNavbar";
import {
  clearStoredUserProfile,
  getStoredUserProfile,
  getStoredWorkoutHistory
} from "@/lib/userStore";
import { UserProfile, WorkoutHistoryItem } from "@/types/user";
import {
  fetchAllUsers,
  fetchCurrentUser,
  fetchWorkoutHistory,
  updateCurrentUser
} from "@/lib/auth-client";
import { ApiError, clearAccessToken } from "@/lib/api-client";

export default function UserProfilePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile>(() => getStoredUserProfile());
  const [history, setHistory] = useState<WorkoutHistoryItem[]>(() => getStoredWorkoutHistory());
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [usersLoading, setUsersLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "history" | "users">("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [requestError, setRequestError] = useState("");

  // Form State
  const [userId, setUserId] = useState(profile.userId);
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [height, setHeight] = useState(profile.heightCm);
  const [weight, setWeight] = useState(profile.weightKg);
  const [dailyMinutes, setDailyMinutes] = useState(profile.dailyWorkoutMinutes);
  const [slot, setSlot] = useState(profile.preferredWorkoutSlot);
  const [fitnessGoal, setFitnessGoal] = useState(profile.fitnessGoal);

  useEffect(() => {
    let cancelled = false;
    const loadProfile = async (): Promise<void> => {
      try {
        const [currentUser, workouts] = await Promise.all([
          fetchCurrentUser(),
          fetchWorkoutHistory().catch(() => getStoredWorkoutHistory()),
        ]);
        if (cancelled) return;
        setProfile(currentUser);
        setHistory(workouts);
        setUserId(currentUser.userId);
        setFullName(currentUser.fullName);
        setEmail(currentUser.email);
        setHeight(currentUser.heightCm || 175);
        setWeight(currentUser.weightKg || 70);
        setDailyMinutes(currentUser.dailyWorkoutMinutes || 105);
        setSlot(currentUser.preferredWorkoutSlot || "");
        setFitnessGoal(currentUser.fitnessGoal || "general_fitness");
      } catch (error: unknown) {
        if (cancelled) return;
        setRequestError(
          error instanceof ApiError
            ? error.message
            : "Unable to load your saved profile from the backend.",
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  const loadAllUsers = async (search = userSearch) => {
    setUsersLoading(true);
    setRequestError("");
    try {
      const users = await fetchAllUsers(search);
      setAllUsers(users);
    } catch (error) {
      setRequestError(
        error instanceof ApiError
          ? error.message
          : "Unable to load users list from the backend.",
      );
    } finally {
      setUsersLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setRequestError("");
    setSaveSuccess(false);
    setIsSaving(true);
    try {
      const updated = await updateCurrentUser({
        userId,
        fullName,
        email,
        heightCm: Number(height),
        weightKg: Number(weight),
        dailyWorkoutMinutes: Number(dailyMinutes),
        ...(slot.trim() ? { preferredWorkoutSlot: slot.trim() } : {}),
        ...(fitnessGoal.trim() ? { fitnessGoal: fitnessGoal.trim() } : {}),
      });
      setProfile(updated);
      setUserId(updated.userId);
      setFullName(updated.fullName);
      setEmail(updated.email);
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (error) {
      setRequestError(
        error instanceof ApiError
          ? error.message
          : "Unable to save your profile. Check your connection and try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = (): void => {
    clearAccessToken();
    clearStoredUserProfile();
    router.replace("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col">
        <AppNavbar />
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 animate-pulse">
          <div className="h-32 bg-[var(--bg-card)] rounded-3xl" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col transition-colors duration-200">
      <AppNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* User Card Header */}
        <section className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[var(--accent)] to-indigo-600 flex items-center justify-center text-3xl font-black text-slate-950 shadow-md">
              {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">{profile.fullName}</h1>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
                  @{profile.userId}
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{profile.email} • Member since 2026</p>
              <div className="flex items-center gap-3 pt-1 text-xs text-[var(--text-muted)] font-mono">
                <span className="flex items-center gap-1 text-amber-500">
                  <Flame className="w-3.5 h-3.5" /> {profile.streakDays} Day Streak
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-[var(--accent)]">
                  <Clock className="w-3.5 h-3.5" /> {profile.dailyWorkoutMinutes} Min/Day
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex gap-2 bg-[var(--bg-card-subtle)] p-1.5 rounded-2xl border border-[var(--border-subtle)]">
              <button
                onClick={() => setActiveTab("profile")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "profile"
                    ? "bg-[var(--accent)] text-slate-950 shadow"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Profile Details
              </button>
              <button
                onClick={() => setActiveTab("history")}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === "history"
                    ? "bg-[var(--accent)] text-slate-950 shadow"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                <History className="w-3.5 h-3.5" />
                Workout History
              </button>
              {profile.role === "admin" && (
                <button
                  onClick={() => {
                    setActiveTab("users");
                    void loadAllUsers();
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === "users"
                      ? "bg-[var(--accent)] text-slate-950 shadow"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  All Users
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-bold text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </section>

        {/* Tab 1: Profile Details & Editing */}
        {activeTab === "profile" && (
          <div className="rounded-3xl p-6 sm:p-8 bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <User className="w-5 h-5 text-[var(--accent)]" />
                  User Biometrics & Regimen Profile
                </h2>
                <p className="text-xs text-[var(--text-muted)]">Manage your parameters and daily workout commitment.</p>
              </div>

              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-card-subtle)] hover:bg-[var(--border-subtle)] text-xs font-bold text-[var(--accent)] flex items-center gap-1.5 transition-colors cursor-pointer border border-[var(--border-subtle)]"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit Profile
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-card-subtle)] hover:bg-[var(--border-subtle)] text-xs text-[var(--text-muted)] cursor-pointer border border-[var(--border-subtle)]"
                >
                  Cancel
                </button>
              )}
            </div>

            {saveSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Profile parameters updated successfully!
              </div>
            )}

            {requestError && (
              <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                {requestError}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-xs font-mono text-[var(--text-muted)] block mb-1.5">User ID</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={userId}
                    onChange={(e) => setUserId(e.target.value.toLowerCase().replace(/\s+/g, ""))}
                    className="w-full bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] focus:border-[var(--accent)] text-xs rounded-xl p-3 text-[var(--text-primary)] disabled:opacity-60 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-mono text-[var(--text-muted)] block mb-1.5">Full Name</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] focus:border-[var(--accent)] text-xs rounded-xl p-3 text-[var(--text-primary)] disabled:opacity-60 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-[var(--text-muted)] block mb-1.5">Email Address</label>
                  <input
                    type="email"
                    disabled={!isEditing}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] focus:border-[var(--accent)] text-xs rounded-xl p-3 text-[var(--text-primary)] disabled:opacity-60 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-[var(--text-muted)] block mb-1.5">Gender</label>
                  <input
                    type="text"
                    disabled
                    value={profile.gender ? profile.gender.toUpperCase() : "MALE"}
                    className="w-full bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] text-xs rounded-xl p-3 text-[var(--text-muted)] opacity-60 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-[var(--text-muted)] block mb-1.5">Height (cm)</label>
                  <input
                    type="number"
                    disabled={!isEditing}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="w-full bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] focus:border-[var(--accent)] text-xs rounded-xl p-3 text-[var(--text-primary)] disabled:opacity-60 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-[var(--text-muted)] block mb-1.5">Weight (kg)</label>
                  <input
                    type="number"
                    disabled={!isEditing}
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] focus:border-[var(--accent)] text-xs rounded-xl p-3 text-[var(--text-primary)] disabled:opacity-60 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-mono text-[var(--text-muted)] block mb-1.5">Daily Goal (90-150 Min)</label>
                  <input
                    type="number"
                    min="90"
                    max="150"
                    disabled={!isEditing}
                    value={dailyMinutes}
                    onChange={(e) => setDailyMinutes(Number(e.target.value))}
                    className="w-full bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] focus:border-[var(--accent)] text-xs rounded-xl p-3 text-[var(--text-primary)] disabled:opacity-60 outline-none"
                  />
                </div>
              </div>

              {isEditing && (
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-3 rounded-xl bg-[var(--accent)] hover:opacity-90 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-60 disabled:cursor-wait"
                >
                  <Save className="w-4 h-4" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              )}
            </form>
          </div>
        )}

        {/* Tab 2: Workout History */}
        {activeTab === "history" && (
          <div className="rounded-3xl p-6 sm:p-8 bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-6 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <History className="w-5 h-5 text-[var(--accent)]" />
                Verified Workout Session Logs
              </h2>
              <p className="text-xs text-[var(--text-muted)]">All sessions tracked with AI angle analysis and completed reps.</p>
            </div>

            <div className="space-y-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">{item.exerciseName}</h3>
                    <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">{item.date} • {item.durationMinutes} Minutes</p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono">
                    <div className="text-center">
                      <span className="text-[var(--text-muted)] block text-[10px]">REPS</span>
                      <span className="font-bold text-[var(--text-primary)]">{item.repsCompleted}</span>
                    </div>

                    <div className="text-center">
                      <span className="text-[var(--text-muted)] block text-[10px]">ACCURACY</span>
                      <span className="font-bold text-[var(--accent)]">{item.accuracyScore}%</span>
                    </div>

                    <div className="text-center">
                      <span className="text-[var(--text-muted)] block text-[10px]">BURNED</span>
                      <span className="font-bold text-amber-500">{item.caloriesBurned} kcal</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: All Registered Users (Admin Only) */}
        {activeTab === "users" && profile.role === "admin" && (
          <div className="rounded-3xl p-6 sm:p-8 bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[var(--accent)]" />
                  Registered Users Directory
                </h2>
                <p className="text-xs text-[var(--text-muted)]">All user accounts stored in MongoDB.</p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void loadAllUsers(userSearch);
                }}
                className="flex gap-2"
              >
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Search name, email, or @id"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] focus:border-[var(--accent)] text-xs rounded-xl pl-8 pr-3 py-2 text-[var(--text-primary)] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl bg-[var(--accent)] text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Search
                </button>
              </form>
            </div>

            {requestError && (
              <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                {requestError}
              </div>
            )}

            {usersLoading ? (
              <div className="text-xs font-mono text-[var(--text-muted)]">Loading users from MongoDB...</div>
            ) : allUsers.length === 0 ? (
              <div className="text-xs text-[var(--text-muted)]">No registered users found.</div>
            ) : (
              <div className="space-y-3">
                {allUsers.map((u) => (
                  <div
                    key={u.userId}
                    className="p-4 rounded-2xl bg-[var(--bg-card-subtle)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[var(--text-primary)]">{u.fullName}</span>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[var(--accent)]/10 text-[var(--accent)]">
                          @{u.userId}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {u.email} • {u.gender || "unspecified"} • DOB: {u.dob || "N/A"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                      <div>
                        <span className="text-[var(--text-muted)] block text-[10px]">GOAL</span>
                        <span className="text-[var(--accent)] uppercase">{u.fitnessGoal}</span>
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)] block text-[10px]">DAILY TARGET</span>
                        <span className="text-[var(--text-primary)] font-bold">{u.dailyWorkoutMinutes} min</span>
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)] block text-[10px]">STREAK</span>
                        <span className="text-amber-500 font-bold">{u.streakDays}d</span>
                      </div>
                      <div>
                        <span className="text-[var(--text-muted)] block text-[10px]">BURNED</span>
                        <span className="text-emerald-400 font-bold">{u.totalCaloriesBurned} kcal</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
