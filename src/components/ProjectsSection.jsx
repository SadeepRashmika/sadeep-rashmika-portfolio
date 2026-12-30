import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Play,
  Search,
  X,
} from "lucide-react";

function getYoutubeEmbed(url) {
  if (!url) return null;
  const m = String(url).match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{6,})/
  );
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

const handleCardMouse = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

function ProjectCard({ project, onOpenModal }) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const images =
    Array.isArray(project.images) && project.images.length > 0
      ? project.images
      : ["/images/tech-saas.jpg"];
  const currentImg = images[activeImgIdx] || images[0];
  const visibleStack = (project.stack || []).slice(0, 5);
  const extraCount = Math.max(0, (project.stack || []).length - visibleStack.length);

  return (
    <article
      onMouseMove={handleCardMouse}
      className="surface-card flex flex-col justify-between rounded-2xl p-5"
    >
      <div>
        {/* Image Stage */}
        <div
          onClick={() => onOpenModal(project)}
          className="group relative aspect-[16/10] cursor-pointer overflow-hidden rounded-xl border border-white/[0.08] bg-[#070a14]"
        >
          <img
            src={currentImg}
            alt={project.title}
            loading="lazy"
            className={`h-full w-full transition-transform duration-500 group-hover:scale-[1.03] ${
              currentImg.includes("/images/real/") || currentImg.includes("/uploads/")
                ? "object-contain p-1.5"
                : "object-cover"
            }`}
          />
          <span className="pointer-events-none absolute top-2.5 left-2.5 translate-y-1 rounded-full border border-cyan-400/35 bg-[#06080f]/85 px-2.5 py-0.5 font-mono-tech text-[10px] text-cyan-200 opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            Inspect ↗
          </span>
          {images.length > 1 && (
            <span className="absolute right-2.5 bottom-2.5 rounded-md bg-black/75 px-2 py-0.5 font-mono-tech text-[10px] text-white backdrop-blur-sm">
              {activeImgIdx + 1}/{images.length}
            </span>
          )}
        </div>

        {/* Thumbnail Switcher */}
        {images.length > 1 && (
          <div className="mt-2.5 grid grid-cols-4 gap-2">
            {images.slice(0, 4).map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setActiveImgIdx(i)}
                className={`h-11 cursor-pointer overflow-hidden rounded-lg border bg-[#070a14] transition-all ${
                  activeImgIdx === i
                    ? "border-cyan-400 ring-1 ring-cyan-400/40"
                    : "border-white/10 opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`${project.title} view ${i + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Category + Status Badges */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-medium text-cyan-300">
            {project.category}
          </span>
          <span className="rounded-full border border-white/10 bg-[#10172b] px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
            {project.status}
          </span>
        </div>

        {/* Title & Summary */}
        <h3 className="mt-3.5 font-display text-lg leading-snug font-bold text-white">
          {project.title}
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          {project.summary}
        </p>

        {/* Tech Chips */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {visibleStack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-cyan-400/20 bg-cyan-400/[0.08] px-2 py-0.5 text-[10px] font-medium text-cyan-200"
            >
              {tech}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="rounded-md border border-white/10 bg-[#10172b] px-2 py-0.5 text-[10px] text-slate-400">
              +{extraCount}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Action Row */}
      <div className="mt-5 flex flex-wrap items-center gap-2 pt-2">
        <button
          type="button"
          onClick={() => onOpenModal(project)}
          className="btn-luminous inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-all hover:brightness-110"
        >
          <span>{project.videoUrl ? "Demo & Details" : "View Details"}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
        {project.githubUrl && (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`${project.title} GitHub`}
            className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-slate-200 transition-colors hover:border-cyan-400 hover:text-white"
          >
            <Github className="h-3.5 w-3.5" />
          </a>
        )}
        {project.demoUrl && (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={`${project.title} Live Demo`}
            className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-slate-200 transition-colors hover:border-cyan-400 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
        <a
          href="#contact"
          className="inline-flex items-center justify-center rounded-lg border border-cyan-400/35 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400 hover:text-white"
        >
          Inquire
        </a>
      </div>
    </article>
  );
}

export default function ProjectsSection({
  projects,
  selectedProject,
  onSelectProject,
}) {
  const [modalImgIdx, setModalImgIdx] = useState(0);
  const [modalMediaMode, setModalMediaMode] = useState("images");
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const catMatch = activeFilter === "All" || p.category === activeFilter;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        (p.stack || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, activeFilter, searchQuery]);

  useEffect(() => {
    setModalImgIdx(0);
    setModalMediaMode("images");
  }, [selectedProject?.id]);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onSelectProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedProject, onSelectProject]);

  const navigateModal = (dir) => {
    if (!selectedProject || projects.length === 0) return;
    const idx = projects.findIndex((p) => p.id === selectedProject.id);
    onSelectProject(projects[(idx + dir + projects.length) % projects.length]);
  };

  return (
    <section
      id="projects"
      className="section-divider py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="font-mono-tech text-[11px] font-medium tracking-[0.2em] text-cyan-400 uppercase">
              SELECTED WORK
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Featured{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                projects.
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-400">
              Full-stack web applications, bilingual POS software, and IoT / image
              processing builds.
            </p>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by stack or name..."
              className="w-full rounded-xl border border-white/10 bg-[#0b101d] py-2 pr-3 pl-9 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-7 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200 shadow-[0_0_20px_-6px_rgba(34,211,238,0.45)]"
                    : "border-white/10 bg-[#0b101d] text-slate-400 hover:border-white/25 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* 3-Column Project Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpenModal={onSelectProject}
            />
          ))}
        </div>
      </div>

      {/* Case Study Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
        >
          <div
            onClick={() => onSelectProject(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b101d] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                  {selectedProject.category}
                </span>
                <span className="font-mono-tech text-xs text-slate-400">
                  {selectedProject.year} · {selectedProject.role}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {selectedProject.title}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.videoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setModalMediaMode((m) =>
                          m === "video" ? "images" : "video"
                        )
                      }
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        modalMediaMode === "video"
                          ? "bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950"
                          : "border border-indigo-400/50 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25"
                      }`}
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>
                        {modalMediaMode === "video"
                          ? "Show Screenshots"
                          : "Watch Demo"}
                      </span>
                    </button>
                  )}
                  {selectedProject.githubUrl && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white hover:border-cyan-400"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>Source</span>
                    </a>
                  )}
                  {selectedProject.demoUrl && (
                    <a
                      href={selectedProject.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-400/20"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Live Demo</span>
                    </a>
                  )}
                </div>
              </div>

              {modalMediaMode === "video" && selectedProject.videoUrl ? (
                <div className="overflow-hidden rounded-xl border border-cyan-400/30 bg-[#06080f]">
                  {getYoutubeEmbed(selectedProject.videoUrl) ? (
                    <div className="aspect-video w-full">
                      <iframe
                        src={getYoutubeEmbed(selectedProject.videoUrl)}
                        title={`${selectedProject.title} Demo Video`}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <video
                      src={selectedProject.videoUrl}
                      controls
                      autoPlay
                      className="max-h-[420px] w-full bg-black"
                    />
                  )}
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#06080f]">
                  <img
                    src={
                      (selectedProject.images || [])[modalImgIdx] ||
                      (selectedProject.images || [])[0] ||
                      "/images/tech-saas.jpg"
                    }
                    alt={selectedProject.title}
                    className="max-h-[400px] w-full object-contain p-2"
                  />
                </div>
              )}

              {(selectedProject.images || []).length > 1 && (
                <div className="flex flex-wrap gap-2">
                  {selectedProject.images.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setModalImgIdx(i)}
                      className={`h-14 w-20 cursor-pointer overflow-hidden rounded-lg border bg-[#06080f] ${
                        modalImgIdx === i
                          ? "border-cyan-400"
                          : "border-white/10 opacity-65 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div>
                <h4 className="font-mono-tech text-[11px] tracking-wider text-cyan-400 uppercase">
                  Overview
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {selectedProject.summary}
                </p>
              </div>

              {(selectedProject.highlights || []).length > 0 && (
                <div>
                  <h4 className="font-mono-tech text-[11px] tracking-wider text-cyan-400 uppercase">
                    Key Highlights
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {selectedProject.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#10172b] p-3 text-sm text-slate-300"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h4 className="font-mono-tech text-[11px] tracking-wider text-cyan-400 uppercase">
                  Technologies Used
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(selectedProject.stack || []).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-xs font-medium text-cyan-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#070b15] px-6 py-3.5">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => navigateModal(-1)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/5"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateModal(1)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white hover:bg-white/5"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <a
                href="#contact"
                onClick={() => onSelectProject(null)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:brightness-110"
              >
                <span>Discuss Project</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
