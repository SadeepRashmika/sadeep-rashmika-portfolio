import React, { useEffect, useState } from "react";
import { Download, Lock, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "about", label: "About", href: "#about" },
  { id: "skills", label: "Skills", href: "#skills" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "activities", label: "Activities", href: "#activities" },
  { id: "certifications", label: "Certifications", href: "#certifications" },
  { id: "arcade", label: "Arcade", href: "#arcade" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export default function NavbarDock({
  brandMark = "SR",
  cvUrl = "/Sadeep-Rashmika-CV.pdf",
  onCvDownload,
  onOpenStudio,
}) {
  const [activeId, setActiveId] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const y = window.scrollY + 150;
      for (let i = sections.length - 1; i >= 0; i--) {
        if (y >= sections[i].offsetTop) {
          setActiveId(sections[i].id);
          break;
        }
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-4 py-3 transition-all duration-300 sm:px-6 ${
          scrolled
            ? "border-white/[0.12] bg-[#080d1a]/88 shadow-[0_18px_50px_-15px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
            : "border-white/[0.07] bg-[#080d1a]/65 backdrop-blur-lg"
        }`}
      >
        {/* Minimalist SR. Brand Mark + Live Status */}
        <a href="#home" className="group flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-gradient-to-br from-cyan-400/20 to-indigo-500/25 font-display text-sm font-extrabold tracking-tight text-white shadow-[0_0_20px_-6px_rgba(34,211,238,0.45)] transition-transform duration-200 group-hover:scale-105">
            {brandMark}
            <span className="text-cyan-400">.</span>
          </span>
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.07] px-2.5 py-0.5 font-mono-tech text-[10px] text-emerald-300 xl:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            <span>Open to Work</span>
          </span>
        </a>

        {/* Center Pill Navigation */}
        <nav
          className="hidden items-center gap-1 rounded-full border border-white/[0.06] bg-black/25 p-1 lg:flex"
          aria-label="Primary"
        >
          {NAV_LINKS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`rounded-full px-2.5 py-1.5 text-xs font-medium transition-all duration-200 xl:px-3.5 ${
                  active
                    ? "bg-gradient-to-r from-cyan-400/20 to-indigo-500/20 text-cyan-200 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.35)]"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <a
            href={cvUrl}
            download="Sadeep-Rashmika-CV.pdf"
            onClick={onCvDownload}
            className="hidden items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-400 hover:bg-cyan-400/20 hover:text-white sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5 text-cyan-300" />
            <span>Download CV</span>
          </a>

          <button
            type="button"
            onClick={onOpenStudio}
            title="Open Portfolio Admin Studio"
            className="hidden cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-cyan-400/50 hover:text-white sm:inline-flex"
          >
            <Lock className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden xl:inline">Studio</span>
          </button>

          <a
            href="#contact"
            className="btn-luminous hidden rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(34,211,238,0.6)] transition-all hover:brightness-110 sm:inline-flex"
          >
            Let&apos;s connect
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#0b101d] text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white/10 bg-[#0b101d]/95 p-4 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  activeId === item.id
                    ? "bg-cyan-400/15 text-cyan-300"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 flex flex-wrap gap-2 border-t border-white/[0.08] pt-3">
              <a
                href={cvUrl}
                download="Sadeep-Rashmika-CV.pdf"
                onClick={() => {
                  setMobileOpen(false);
                  if (onCvDownload) onCvDownload();
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-400/10 py-2.5 text-xs font-semibold text-cyan-200"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download CV</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenStudio();
                }}
                className="flex-1 rounded-xl border border-white/15 py-2.5 text-center text-xs font-semibold text-white"
              >
                Studio
              </button>
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 py-2.5 text-center text-xs font-semibold text-slate-950"
              >
                Let&apos;s connect
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
