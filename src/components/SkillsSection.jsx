import React from "react";
import { Code2, Cpu, Database, Eye, Layout, Wrench } from "lucide-react";

const CATEGORY_ICONS = {
  languages: Code2,
  frontend: Layout,
  backend: Database,
  iot: Cpu,
  ai: Eye,
  tools: Wrench,
};

const handleCardMouse = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

export default function SkillsSection({ skills }) {
  return (
    <section
      id="skills"
      className="section-divider py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="font-mono-tech text-[11px] font-medium tracking-[0.2em] text-cyan-400 uppercase">
            SKILLS &amp; TECHNOLOGIES
          </div>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            My technical{" "}
            <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
              toolkit.
            </span>
          </h2>
          <p className="mt-2.5 text-sm text-slate-400">
            The languages, technologies, and hardware tools I use to bring ideas
            to life.
          </p>
        </div>

        {/* 3x2 Toolkit Grid */}
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {skills.map((cat, idx) => {
            const Icon = CATEGORY_ICONS[cat.id] || Code2;
            return (
              <div
                key={cat.id}
                onMouseMove={handleCardMouse}
                className="surface-card flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-400">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-base font-bold text-white">
                        {cat.title}
                      </h3>
                    </div>
                    <span className="font-mono-tech text-[11px] text-slate-600">
                      0{idx + 1}
                    </span>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-slate-400">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {cat.items.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#10172b]/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:text-cyan-200"
                    >
                      <span className="h-1 w-1 rounded-full bg-cyan-400" />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
