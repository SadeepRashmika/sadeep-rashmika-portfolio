import React, { useCallback, useEffect, useState } from "react";
import AmbientBackdrop from "./components/AmbientBackdrop";
import RevealOnScroll from "./components/RevealOnScroll";
import NavbarDock from "./components/NavbarDock";
import HeroSection from "./components/HeroSection";
import AboutSection from "./components/AboutSection";
import SkillsSection from "./components/SkillsSection";
import ProjectsSection from "./components/ProjectsSection";
import GitHubSection from "./components/GitHubSection";
import ActivitiesAndCerts from "./components/ActivitiesAndCerts";
import MiniGameSection from "./components/MiniGameSection";
import ContactAndFooter from "./components/ContactAndFooter";
import AdminStudioModal from "./components/AdminStudioModal";
import {
  ACTIVITIES,
  CERTIFICATIONS,
  PROFILE,
  PROJECTS,
  SKILL_CATEGORIES,
} from "./data/portfolioData";

const INITIAL_STATE = {
  profile: PROFILE,
  skills: SKILL_CATEGORIES,
  projects: PROJECTS,
  activities: ACTIVITIES,
  certifications: CERTIFICATIONS,
};

function trackEvent(type, targetId) {
  fetch("/api/analytics/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, targetId }),
  }).catch(() => {});
}

export default function App() {
  const [portfolio, setPortfolio] = useState(INITIAL_STATE);
  const [backendOnline, setBackendOnline] = useState(false);
  const [storageMode, setStorageMode] = useState("local-json");
  const [selectedProject, setSelectedProject] = useState(null);
  const [studioOpen, setStudioOpen] = useState(false);

  const fetchPortfolio = useCallback(async () => {
    try {
      const res = await fetch("/api/portfolio");
      if (!res.ok) return;
      const data = await res.json();
      setPortfolio({
        profile: data.profile || PROFILE,
        skills: data.skills || SKILL_CATEGORIES,
        projects: data.projects || PROJECTS,
        activities: data.activities || ACTIVITIES,
        certifications: data.certifications || CERTIFICATIONS,
      });
      if (data.storage) setStorageMode(data.storage);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolio();
    try {
      if (!sessionStorage.getItem("sr_viewed")) {
        sessionStorage.setItem("sr_viewed", "1");
        trackEvent("page_view");
      }
    } catch {
      trackEvent("page_view");
    }
  }, [fetchPortfolio]);

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    if (project?.id) {
      trackEvent("project_view", project.id);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#05070d] text-slate-100">
      <AmbientBackdrop />

      <div className="relative z-10">
        <NavbarDock
          brandMark={portfolio.profile.brandMark}
          cvUrl={portfolio.profile.cvUrl}
          onCvDownload={() => trackEvent("cv_download")}
          onOpenStudio={() => setStudioOpen(true)}
        />

        <main>
          <HeroSection
            profile={portfolio.profile}
            projectCount={portfolio.projects.length}
            certCount={portfolio.certifications.length}
            onCvDownload={() => trackEvent("cv_download")}
          />
          <RevealOnScroll>
            <AboutSection
              profile={portfolio.profile}
              onCvDownload={() => trackEvent("cv_download")}
            />
          </RevealOnScroll>
          <RevealOnScroll>
            <SkillsSection skills={portfolio.skills} />
          </RevealOnScroll>
          <RevealOnScroll>
            <ProjectsSection
              projects={portfolio.projects}
              selectedProject={selectedProject}
              onSelectProject={handleSelectProject}
            />
          </RevealOnScroll>
          <RevealOnScroll>
            <GitHubSection profile={portfolio.profile} />
          </RevealOnScroll>
          <RevealOnScroll>
            <ActivitiesAndCerts
              activities={portfolio.activities}
              certifications={portfolio.certifications}
            />
          </RevealOnScroll>
          <RevealOnScroll>
            <MiniGameSection />
          </RevealOnScroll>
          <RevealOnScroll>
            <ContactAndFooter
              profile={portfolio.profile}
              onOpenStudio={() => setStudioOpen(true)}
            />
          </RevealOnScroll>
        </main>
      </div>

      <AdminStudioModal
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        portfolio={portfolio}
        backendOnline={backendOnline}
        storageMode={storageMode}
        onRefresh={fetchPortfolio}
      />
    </div>
  );
}
