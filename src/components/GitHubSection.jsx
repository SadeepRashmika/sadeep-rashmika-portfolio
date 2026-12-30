import React, { useEffect, useState } from "react";
import { ArrowUpRight, GitBranch, Github, Star, Users } from "lucide-react";

const LANG_COLORS = {
  JavaScript: "bg-amber-400",
  TypeScript: "bg-sky-400",
  Python: "bg-cyan-400",
  PHP: "bg-indigo-400",
  "C++": "bg-rose-400",
  C: "bg-emerald-400",
  HTML: "bg-orange-400",
  CSS: "bg-violet-400",
};

const handleCardMouse = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

export default function GitHubSection({ profile }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch("/api/github");
        if (!res.ok) return;
        const json = await res.json();
        if (active) setData(json);
      } catch {
        // backend offline — keep hidden for visitors
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [profile?.githubUrl, profile?.githubUsername]);

  // Hide cleanly from visitors until a valid GitHub profile with public repos is connected
  if (!data?.configured || !data?.user || !data?.repos?.length) {
    return null;
  }

  return (
    <section
      id="github"
      className="section-divider py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="font-mono-tech text-[11px] font-medium tracking-[0.2em] text-cyan-400 uppercase">
              OPEN SOURCE &amp; REPOSITORIES
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Live GitHub{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                activity.
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-400">
              Real-time repositories synced directly from GitHub.
            </p>
          </div>

          {data.user.htmlUrl && (
            <a
              href={data.user.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition-colors hover:border-cyan-400 hover:bg-cyan-400/20 hover:text-white"
            >
              <Github className="h-4 w-4" />
              <span>@{data.user.login}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <div className="mt-10 space-y-6">
          {/* GitHub Profile Summary Strip */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div
              onMouseMove={handleCardMouse}
              className="surface-card flex items-center gap-3.5 rounded-2xl p-4"
            >
              <img
                src={data.user.avatarUrl}
                alt={data.user.name}
                className="h-11 w-11 rounded-full border border-cyan-400/40"
              />
              <div className="min-w-0">
                <div className="truncate font-display text-sm font-bold text-white">
                  {data.user.name}
                </div>
                <div className="truncate font-mono-tech text-[11px] text-cyan-300">
                  @{data.user.login}
                </div>
              </div>
            </div>

            <div
              onMouseMove={handleCardMouse}
              className="surface-card flex items-center gap-3.5 rounded-2xl p-4"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
                <GitBranch className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-xl font-bold text-white">
                  {data.user.publicRepos}
                </div>
                <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
                  Public Repositories
                </div>
              </div>
            </div>

            <div
              onMouseMove={handleCardMouse}
              className="surface-card flex items-center gap-3.5 rounded-2xl p-4"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/15 text-indigo-300">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-xl font-bold text-white">
                  {data.user.followers}
                </div>
                <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
                  GitHub Followers
                </div>
              </div>
            </div>
          </div>

          {/* Live Repos Grid */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.repos.map((repo) => (
              <a
                key={repo.id}
                href={repo.htmlUrl}
                target="_blank"
                rel="noreferrer"
                onMouseMove={handleCardMouse}
                className="surface-card group flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate font-display text-sm font-bold text-white group-hover:text-cyan-300">
                      {repo.name}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-cyan-300" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {repo.description || "Software repository by Sadeep Rashmika."}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 font-mono-tech text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        LANG_COLORS[repo.language] || "bg-cyan-400"
                      }`}
                    />
                    <span>{repo.language || "Code"}</span>
                  </span>
                  <span className="inline-flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 text-amber-400" />
                      {repo.stars}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitBranch className="h-3 w-3 text-cyan-400" />
                      {repo.forks}
                    </span>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
