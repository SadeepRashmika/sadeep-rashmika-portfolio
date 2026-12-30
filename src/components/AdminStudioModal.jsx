import React, { useEffect, useState } from "react";
import {
  Award,
  BarChart3,
  Check,
  FileText,
  FolderGit2,
  ImagePlus,
  Inbox,
  Lock,
  LogOut,
  Mail,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";

const EMPTY_PROJECT = {
  id: "",
  title: "",
  category: "Full-Stack Web Application",
  status: "Completed",
  year: "2026",
  role: "Full-Stack Developer",
  summary: "",
  stackText: "React, Node.js, MySQL",
  highlightsText: "",
  githubUrl: "",
  demoUrl: "",
  videoUrl: "",
  images: [],
};

const EMPTY_CERT = {
  id: "",
  title: "",
  issuer: "",
  date: "2026",
  type: "Online Certification",
  credentialId: "",
  verifyUrl: "",
  description: "",
  skillsText: "",
  image: "",
};

const EMPTY_ACTIVITY = {
  title: "",
  org: "Rajarata University of Sri Lanka",
  period: "2026",
  description: "",
  image: "",
};

export default function AdminStudioModal({
  open,
  onClose,
  portfolio,
  backendOnline,
  storageMode = "local-json",
  onRefresh,
}) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem("sr_admin_token") || "";
    } catch {
      return "";
    }
  });
  const [pin, setPin] = useState("");
  const [authError, setAuthError] = useState("");
  const [tab, setTab] = useState("projects");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
  const [certForm, setCertForm] = useState(EMPTY_CERT);
  const [activityForm, setActivityForm] = useState(EMPTY_ACTIVITY);
  const [cvUrl, setCvUrl] = useState(portfolio?.profile?.cvUrl || "/Sadeep-Rashmika-CV.pdf");
  const [githubUrl, setGithubUrl] = useState(portfolio?.profile?.githubUrl || "");
  const [analytics, setAnalytics] = useState({
    pageViews: 0,
    cvDownloads: 0,
    projectViews: {},
    recentEvents: [],
  });
  const [mailCfg, setMailCfg] = useState({
    smtpUser: "",
    smtpPass: "",
    notifyEmail: portfolio?.profile?.email || "sadeeprashmika252@gmail.com",
    configured: false,
  });
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (portfolio?.profile) {
      setCvUrl(portfolio.profile.cvUrl || "/Sadeep-Rashmika-CV.pdf");
      setGithubUrl(portfolio.profile.githubUrl || "");
    }
  }, [portfolio?.profile]);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 3200);
  };

  const loadAdminData = async (activeToken) => {
    if (!activeToken) return;
    try {
      const headers = { Authorization: `Bearer ${activeToken}` };
      const [msgRes, anaRes, mailRes] = await Promise.all([
        fetch("/api/messages", { headers }),
        fetch("/api/analytics", { headers }),
        fetch("/api/settings/email", { headers }),
      ]);
      if (msgRes.status === 401) {
        setToken("");
        localStorage.removeItem("sr_admin_token");
        return;
      }
      if (msgRes.ok) {
        const data = await msgRes.json();
        setMessages(data.messages || []);
      }
      if (anaRes.ok) {
        const aData = await anaRes.json();
        if (aData.analytics) setAnalytics(aData.analytics);
      }
      if (mailRes.ok) {
        const mData = await mailRes.json();
        setMailCfg((prev) => ({
          ...prev,
          smtpUser: mData.smtpUser || "",
          notifyEmail: mData.notifyEmail || prev.notifyEmail,
          configured: Boolean(mData.configured),
        }));
      }
    } catch {
      // backend offline
    }
  };

  useEffect(() => {
    if (open && token && backendOnline) {
      loadAdminData(token);
    }
  }, [open, token, backendOnline]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid PIN");
      } else {
        setToken(data.token);
        localStorage.setItem("sr_admin_token", data.token);
        setPin("");
        loadAdminData(data.token);
      }
    } catch {
      setAuthError("Backend server unreachable. Run npm run dev:full first.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    setToken("");
    localStorage.removeItem("sr_admin_token");
  };

  const uploadFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return [];
    const formData = new FormData();
    Array.from(fileList).forEach((f) => formData.append("files", f));
    setBusy(true);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice(data.error || "Upload failed");
        return [];
      }
      return (data.files || []).map((f) => f.url);
    } catch {
      showNotice("Image upload failed — ensure backend is running.");
      return [];
    } finally {
      setBusy(false);
    }
  };

  const saveProject = async (e) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      title: projectForm.title,
      category: projectForm.category,
      status: projectForm.status,
      year: projectForm.year,
      role: projectForm.role,
      summary: projectForm.summary,
      stack: projectForm.stackText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      highlights: projectForm.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      githubUrl: projectForm.githubUrl,
      demoUrl: projectForm.demoUrl,
      videoUrl: projectForm.videoUrl,
      images: projectForm.images,
    };

    try {
      const isEdit = Boolean(projectForm.id);
      const res = await fetch(
        isEdit ? `/api/projects/${projectForm.id}` : "/api/projects",
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok) {
        setProjectForm(EMPTY_PROJECT);
        await onRefresh();
        showNotice(isEdit ? "Project updated!" : "New project published!");
      } else {
        const data = await res.json();
        showNotice(data.error || "Failed to save project");
      }
    } finally {
      setBusy(false);
    }
  };

  const deleteProject = async (id) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await onRefresh();
        showNotice("Project removed.");
      }
    } finally {
      setBusy(false);
    }
  };

  const saveCert = async (e) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      title: certForm.title,
      issuer: certForm.issuer,
      date: certForm.date,
      type: certForm.type,
      credentialId: certForm.credentialId,
      verifyUrl: certForm.verifyUrl,
      description: certForm.description,
      skills: certForm.skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      image: certForm.image,
    };

    try {
      const isEdit = Boolean(certForm.id);
      const res = await fetch(
        isEdit ? `/api/certifications/${certForm.id}` : "/api/certifications",
        {
          method: isEdit ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );
      if (res.ok) {
        setCertForm(EMPTY_CERT);
        await onRefresh();
        showNotice(isEdit ? "Certificate updated!" : "Certificate added!");
      }
    } finally {
      setBusy(false);
    }
  };

  const deleteCert = async (id) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/certifications/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await onRefresh();
        showNotice("Certificate deleted.");
      }
    } finally {
      setBusy(false);
    }
  };

  const saveActivity = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/activities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(activityForm),
      });
      if (res.ok) {
        setActivityForm(EMPTY_ACTIVITY);
        await onRefresh();
        showNotice("Activity added!");
      }
    } finally {
      setBusy(false);
    }
  };

  const deleteActivity = async (id) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/activities/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await onRefresh();
        showNotice("Activity deleted.");
      }
    } finally {
      setBusy(false);
    }
  };

  const deleteMessage = async (id) => {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Backend Studio"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/85 backdrop-blur-md"
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b101d] shadow-2xl">
        {/* Top Studio Bar */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#070b15] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Portfolio Backend Studio
              </h2>
              <div className="flex items-center gap-2 font-mono-tech text-[10px]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    backendOnline ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <span className="text-slate-400">
                  {backendOnline
                    ? storageMode === "firebase"
                      ? "Firebase Firestore Connected"
                      : "Local JSON Active (server/db.json)"
                    : "Backend offline — run npm run dev:full"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:border-rose-400/40 hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Lock</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close studio"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!token ? (
          <form
            onSubmit={handleLogin}
            className="mx-auto my-12 w-full max-w-sm space-y-4 px-5 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
              <Lock className="h-5 w-5" />
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              Unlock Admin Studio
            </h3>
            <p className="text-xs text-slate-400">
              Enter your Admin PIN to upload screenshots, add projects, manage
              certificates, and read contact messages.
            </p>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter Admin PIN"
              required
              className="w-full rounded-xl border border-white/15 bg-[#06080f] px-4 py-2.5 text-center font-mono-tech text-sm tracking-widest text-white focus:border-cyan-400 focus:outline-none"
            />
            {authError && (
              <div className="text-xs text-rose-400">{authError}</div>
            )}
            <button
              type="submit"
              disabled={busy || !backendOnline}
              className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 py-2.5 text-xs font-semibold text-slate-950 disabled:opacity-50"
            >
              {busy ? "Verifying..." : "Unlock Studio"}
            </button>
          </form>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "projects", label: "Projects & Demos", icon: FolderGit2 },
                  { id: "certs", label: "Certifications", icon: Award },
                  { id: "activities", label: "Activities", icon: ImagePlus },
                  { id: "analytics", label: "Analytics", icon: BarChart3 },
                  { id: "cv", label: "CV, GitHub & Mail", icon: FileText },
                  {
                    id: "messages",
                    label: `Inbox (${messages.length})`,
                    icon: Inbox,
                  },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                        active
                          ? "bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950"
                          : "border border-white/10 bg-[#070b15] text-slate-300 hover:text-white"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {notice && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 text-[11px] text-emerald-300">
                  <Check className="h-3 w-3" />
                  <span>{notice}</span>
                </span>
              )}
            </div>

            {/* Tab Panels */}
            <div className="flex-1 overflow-y-auto p-5">
              {tab === "projects" && (
                <div className="grid gap-6 lg:grid-cols-12">
                  {/* Add / Edit Project Form */}
                  <form
                    onSubmit={saveProject}
                    className="space-y-3.5 rounded-2xl border border-white/10 bg-[#070b15] p-4 lg:col-span-7"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold text-white">
                        {projectForm.id ? "Edit Project" : "Add New Project"}
                      </h3>
                      {projectForm.id && (
                        <button
                          type="button"
                          onClick={() => setProjectForm(EMPTY_PROJECT)}
                          className="cursor-pointer text-[11px] text-cyan-400 hover:underline"
                        >
                          + Create new instead
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Project Title (e.g. Retail POS v2)"
                      value={projectForm.title}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, title: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />

                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Category"
                        value={projectForm.category}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            category: e.target.value,
                          })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Year (e.g. 2026)"
                        value={projectForm.year}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, year: e.target.value })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Role (e.g. Full-Stack Dev)"
                        value={projectForm.role}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, role: e.target.value })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Status (Completed / In Progress)"
                        value={projectForm.status}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            status: e.target.value,
                          })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <textarea
                      rows={3}
                      required
                      placeholder="Project Summary / Details..."
                      value={projectForm.summary}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, summary: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />

                    <input
                      type="text"
                      placeholder="Tech Stack (comma separated: React, PHP, MySQL)"
                      value={projectForm.stackText}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          stackText: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />

                    <textarea
                      rows={2}
                      placeholder="Key Highlights (one per line)..."
                      value={projectForm.highlightsText}
                      onChange={(e) =>
                        setProjectForm({
                          ...projectForm,
                          highlightsText: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />

                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="url"
                        placeholder="GitHub Repo URL (optional)"
                        value={projectForm.githubUrl}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            githubUrl: e.target.value,
                          })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                      <input
                        type="url"
                        placeholder="Live Demo URL (optional)"
                        value={projectForm.demoUrl}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            demoUrl: e.target.value,
                          })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    {/* Demo Video URL or MP4/WebM Upload */}
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#06080f] p-2.5">
                      <Video className="h-4 w-4 shrink-0 text-indigo-400" />
                      <input
                        type="text"
                        placeholder="Demo Video (YouTube URL or upload MP4/WebM)"
                        value={projectForm.videoUrl}
                        onChange={(e) =>
                          setProjectForm({
                            ...projectForm,
                            videoUrl: e.target.value,
                          })
                        }
                        className="min-w-0 flex-1 bg-transparent text-xs text-white placeholder:text-slate-500 focus:outline-none"
                      />
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-indigo-500/20 px-2.5 py-1 text-[11px] font-medium text-indigo-200 hover:bg-indigo-500/30">
                        <Upload className="h-3 w-3" />
                        <span>Upload Video</span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime"
                          className="hidden"
                          onChange={async (e) => {
                            const urls = await uploadFiles(e.target.files);
                            if (urls[0]) {
                              setProjectForm((prev) => ({
                                ...prev,
                                videoUrl: urls[0],
                              }));
                            }
                          }}
                        />
                      </label>
                    </div>

                    {/* Multi-Screenshot Uploader */}
                    <div className="rounded-xl border border-dashed border-cyan-400/35 bg-[#06080f] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-300">
                          Screenshots ({projectForm.images.length})
                        </span>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-400/15 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-400/25">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload Screenshots</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={async (e) => {
                              const urls = await uploadFiles(e.target.files);
                              if (urls.length > 0) {
                                setProjectForm((prev) => ({
                                  ...prev,
                                  images: [...prev.images, ...urls],
                                }));
                              }
                            }}
                          />
                        </label>
                      </div>

                      {projectForm.images.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {projectForm.images.map((url, idx) => (
                            <div
                              key={`${url}-${idx}`}
                              className="group relative h-14 w-20 overflow-hidden rounded-lg border border-white/15"
                            >
                              <img
                                src={url}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setProjectForm((prev) => ({
                                    ...prev,
                                    images: prev.images.filter((_, i) => i !== idx),
                                  }))
                                }
                                className="absolute top-0.5 right-0.5 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-black/80 text-[10px] text-rose-400"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 py-2.5 text-xs font-semibold text-slate-950 disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                      <span>
                        {projectForm.id ? "Update Project" : "Publish Project"}
                      </span>
                    </button>
                  </form>

                  {/* Existing Projects List */}
                  <div className="space-y-2.5 lg:col-span-5">
                    <h3 className="font-mono-tech text-[11px] text-slate-400 uppercase">
                      Published Projects ({portfolio.projects.length})
                    </h3>
                    {portfolio.projects.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#070b15] p-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">
                            {p.title}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {p.category} · {(p.images || []).length} image(s)
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setProjectForm({
                                id: p.id,
                                title: p.title,
                                category: p.category,
                                status: p.status,
                                year: p.year,
                                role: p.role,
                                summary: p.summary,
                                stackText: (p.stack || []).join(", "),
                                highlightsText: (p.highlights || []).join("\n"),
                                githubUrl: p.githubUrl || "",
                                demoUrl: p.demoUrl || "",
                                videoUrl: p.videoUrl || "",
                                images: p.images || [],
                              })
                            }
                            className="cursor-pointer rounded-md border border-cyan-400/30 px-2 py-1 text-[10px] text-cyan-300 hover:bg-cyan-400/10"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProject(p.id)}
                            aria-label={`Delete ${p.title}`}
                            className="cursor-pointer rounded-md border border-rose-500/30 p-1 text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "certs" && (
                <div className="grid gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={saveCert}
                    className="space-y-3 rounded-2xl border border-white/10 bg-[#070b15] p-4 lg:col-span-7"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-sm font-bold text-white">
                        {certForm.id
                          ? "Edit Certificate"
                          : "Add Certificate & Details"}
                      </h3>
                      {certForm.id && (
                        <button
                          type="button"
                          onClick={() => setCertForm(EMPTY_CERT)}
                          className="cursor-pointer text-[11px] text-cyan-400 hover:underline"
                        >
                          + Add new
                        </button>
                      )}
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Certificate Title"
                      value={certForm.title}
                      onChange={(e) =>
                        setCertForm({ ...certForm, title: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Issuer (e.g. Microsoft / University of Moratuwa)"
                      value={certForm.issuer}
                      onChange={(e) =>
                        setCertForm({ ...certForm, issuer: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Date (e.g. DECEMBER 2026)"
                        value={certForm.date}
                        onChange={(e) =>
                          setCertForm({ ...certForm, date: e.target.value })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Type (e.g. University Certificate)"
                        value={certForm.type}
                        onChange={(e) =>
                          setCertForm({ ...certForm, type: e.target.value })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Credential ID (optional)"
                        value={certForm.credentialId}
                        onChange={(e) =>
                          setCertForm({
                            ...certForm,
                            credentialId: e.target.value,
                          })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                      <input
                        type="url"
                        placeholder="Verify URL (optional)"
                        value={certForm.verifyUrl}
                        onChange={(e) =>
                          setCertForm({
                            ...certForm,
                            verifyUrl: e.target.value,
                          })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Certificate Description (What you learned & achieved)..."
                      value={certForm.description}
                      onChange={(e) =>
                        setCertForm({
                          ...certForm,
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Skills Learned (comma separated)"
                      value={certForm.skillsText}
                      onChange={(e) =>
                        setCertForm({ ...certForm, skillsText: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />

                    <div className="flex items-center justify-between rounded-xl border border-dashed border-cyan-400/35 bg-[#06080f] p-3">
                      <span className="truncate text-xs text-slate-400">
                        {certForm.image || "No certificate image uploaded yet"}
                      </span>
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-400/15 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-400/25">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const urls = await uploadFiles(e.target.files);
                            if (urls[0]) {
                              setCertForm((prev) => ({ ...prev, image: urls[0] }));
                            }
                          }}
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 py-2.5 text-xs font-semibold text-slate-950"
                    >
                      {certForm.id ? "Update Certificate" : "Save Certificate"}
                    </button>
                  </form>

                  <div className="space-y-2.5 lg:col-span-5">
                    <h3 className="font-mono-tech text-[11px] text-slate-400 uppercase">
                      Certificates ({portfolio.certifications.length})
                    </h3>
                    {portfolio.certifications.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#070b15] p-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">
                            {c.title}
                          </div>
                          <div className="truncate text-[10px] text-slate-400">
                            {c.issuer}
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setCertForm({
                                id: c.id,
                                title: c.title,
                                issuer: c.issuer,
                                date: c.date,
                                type: c.type || "",
                                credentialId: c.credentialId || "",
                                verifyUrl: c.verifyUrl || "",
                                description: c.description || "",
                                skillsText: (c.skills || []).join(", "),
                                image: c.image || "",
                              })
                            }
                            className="cursor-pointer rounded-md border border-cyan-400/30 px-2 py-1 text-[10px] text-cyan-300"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCert(c.id)}
                            className="cursor-pointer rounded-md border border-rose-500/30 p-1 text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "activities" && (
                <div className="grid gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={saveActivity}
                    className="space-y-3 rounded-2xl border border-white/10 bg-[#070b15] p-4 lg:col-span-6"
                  >
                    <h3 className="font-display text-sm font-bold text-white">
                      Add Workshop / Activity
                    </h3>
                    <input
                      type="text"
                      required
                      placeholder="Activity Title"
                      value={activityForm.title}
                      onChange={(e) =>
                        setActivityForm({ ...activityForm, title: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Organization"
                        value={activityForm.org}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, org: e.target.value })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Period (e.g. Dec 2026)"
                        value={activityForm.period}
                        onChange={(e) =>
                          setActivityForm({
                            ...activityForm,
                            period: e.target.value,
                          })
                        }
                        className="rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Description..."
                      value={activityForm.description}
                      onChange={(e) =>
                        setActivityForm({
                          ...activityForm,
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <div className="flex items-center justify-between rounded-xl border border-dashed border-cyan-400/35 bg-[#06080f] p-3">
                      <span className="truncate text-xs text-slate-400">
                        {activityForm.image || "Upload activity photo"}
                      </span>
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-400/15 px-3 py-1.5 text-[11px] font-semibold text-cyan-200">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const urls = await uploadFiles(e.target.files);
                            if (urls[0]) {
                              setActivityForm((prev) => ({
                                ...prev,
                                image: urls[0],
                              }));
                            }
                          }}
                        />
                      </label>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 py-2.5 text-xs font-semibold text-slate-950"
                    >
                      Add Activity
                    </button>
                  </form>

                  <div className="space-y-2.5 lg:col-span-6">
                    <h3 className="font-mono-tech text-[11px] text-slate-400 uppercase">
                      Activities ({portfolio.activities.length})
                    </h3>
                    {portfolio.activities.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#070b15] p-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white">
                            {a.title}
                          </div>
                          <div className="truncate text-[10px] text-slate-400">
                            {a.org} · {a.period}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteActivity(a.id)}
                          className="cursor-pointer rounded-md border border-rose-500/30 p-1 text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "analytics" && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-[#070b15] p-4">
                      <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
                        Total Portfolio Visits
                      </div>
                      <div className="mt-1 font-display text-3xl font-extrabold text-cyan-300">
                        {analytics.pageViews || 0}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#070b15] p-4">
                      <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
                        CV Downloads
                      </div>
                      <div className="mt-1 font-display text-3xl font-extrabold text-indigo-300">
                        {analytics.cvDownloads || 0}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#070b15] p-4">
                      <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
                        Project Modal Views
                      </div>
                      <div className="mt-1 font-display text-3xl font-extrabold text-emerald-300">
                        {Object.values(analytics.projectViews || {}).reduce(
                          (acc, v) => acc + v,
                          0
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-[#070b15] p-4">
                      <h3 className="font-display text-sm font-bold text-white">
                        Most Viewed Projects
                      </h3>
                      <div className="mt-4 space-y-3">
                        {portfolio.projects.map((p) => {
                          const views = analytics.projectViews?.[p.id] || 0;
                          const maxViews = Math.max(
                            1,
                            ...Object.values(analytics.projectViews || {})
                          );
                          const pct = Math.round((views / maxViews) * 100);
                          return (
                            <div key={p.id}>
                              <div className="flex justify-between text-xs">
                                <span className="truncate text-slate-200">
                                  {p.title}
                                </span>
                                <span className="font-mono-tech text-cyan-300">
                                  {views}
                                </span>
                              </div>
                              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                                <div
                                  style={{ width: `${pct}%` }}
                                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#070b15] p-4">
                      <h3 className="font-display text-sm font-bold text-white">
                        Recent Visitor Activity
                      </h3>
                      <div className="mt-3 max-h-60 space-y-2 overflow-y-auto">
                        {(analytics.recentEvents || []).length === 0 ? (
                          <div className="text-xs text-slate-500">
                            No visitor events recorded yet.
                          </div>
                        ) : (
                          (analytics.recentEvents || []).map((ev, i) => (
                            <div
                              key={`${ev.at}-${i}`}
                              className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#06080f] px-3 py-2 font-mono-tech text-[11px]"
                            >
                              <span className="text-cyan-300">
                                {ev.type}
                                {ev.targetId ? ` (${ev.targetId})` : ""}
                              </span>
                              <span className="text-slate-500">
                                {new Date(ev.at).toLocaleTimeString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === "cv" && (
                <div className="grid gap-6 lg:grid-cols-2">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setBusy(true);
                      try {
                        const res = await fetch("/api/profile", {
                          method: "PUT",
                          headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({ cvUrl, githubUrl }),
                        });
                        if (res.ok) {
                          await onRefresh();
                          showNotice("CV & GitHub links updated!");
                        }
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="space-y-4 rounded-2xl border border-white/10 bg-[#070b15] p-5"
                  >
                    <h3 className="font-display text-sm font-bold text-white">
                      CV (PDF) &amp; GitHub Profile
                    </h3>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-cyan-400/35 bg-[#06080f] p-3.5">
                      <div className="min-w-0">
                        <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
                          Active CV File
                        </div>
                        <div className="truncate text-xs font-medium text-cyan-300">
                          {cvUrl}
                        </div>
                      </div>
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-400/15 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-400/25">
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload PDF CV</span>
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          className="hidden"
                          onChange={async (e) => {
                            const urls = await uploadFiles(e.target.files);
                            if (urls[0]) setCvUrl(urls[0]);
                          }}
                        />
                      </label>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-300">
                        GitHub Profile URL (for Live Repos Section)
                      </label>
                      <input
                        type="url"
                        value={githubUrl}
                        onChange={(e) => setGithubUrl(e.target.value)}
                        placeholder="https://github.com/your-username"
                        className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 py-2.5 text-xs font-semibold text-slate-950"
                    >
                      Save CV &amp; GitHub
                    </button>
                  </form>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setBusy(true);
                      try {
                        const res = await fetch("/api/settings/email", {
                          method: "PUT",
                          headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify(mailCfg),
                        });
                        if (res.ok) {
                          const data = await res.json();
                          setMailCfg((p) => ({
                            ...p,
                            smtpPass: "",
                            configured: Boolean(data.configured),
                          }));
                          showNotice("Gmail alert settings saved!");
                        }
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="space-y-3.5 rounded-2xl border border-white/10 bg-[#070b15] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="flex items-center gap-2 font-display text-sm font-bold text-white">
                        <Mail className="h-4 w-4 text-cyan-400" />
                        <span>Gmail Contact Alerts</span>
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] ${
                          mailCfg.configured
                            ? "bg-emerald-400/15 text-emerald-300"
                            : "bg-amber-400/15 text-amber-300"
                        }`}
                      >
                        {mailCfg.configured ? "Active" : "Optional"}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-slate-400">
                      Connect a Gmail address + Google App Password so every new
                      Contact Form message automatically emails your inbox.
                    </p>
                    <input
                      type="email"
                      placeholder="Sender Gmail (e.g. sadeeprashmika252@gmail.com)"
                      value={mailCfg.smtpUser}
                      onChange={(e) =>
                        setMailCfg({ ...mailCfg, smtpUser: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="password"
                      placeholder={
                        mailCfg.configured
                          ? "Gmail App Password (saved — enter to update)"
                          : "16-char Gmail App Password"
                      }
                      value={mailCfg.smtpPass}
                      onChange={(e) =>
                        setMailCfg({ ...mailCfg, smtpPass: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <input
                      type="email"
                      placeholder="Receive Alerts At"
                      value={mailCfg.notifyEmail}
                      onChange={(e) =>
                        setMailCfg({ ...mailCfg, notifyEmail: e.target.value })
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#06080f] px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full cursor-pointer rounded-xl border border-cyan-400/40 bg-cyan-400/15 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-400/25"
                    >
                      Save Gmail Alert Settings
                    </button>
                  </form>
                </div>
              )}

              {tab === "messages" && (
                <div className="space-y-3">
                  {messages.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-[#070b15] py-12 text-center text-xs text-slate-400">
                      No contact messages received yet. Messages sent via the
                      Contact form will appear here!
                    </div>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#070b15] p-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-white">
                              {m.name}
                            </span>
                            <span className="font-mono-tech text-[11px] text-cyan-300">
                              {m.email}
                            </span>
                            <span className="font-mono-tech text-[10px] text-slate-500">
                              {new Date(m.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div className="mt-1 text-xs font-medium text-indigo-300">
                            {m.subject}
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-slate-300">
                            {m.message}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteMessage(m.id)}
                          className="cursor-pointer rounded-md border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
