"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, SignInButton } from "@clerk/nextjs";
import { useTranslations } from "next-intl";

interface UserProfile {
  id?: string;
  clerk_user_id?: string;
  full_name?: string;
  email?: string;
  age?: number;
  gender?: string;
  has_adrd?: boolean;
  diagnosis_type?: string;
  diagnosed_date?: string;
  current_medications?: string[];
  is_caregiver?: boolean;
  relationship_to_patient?: string;
  preferred_language?: string;
  location?: {
    city?: string;
    state?: string;
    country?: string;
  };
  mobility_status?: string;
  travel_radius_miles?: number;
}

export default function PersonalizationPage() {
  const t = useTranslations("personalization");
  const tc = useTranslations("common");
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 表单状态
  const [formData, setFormData] = useState<UserProfile>({
    full_name: "",
    email: "",
    age: undefined,
    gender: "",
    has_adrd: false,
    diagnosis_type: "",
    diagnosed_date: "",
    current_medications: [],
    is_caregiver: false,
    relationship_to_patient: "",
    preferred_language: "en",
    location: {},
    mobility_status: "",
    travel_radius_miles: undefined,
  });

  useEffect(() => {
    if (isLoaded && !user) {
      setLoading(false);
    }
  }, [isLoaded, user]);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      const response = await fetch("/api/profile");
      const data = await response.json();
      
      if (data.profile) {
        setProfile(data.profile);
        setFormData({
          ...data.profile,
          current_medications: data.profile.current_medications || [],
        });
      } else {
        // 用户还没有 profile，使用 Clerk 的数据预填充
        setFormData((prev) => ({
          ...prev,
          full_name: user?.fullName || "",
          email: user?.emailAddresses?.[0]?.emailAddress || "",
        }));
      }
    } catch (error) {
      console.error("Error loading profile:", error);
      setMessage({ type: "error", text: t("loadFailed") });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setProfile(data.profile);
        setMessage({ type: "success", text: t("updateSuccess") });
      } else {
        setMessage({ type: "error", text: data.error || t("updateFailed") });
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage({ type: "error", text: t("updateError") });
    } finally {
      setSaving(false);
    }
  };

  const handleClearProfile = async () => {
    if (!confirm(t("clearConfirm"))) {
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch("/api/profile", {
        method: "DELETE",
      });

      if (response.ok) {
        setProfile(null);
        setFormData({
          full_name: user?.fullName || "",
          email: user?.emailAddresses?.[0]?.emailAddress || "",
          age: undefined,
          gender: "",
          has_adrd: false,
          diagnosis_type: "",
          diagnosed_date: "",
          current_medications: [],
          is_caregiver: false,
          relationship_to_patient: "",
          preferred_language: "en",
          location: {},
          mobility_status: "",
          travel_radius_miles: undefined,
        });
        setMessage({ type: "success", text: t("clearSuccess") });
      } else {
        const data = await response.json();
        setMessage({ type: "error", text: data.error || t("clearFailed") });
      }
    } catch (error) {
      console.error("Error clearing profile:", error);
      setMessage({ type: "error", text: t("clearError") });
    } finally {
      setSaving(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg text-slate-600 dark:text-slate-400">{tc("loading")}</div>
      </div>
    );
  }

  if (!user) {
    return (
        <div className="flex h-full items-center justify-center p-4">
             <div className="w-full max-w-md p-8 rounded-2xl bg-white/80 backdrop-blur-xl border border-slate-200 shadow-xl dark:bg-slate-900/80 dark:border-slate-800 text-center">
                <div className="mb-6 flex justify-center">
                    <div className="p-4 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-8 h-8">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                        </svg>
                    </div>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">{t("signInRequired")}</h2>
                <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">{t("signInPrompt")}</p>
                <SignInButton mode="modal">
                    <button className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all shadow-lg shadow-blue-600/20">
                        {t("signIn")}
                    </button>
                </SignInButton>
             </div>
        </div>
    );
  }

  return (
    <div className="h-full w-full overflow-y-auto custom-scrollbar scroll-mask">
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl bg-white/50 backdrop-blur-xl border border-slate-200/50 shadow-sm dark:bg-slate-900/50 dark:border-slate-800/50 p-6 sm:p-8">
          <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            {t("title")}
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            {t("subtitle")}
          </p>
        </div>

        {message && (
          <div
            className={`mb-6 rounded-lg p-4 ${
              message.type === "success"
                ? "bg-green-50 text-green-800 dark:bg-green-900/20 dark:text-green-300"
                : "bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300"
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="border-b border-slate-200/50 dark:border-slate-700/50 pb-8">
            <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
              {t("basicInfo")}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("fullName")}
                </label>
                <input
                  type="text"
                  value={formData.full_name || ""}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("email")}
                </label>
                <input
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("age")}
                </label>
                <input
                  type="number"
                  value={formData.age || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, age: e.target.value ? parseInt(e.target.value) : undefined })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("gender")}
                </label>
                <select
                  value={formData.gender || ""}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                >
                  <option value="">{t("select")}</option>
                  <option value="male">{t("male")}</option>
                  <option value="female">{t("female")}</option>
                  <option value="other">{t("other")}</option>
                  <option value="prefer_not_to_say">{t("preferNotToSay")}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Health Information */}
          <div className="border-b border-slate-200/50 dark:border-slate-700/50 pb-8">
            <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
              {t("healthInfo")}
            </h2>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.has_adrd || false}
                  onChange={(e) => setFormData({ ...formData, has_adrd: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="ml-2 text-sm text-slate-700 dark:text-slate-300">
                  {t("hasAdrd")}
                </label>
              </div>

              {formData.has_adrd && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t("diagnosisType")}
                    </label>
                    <input
                      type="text"
                      value={formData.diagnosis_type || ""}
                      onChange={(e) => setFormData({ ...formData, diagnosis_type: e.target.value })}
                      placeholder={t("diagnosisPlaceholder")}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      {t("diagnosedDate")}
                    </label>
                    <input
                      type="date"
                      value={formData.diagnosed_date || ""}
                      onChange={(e) => setFormData({ ...formData, diagnosed_date: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_caregiver || false}
                  onChange={(e) => setFormData({ ...formData, is_caregiver: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <label className="ml-2 text-sm text-slate-700 dark:text-slate-300">
                  {t("isCaregiver")}
                </label>
              </div>

              {formData.is_caregiver && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    {t("relationshipToPatient")}
                  </label>
                  <input
                    type="text"
                    value={formData.relationship_to_patient || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, relationship_to_patient: e.target.value })
                    }
                    placeholder={t("relationshipPlaceholder")}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Location & Preferences */}
          <div className="pb-4">
            <h2 className="mb-4 text-xl font-semibold text-slate-900 dark:text-white">
              {t("locationPrefs")}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("city")}
                </label>
                <input
                  type="text"
                  value={formData.location?.city || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      location: { ...formData.location, city: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("state")}
                </label>
                <input
                  type="text"
                  value={formData.location?.state || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      location: { ...formData.location, state: e.target.value },
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("mobilityStatus")}
                </label>
                <select
                  value={formData.mobility_status || ""}
                  onChange={(e) => setFormData({ ...formData, mobility_status: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                >
                  <option value="">{t("select")}</option>
                  <option value="mobile">{t("mobile")}</option>
                  <option value="limited">{t("limited")}</option>
                  <option value="homebound">{t("homebound")}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  {t("travelRadius")}
                </label>
                <input
                  type="number"
                  value={formData.travel_radius_miles || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      travel_radius_miles: e.target.value ? parseInt(e.target.value) : undefined,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-500 focus:ring-blue-500 bg-white/50 dark:border-slate-600 dark:bg-slate-900/50 dark:text-white dark:focus:border-blue-400 dark:focus:ring-blue-400"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={handleClearProfile}
              disabled={saving || !profile}
              className="rounded-lg border-2 border-red-600 px-6 py-2 font-medium text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500 dark:text-red-500 dark:hover:bg-red-500"
            >
              {t("clearAllData")}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2 font-medium text-white transition hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? t("saving") : t("saveChanges")}
            </button>
          </div>
        </form>
      </div>
    </div>
    </div>
  );
}
