import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Award,
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  FolderGit2,
  Gamepad2,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Sparkles,
} from "lucide-react";

const TYPED_ROLES = [
  "Full-Stack Web Developer",
  "Bilingual POS Architect",
  "ESP32 & IoT Builder",
  "Image Processing Enthusiast",
  "BICT (Hons) Undergraduate · RUSL",
];

const MARQUEE_ITEMS = [
  "PHP",
  "MySQL",
  "JavaScript",
  "Python",
  "React",
  "Bootstrap",
  "ESP32 & Arduino",
  "IR & LDR Sensors",
  "Image Processing",
  "Azure Custom Vision",
  "SmartPOS",
  "Agile & Scrum",
];

const handleCardMouse = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

export default function HeroSection({
  profile,
  projectCount = 6,
  certCount = 5,
  onCvDownload,
}) {
  const [copied, setCopied] = useState(false);
  const [roleIdx, setRoleIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = TYPED_ROLES[roleIdx];
    if (!deleting && charCount === current.length) {
      const pause = setTimeout(() => setDeleting(true), 1300);
      return () => clearTimeout(pause);
    }

    const speed = deleting ? 36 : 62;
    const timer = setTimeout(() => {
      if (!deleting) {
        setCharCount((c) => c + 1);
      } else if (charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setDeleting(false);
        setRoleIdx((i) => (i + 1) % TYPED_ROLES.length);
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [charCount, deleting, roleIdx]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const quickStats = [
    {
      value: `${String(projectCount).padStart(2, "0")}+`,
      label: "Shipped Projects",
      icon: FolderGit2,
    },
    {
      value: `${String(certCount).padStart(2, "0")}+`,
      label: "Verified Certs",
      icon: Award,
    },
    {
      value: "BICT",
      label: "Hons · RUSL",
      icon: GraduationCap,
    },
    {
      value: "IoT+Web",
      label: "Full-Stack Craft",
      icon: Cpu,
    },
  ];

  return (
    <section
      id="home"
      className="relative mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20"
    >
      <div className="grid items-center gap-14 lg:grid-cols-12">
        {/* Left Intro */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/[0.08] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium tracking-[0.16em] text-cyan-300 uppercase shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span>HELLO, I&apos;M · Rajarata University (RUSL)</span>
          </div>

          <h1 className="mt-5 font-display text-5xl leading-[1.01] font-extrabold tracking-tight sm:text-6xl lg:text-[4.5rem]">
            <span className="block text-white">{profile.firstName}</span>
            <span className="block bg-gradient-to-r from-cyan-300 via-sky-200 to-indigo-400 bg-clip-text text-transparent">
              {profile.lastName}
            </span>
          </h1>

          {/* Kinetic Typewriter Role */}
          <div className="mt-4 flex min-h-[28px] items-center font-mono-tech text-sm font-medium text-cyan-300 sm:text-base">
            <span>&gt; {TYPED_ROLES[roleIdx].slice(0, charCount)}</span>
            <span className="animate-cursor ml-0.5 inline-block h-4 w-[2px] bg-cyan-400" />
          </div>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-400 sm:text-[15px]">
            {profile.intro}
          </p>

          {/* Primary CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="btn-luminous inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-3 text-xs font-semibold text-slate-950 shadow-[0_0_32px_-8px_rgba(34,211,238,0.75)] transition-all hover:-translate-y-0.5 hover:brightness-110"
            >
              <span>Explore my work</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <a
              href={profile.cvUrl || "/Sadeep-Rashmika-CV.pdf"}
              download="Sadeep-Rashmika-CV.pdf"
              onClick={onCvDownload}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/45 bg-cyan-400/[0.08] px-4 py-3 text-xs font-semibold text-cyan-200 transition-all hover:-translate-y-0.5 hover:border-cyan-400 hover:bg-cyan-400/15 hover:text-white"
            >
              <Download className="h-3.5 w-3.5 text-cyan-300" />
              <span>Download CV</span>
            </a>

            <a
              href="#arcade"
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/40 bg-indigo-500/10 px-4 py-3 text-xs font-semibold text-indigo-200 transition-all hover:-translate-y-0.5 hover:border-cyan-400/60 hover:text-white"
            >
              <Gamepad2 className="h-3.5 w-3.5 text-cyan-400" />
              <span>Play Mini-Game</span>
            </a>

            <a
              href="#contact"
              className="inline-flex items-center rounded-xl border border-cyan-400/35 bg-white/[0.02] px-4 py-3 text-xs font-semibold text-white transition-all hover:-translate-y-0.5 hover:border-cyan-400 hover:bg-cyan-400/10"
            >
              Get in touch
            </a>
          </div>

          {/* Compact Social Row */}
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#0b101d] text-slate-400 transition-colors hover:border-cyan-400/50 hover:text-white"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#0b101d] text-slate-400 transition-colors hover:border-cyan-400/50 hover:text-white"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#0b101d] text-slate-400 transition-colors hover:border-cyan-400/50 hover:text-white"
            >
              <Mail className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              title={copied ? "Email copied!" : `Copy ${profile.email}`}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-[#0b101d] px-3.5 text-xs text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">{profile.email}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Circular Portrait with Animated Rotating Orbital Rings + Floating Telemetry Pills */}
        <div className="flex justify-center lg:col-span-6">
          <div className="animate-float-slow relative flex h-80 w-80 items-center justify-center sm:h-[400px] sm:w-[400px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.24)_0%,rgba(99,102,241,0.14)_50%,transparent_72%)]"
            />

            {/* Rotating Outer Orbital Ring + Cyan Node */}
            <div
              aria-hidden="true"
              className="animate-orbit pointer-events-none absolute inset-2 rounded-full border border-dashed border-cyan-400/30"
            >
              <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_16px_#22d3ee]" />
            </div>

            {/* Counter-Rotating Inner Orbital Ring + Indigo Node */}
            <div
              aria-hidden="true"
              className="animate-orbit-reverse pointer-events-none absolute inset-9 rounded-full border border-indigo-400/35"
            >
              <span className="absolute right-0 bottom-12 h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_14px_#6366f1]" />
            </div>

            {/* Circular Portrait Frame */}
            <div className="relative h-56 w-56 overflow-hidden rounded-full border-2 border-cyan-400/60 bg-[#0b101d] shadow-[0_28px_80px_-15px_rgba(34,211,238,0.45)] sm:h-72 sm:w-72">
              <img
                src={profile.avatar}
                alt={profile.fullName}
                className="h-full w-full scale-[1.04] object-cover object-center"
              />
            </div>

            {/* Top-Right Floating Glass Telemetry Badge */}
            <div className="absolute top-5 right-0 hidden items-center gap-2 rounded-xl border border-white/15 bg-[#0b101d]/90 px-3 py-2 shadow-2xl backdrop-blur-md sm:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-400/15 text-cyan-300">
                <Code2 className="h-3.5 w-3.5" />
              </span>
              <div>
                <div className="font-mono-tech text-[9px] text-slate-400 uppercase">
                  FOCUS
                </div>
                <div className="text-[11px] font-semibold text-white">
                  Full-Stack &amp; POS
                </div>
              </div>
            </div>

            {/* Bottom-Left Floating Glass Telemetry Badge */}
            <div className="absolute bottom-8 left-0 hidden items-center gap-2 rounded-xl border border-white/15 bg-[#0b101d]/90 px-3 py-2 shadow-2xl backdrop-blur-md sm:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                <Cpu className="h-3.5 w-3.5" />
              </span>
              <div>
                <div className="font-mono-tech text-[9px] text-slate-400 uppercase">
                  HARDWARE
                </div>
                <div className="text-[11px] font-semibold text-white">
                  ESP32 · AI Vision
                </div>
              </div>
            </div>

            {/* Bottom Center Pill Badge */}
            <div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-cyan-400/40 bg-[#0b101d]/95 px-4 py-1.5 font-mono-tech text-[10px] font-medium whitespace-nowrap text-cyan-200 shadow-xl backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              <span>RUSL · BICT (Hons)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Impact Highlights Strip */}
      <div className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {quickStats.map((st) => {
          const Icon = st.icon;
          return (
            <div
              key={st.label}
              onMouseMove={handleCardMouse}
              className="surface-card flex items-center gap-3.5 rounded-2xl px-4 py-4"
            >
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300 sm:flex">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-2xl font-extrabold text-cyan-300 sm:text-[1.75rem]">
                  {st.value}
                </div>
                <div className="font-mono-tech text-[11px] text-slate-400">
                  {st.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Infinite Kinetic Tech Ticker (Marquee) */}
      <div className="mt-6 overflow-hidden rounded-xl border border-white/[0.07] bg-[#0b101d]/80 py-3 backdrop-blur-md">
        <div className="animate-marquee items-center gap-8 px-4 font-mono-tech text-xs text-slate-300">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
