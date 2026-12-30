import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pause,
  Play,
  ShieldCheck,
  X,
} from "lucide-react";

const handleCardMouse = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

export default function ActivitiesAndCerts({ activities, certifications }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [certIdx, setCertIdx] = useState(null);

  useEffect(() => {
    if (!playing || activities.length === 0) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % activities.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [playing, activities.length]);

  useEffect(() => {
    if (activeIdx >= activities.length) {
      setActiveIdx(0);
    }
  }, [activities.length, activeIdx]);

  useEffect(() => {
    if (certIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setCertIdx(null);
      if (e.key === "ArrowRight")
        setCertIdx((i) => (i + 1) % certifications.length);
      if (e.key === "ArrowLeft")
        setCertIdx((i) => (i - 1 + certifications.length) % certifications.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [certIdx, certifications.length]);

  const currentActivity = activities[activeIdx] || activities[0];
  const activeCert = certIdx !== null ? certifications[certIdx] : null;

  return (
    <>
      {/* Activities Section — "Beyond the code." */}
      <section
        id="activities"
        className="section-divider py-20 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <div className="font-mono-tech text-[11px] font-medium tracking-[0.2em] text-cyan-400 uppercase">
              WORKSHOPS, EXHIBITIONS &amp; ACTIVITIES
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Beyond{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                the code.
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-400">
              Collaborating with teams, presenting prototypes, and learning
              through hands-on tech workshops.
            </p>
          </div>

          <div className="mt-12 grid items-center gap-12 lg:grid-cols-12">
            {/* Left Interactive Timeline */}
            <div className="divide-y divide-white/[0.06] border-y border-white/[0.06] lg:col-span-6">
              {activities.map((act, idx) => {
                const isActive = activeIdx === idx;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      setPlaying(false);
                    }}
                    className="group flex w-full cursor-pointer items-start justify-between gap-4 py-5 text-left transition-colors"
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full transition-colors ${
                          isActive
                            ? "bg-cyan-400 shadow-[0_0_10px_#22d3ee]"
                            : "bg-slate-700 group-hover:bg-cyan-300"
                        }`}
                      />
                      <div>
                        <h3
                          className={`text-sm font-semibold transition-colors ${
                            isActive
                              ? "text-white"
                              : "text-slate-300 group-hover:text-white"
                          }`}
                        >
                          {act.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {act.org} · {act.period}
                        </p>
                        {isActive && (
                          <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                            {act.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <ChevronDown
                      className={`mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                        isActive ? "rotate-180 text-cyan-400" : ""
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Framed Carousel */}
            {currentActivity && (
              <div className="lg:col-span-6">
                <div className="surface-card overflow-hidden rounded-2xl border border-cyan-400/30 p-3">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#06080f]">
                    <img
                      src={currentActivity.image}
                      alt={currentActivity.title}
                      className="h-full w-full object-contain"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4">
                      <div className="text-xs font-semibold text-white">
                        {currentActivity.title}
                      </div>
                      <div className="text-[11px] text-slate-300">
                        {currentActivity.org}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx(
                          (activeIdx - 1 + activities.length) % activities.length
                        )
                      }
                      aria-label="Previous activity"
                      className="absolute top-1/2 left-2.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white hover:bg-cyan-400 hover:text-slate-950"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx((activeIdx + 1) % activities.length)
                      }
                      aria-label="Next activity"
                      className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white hover:bg-cyan-400 hover:text-slate-950"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Carousel Controls */}
                  <div className="mt-3 flex items-center justify-center gap-3">
                    <div className="flex items-center gap-1.5">
                      {activities.map((act, i) => (
                        <button
                          key={act.id}
                          type="button"
                          onClick={() => setActiveIdx(i)}
                          aria-label={`Slide ${i + 1}`}
                          className={`h-1.5 cursor-pointer rounded-full transition-all ${
                            activeIdx === i
                              ? "w-5 bg-cyan-400"
                              : "w-1.5 bg-slate-700 hover:bg-slate-500"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      aria-label={playing ? "Pause carousel" : "Play carousel"}
                      className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#10172b] text-slate-300 hover:text-white"
                    >
                      {playing ? (
                        <Pause className="h-3 w-3" />
                      ) : (
                        <Play className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-400">
                  <span className="text-cyan-400">Build.</span>
                  <span>Collaborate.</span>
                  <span>Innovate.</span>
                  <span>Grow.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Certifications Section — "Learning never stops." */}
      <section
        id="certifications"
        className="section-divider py-20 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <div className="font-mono-tech text-[11px] font-medium tracking-[0.2em] text-cyan-400 uppercase">
              CERTIFICATIONS &amp; CONTINUOUS LEARNING
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Learning{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                never stops.
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-400">
              Verified certifications and hands-on workshops across cloud AI,
              Python, web design, and agile software delivery.
            </p>
          </div>

          {/* 3-Column Rich Certificate Showcase Cards */}
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {certifications.map((cert, idx) => (
              <div
                key={cert.id}
                onMouseMove={handleCardMouse}
                className="surface-card flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div
                    onClick={() => setCertIdx(idx)}
                    className="group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-[#06080f] p-2"
                  >
                    <img
                      src={cert.image}
                      alt={cert.title}
                      loading="lazy"
                      className="h-full w-full rounded object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {cert.type && (
                      <span className="absolute top-2.5 left-2.5 rounded-full border border-cyan-400/30 bg-[#06080f]/85 px-2.5 py-0.5 font-mono-tech text-[9px] text-cyan-300 backdrop-blur-sm">
                        {cert.type}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 font-mono-tech text-[10px] font-semibold tracking-[0.14em] uppercase">
                    <span className="text-cyan-400">{cert.date}</span>
                    {cert.credentialId && (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <ShieldCheck className="h-3 w-3 text-emerald-400" />
                        <span>{cert.credentialId}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 font-display text-base font-bold text-white">
                    {cert.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-indigo-300">
                    {cert.issuer}
                  </p>

                  {/* Detailed Certificate Description */}
                  {cert.description && (
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                      {cert.description}
                    </p>
                  )}

                  {/* Skills Learned Chips */}
                  {Array.isArray(cert.skills) && cert.skills.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {cert.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-cyan-400/20 bg-cyan-400/[0.07] px-2 py-0.5 text-[10px] font-medium text-cyan-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setCertIdx(idx)}
                    className="btn-luminous inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-all hover:brightness-110"
                  >
                    <Award className="h-3.5 w-3.5" />
                    <span>View Certificate</span>
                  </button>
                  {cert.verifyUrl && (
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400 hover:text-white"
                    >
                      <span>Verify</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rich Certificate Lightbox Modal */}
      {activeCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.title}
        >
          <div
            onClick={() => setCertIdx(null)}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm"
          />
          <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b101d] p-5 shadow-2xl">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px] text-cyan-400">
                  <span>{activeCert.date}</span>
                  {activeCert.type && (
                    <>
                      <span>·</span>
                      <span>{activeCert.type}</span>
                    </>
                  )}
                  {activeCert.credentialId && (
                    <>
                      <span>·</span>
                      <span className="text-emerald-300">
                        ID: {activeCert.credentialId}
                      </span>
                    </>
                  )}
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-white">
                  {activeCert.title}
                </h3>
                <p className="text-xs text-slate-400">{activeCert.issuer}</p>
              </div>
              <button
                type="button"
                onClick={() => setCertIdx(null)}
                aria-label="Close certificate"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4">
              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#06080f]">
                <img
                  src={activeCert.image}
                  alt={activeCert.title}
                  className="max-h-[55vh] w-full object-contain"
                />
              </div>

              {activeCert.description && (
                <div className="rounded-xl border border-white/[0.07] bg-[#070b15] p-3.5 text-xs leading-relaxed text-slate-300">
                  {activeCert.description}
                </div>
              )}

              {Array.isArray(activeCert.skills) && activeCert.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeCert.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-3.5">
              <span className="font-mono-tech text-xs text-slate-400">
                {certIdx + 1} / {certifications.length}
              </span>
              <div className="flex gap-2">
                {activeCert.verifyUrl && (
                  <a
                    href={activeCert.verifyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-400/20"
                  >
                    <span>Verify Online</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setCertIdx(
                      (certIdx - 1 + certifications.length) %
                        certifications.length
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/5"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCertIdx((certIdx + 1) % certifications.length)
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/5"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
