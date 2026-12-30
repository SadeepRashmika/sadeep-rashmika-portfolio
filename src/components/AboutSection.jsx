import React from "react";
import { Building2, Code2, Download, GraduationCap, MapPin } from "lucide-react";

const META_ICONS = {
  education: GraduationCap,
  university: Building2,
  interests: Code2,
  location: MapPin,
};

const handleCardMouse = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

export default function AboutSection({ profile, onCvDownload }) {
  return (
    <section
      id="about"
      className="section-divider py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="font-mono-tech text-[11px] font-medium tracking-[0.2em] text-cyan-400 uppercase">
            A LITTLE INTRODUCTION
          </div>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Get to{" "}
            <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
              know me.
            </span>
          </h2>
          <p className="mt-2.5 text-sm text-slate-400">
            A glimpse into who I am, what I build, and where I&apos;m headed.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-12 lg:grid-cols-12">
          {/* Left Framed RUSL Exhibition Photo */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -right-2.5 -bottom-2.5 top-3 left-3 rounded-2xl border border-cyan-400/35"
              />
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0b101d] shadow-[0_24px_65px_-20px_rgba(34,211,238,0.25)]">
                <img
                  src={profile.aboutPhoto}
                  alt={`${profile.name} at Rajarata University Faculty of Technology`}
                  loading="lazy"
                  className="aspect-[4/4.8] w-full object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05070d]/95 via-[#05070d]/45 to-transparent p-4">
                  <div className="font-mono-tech text-[10px] tracking-wider text-cyan-300 uppercase">
                    ATIT Rajarata · Faculty of Technology
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-white">
                    {profile.fullName}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Bio & 2x2 Glass Metadata Grid */}
          <div className="lg:col-span-7">
            <h3 className="font-display text-2xl leading-snug font-bold text-white sm:text-3xl">
              {profile.about.headline}
            </h3>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              {profile.about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>

            <div className="mt-8 grid gap-3.5 sm:grid-cols-2">
              {profile.about.meta.map((item) => {
                const Icon = META_ICONS[item.icon] || Code2;
                return (
                  <div
                    key={item.label}
                    onMouseMove={handleCardMouse}
                    className="surface-card rounded-2xl p-4"
                  >
                    <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.14em] text-cyan-400 uppercase">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/10">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span>{item.label}</span>
                    </div>
                    <div className="mt-2 text-xs leading-relaxed font-medium text-slate-200 sm:text-sm">
                      {item.value}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-7">
              <a
                href={profile.cvUrl || "/Sadeep-Rashmika-CV.pdf"}
                download="Sadeep-Rashmika-CV.pdf"
                onClick={onCvDownload}
                className="btn-luminous inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110"
              >
                <Download className="h-4 w-4" />
                <span>Download CV (PDF)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
