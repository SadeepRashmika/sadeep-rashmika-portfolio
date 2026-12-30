import React, { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Linkedin,
  Lock,
  Mail,
  MapPin,
  Send,
} from "lucide-react";

const handleCardMouse = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

export default function ContactAndFooter({ profile, onOpenStudio }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [savedToBackend, setSavedToBackend] = useState(false);
  const [emailAlertSent, setEmailAlertSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);

  const formattedMessage = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    "",
    message,
  ].join("\n");

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    subject || `Portfolio Inquiry from ${name || "Visitor"}`
  )}&body=${encodeURIComponent(formattedMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setSavedToBackend(false);
    setEmailAlertSent(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      if (res.ok) {
        const data = await res.json();
        setSavedToBackend(true);
        setEmailAlertSent(Boolean(data.emailSent));
      }
    } catch {
      // Backend offline fallback still prepares mailto brief cleanly
    } finally {
      setSending(false);
      setSubmitted(true);
    }
  };

  const channels = [
    {
      label: "GITHUB",
      value: "github.com (Sadeep Rashmika)",
      href: profile.githubUrl,
      icon: Github,
      external: true,
    },
    {
      label: "LINKEDIN",
      value: "linkedin.com/in/sadeep-rashmika-88a511234",
      href: profile.linkedinUrl,
      icon: Linkedin,
      external: true,
    },
    {
      label: "EMAIL",
      value: profile.email,
      href: `mailto:${profile.email}`,
      icon: Mail,
      external: false,
    },
    {
      label: "LOCATION",
      value: profile.location,
      href: "#about",
      icon: MapPin,
      external: false,
    },
  ];

  return (
    <>
      <section
        id="contact"
        className="section-divider py-20 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <div className="font-mono-tech text-[11px] font-medium tracking-[0.2em] text-cyan-400 uppercase">
              GET IN TOUCH
            </div>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Let&apos;s build{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-indigo-400 bg-clip-text text-transparent">
                something together.
              </span>
            </h2>
            <p className="mt-2.5 text-sm text-slate-400">
              Open to internships, exciting software or IoT projects, and
              meaningful collaborations.
            </p>
          </div>

          <div className="mt-12 grid items-start gap-12 lg:grid-cols-12">
            {/* Left Channels */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0b101d] px-3.5 py-1.5 text-xs text-slate-200">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>Open to opportunities.</span>
              </div>

              <div className="mt-7 space-y-4">
                {channels.map((ch) => {
                  const Icon = ch.icon;
                  return (
                    <a
                      key={ch.label}
                      href={ch.href}
                      target={ch.external ? "_blank" : undefined}
                      rel={ch.external ? "noreferrer" : undefined}
                      className="group flex items-center justify-between gap-4 rounded-xl border border-transparent px-2 py-2.5 transition-colors hover:border-white/[0.06] hover:bg-[#0b101d]"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-400/10 text-cyan-400">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <div className="font-mono-tech text-[10px] tracking-wider text-slate-500 uppercase">
                            {ch.label}
                          </div>
                          <div className="mt-0.5 text-xs font-medium text-slate-200 group-hover:text-white sm:text-sm">
                            {ch.value}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-600 transition-colors group-hover:text-cyan-400" />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Right Clean Contact Form */}
            <div className="lg:col-span-7">
              <div
                onMouseMove={handleCardMouse}
                className="surface-card rounded-2xl p-6 sm:p-8"
              >
                {submitted ? (
                  <div className="space-y-5">
                    <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                      <Check className="h-3.5 w-3.5" />
                      <span>
                        {emailAlertSent
                          ? "Saved to Inbox & Gmail Alert Sent!"
                          : savedToBackend
                          ? "Message Saved to Backend Inbox!"
                          : "Message Ready to Send"}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white">
                      Thank you, {name}!
                    </h3>
                    <p className="text-xs text-slate-400 sm:text-sm">
                      {savedToBackend
                        ? "Your message has been saved directly into Sadeep's Portfolio Studio Inbox. You can also send a copy via your email client."
                        : `Click below to launch your email client directly to ${profile.email} or copy the message.`}
                    </p>
                    <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#06080f] p-4 font-mono-tech text-xs whitespace-pre-wrap text-cyan-100">
                      {formattedMessage}
                    </pre>
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={mailtoHref}
                        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:brightness-110"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>Open Email Client</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-[#10172b] px-4 py-2.5 text-xs font-medium text-white hover:border-cyan-400/50"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy Message</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setName("");
                          setEmail("");
                          setSubject("");
                          setMessage("");
                        }}
                        className="cursor-pointer px-3 py-2 text-xs text-slate-400 hover:text-white"
                      >
                        Send another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="c-name"
                          className="text-xs font-medium text-slate-300"
                        >
                          Name <span className="text-cyan-400">*</span>
                        </label>
                        <input
                          id="c-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="mt-2 w-full rounded-lg border border-white/10 bg-[#06080f] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="c-email"
                          className="text-xs font-medium text-slate-300"
                        >
                          Email <span className="text-cyan-400">*</span>
                        </label>
                        <input
                          id="c-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-2 w-full rounded-lg border border-white/10 bg-[#06080f] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="c-subject"
                        className="text-xs font-medium text-slate-300"
                      >
                        Subject <span className="text-cyan-400">*</span>
                      </label>
                      <input
                        id="c-subject"
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="What would you like to discuss?"
                        className="mt-2 w-full rounded-lg border border-white/10 bg-[#06080f] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="c-message"
                        className="text-xs font-medium text-slate-300"
                      >
                        Message <span className="text-cyan-400">*</span>
                      </label>
                      <textarea
                        id="c-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write your message here..."
                        className="mt-2 w-full rounded-lg border border-white/10 bg-[#06080f] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={sending}
                      className="btn-luminous inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-indigo-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(34,211,238,0.55)] transition-all hover:brightness-110 disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{sending ? "Sending..." : "Send message"}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-white/[0.06] bg-[#06080f] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="text-xs text-slate-500">
            © {new Date().getFullYear()} {profile.fullName}
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <a href="#skills" className="text-cyan-400 hover:underline">
              Skills
            </a>
            <a href="#projects" className="text-cyan-400 hover:underline">
              Projects
            </a>
            <a href="#certifications" className="text-cyan-400 hover:underline">
              Certifications
            </a>
            <a href="#contact" className="text-cyan-400 hover:underline">
              Contact
            </a>
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex cursor-pointer items-center gap-1 text-slate-400 hover:text-cyan-300"
            >
              <Lock className="h-3 w-3" />
              <span>Admin Studio</span>
            </button>
            <a href="#home" className="text-cyan-400 hover:underline">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
