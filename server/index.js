import express from "express";
import cors from "cors";
import multer from "multer";
import nodemailer from "nodemailer";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  PROFILE,
  SKILL_CATEGORIES,
  PROJECTS,
  ACTIVITIES,
  CERTIFICATIONS,
} from "../src/data/portfolioData.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const DB_PATH = path.join(__dirname, "db.json");
const UPLOAD_DIR = path.join(ROOT_DIR, "public", "uploads");
const DIST_DIR = path.join(ROOT_DIR, "dist");

const PORT = Number(process.env.PORT || 4000);
const ADMIN_PIN = String(process.env.ADMIN_PIN || "200221802060");
const TOKEN_SECRET =
  process.env.TOKEN_SECRET ||
  crypto.createHash("sha256").update(`sr-portfolio-${ADMIN_PIN}`).digest("hex");

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function createSeedData() {
  return {
    profile: PROFILE,
    skills: SKILL_CATEGORIES,
    projects: PROJECTS,
    activities: ACTIVITIES,
    certifications: CERTIFICATIONS,
    messages: [],
    analytics: {
      pageViews: 0,
      cvDownloads: 0,
      projectViews: {},
      recentEvents: [],
    },
    mailConfig: {
      smtpUser: process.env.SMTP_USER || "",
      smtpPass: process.env.SMTP_PASS || "",
      notifyEmail: PROFILE.email,
    },
  };
}

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, "utf8");
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.messages)) parsed.messages = [];
  if (!parsed.analytics) {
    parsed.analytics = {
      pageViews: 0,
      cvDownloads: 0,
      projectViews: {},
      recentEvents: [],
    };
  }
  if (!parsed.mailConfig) {
    parsed.mailConfig = {
      smtpUser: process.env.SMTP_USER || "",
      smtpPass: process.env.SMTP_PASS || "",
      notifyEmail: parsed.profile?.email || PROFILE.email,
    };
  }
  return parsed;
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
}

function signToken() {
  const payload = Buffer.from(
    JSON.stringify({ role: "admin", iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return false;
  const [payload, sig] = token.split(".");
  const expected = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!verifyToken(token)) {
    return res.status(401).json({ error: "Unauthorized. Invalid admin session." });
  }
  return next();
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || ".png").toLowerCase() || ".png";
    const safeBase = path
      .basename(file.originalname || "media", ext)
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 32);
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    const mime = file.mimetype || "";
    if (
      mime.startsWith("image/") ||
      mime.startsWith("video/") ||
      mime === "application/pdf"
    ) {
      return cb(null, true);
    }
    return cb(new Error("Only image, video, and PDF files are allowed."));
  },
});

function extractGithubUsername(profile) {
  if (profile?.githubUsername) {
    return String(profile.githubUsername).trim().replace(/^@/, "");
  }
  const url = String(profile?.githubUrl || "").trim();
  const match = url.match(/github\.com\/([a-zA-Z0-9-]+)\/?$/i);
  return match ? match[1] : "";
}

const githubCache = {
  username: "",
  fetchedAt: 0,
  payload: null,
};

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(UPLOAD_DIR));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "portfolio-backend", timestamp: Date.now() });
});

// SEO: Dynamic robots.txt & sitemap.xml for Google Search Console
app.get("/robots.txt", (req, res) => {
  const origin = `${req.protocol}://${req.get("host")}`;
  res.type("text/plain").send(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
});

app.get("/sitemap.xml", (req, res) => {
  const origin = `${req.protocol}://${req.get("host")}`;
  const today = new Date().toISOString().split("T")[0];
  res.type("application/xml").send(
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      `  <url>\n` +
      `    <loc>${origin}/</loc>\n` +
      `    <lastmod>${today}</lastmod>\n` +
      `    <changefreq>weekly</changefreq>\n` +
      `    <priority>1.0</priority>\n` +
      `  </url>\n` +
      `</urlset>\n`
  );
});

// Public portfolio payload
app.get("/api/portfolio", (_req, res) => {
  const db = readDb();
  res.json({
    profile: { cvUrl: "/Sadeep-Rashmika-CV.pdf", ...db.profile },
    skills: db.skills,
    projects: db.projects,
    activities: db.activities,
    certifications: db.certifications,
  });
});

// Live GitHub public repos & profile (cached 10 min)
app.get("/api/github", async (_req, res) => {
  const db = readDb();
  const username = extractGithubUsername(db.profile);
  if (!username) {
    return res.json({ configured: false, username: "", user: null, repos: [] });
  }

  const now = Date.now();
  if (
    githubCache.payload &&
    githubCache.username === username &&
    now - githubCache.fetchedAt < 10 * 60 * 1000
  ) {
    return res.json(githubCache.payload);
  }

  try {
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "Sadeep-Rashmika-Portfolio",
    };
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(
          username
        )}/repos?sort=updated&per_page=6`,
        { headers }
      ),
    ]);

    if (!userRes.ok) {
      return res.json({
        configured: true,
        username,
        error: `GitHub user '${username}' not found (${userRes.status}).`,
        user: null,
        repos: [],
      });
    }

    const userData = await userRes.json();
    const reposData = reposRes.ok ? await reposRes.json() : [];

    const payload = {
      configured: true,
      username,
      user: {
        login: userData.login,
        name: userData.name || userData.login,
        avatarUrl: userData.avatar_url,
        bio: userData.bio,
        publicRepos: userData.public_repos,
        followers: userData.followers,
        htmlUrl: userData.html_url,
      },
      repos: Array.isArray(reposData)
        ? reposData
            .filter((r) => !r.fork)
            .slice(0, 6)
            .map((r) => ({
              id: r.id,
              name: r.name,
              description: r.description,
              language: r.language,
              stars: r.stargazers_count,
              forks: r.forks_count,
              htmlUrl: r.html_url,
              updatedAt: r.updated_at,
            }))
        : [],
    };

    githubCache.username = username;
    githubCache.fetchedAt = now;
    githubCache.payload = payload;
    return res.json(payload);
  } catch (err) {
    return res.json({
      configured: true,
      username,
      error: "Unable to reach GitHub right now.",
      user: null,
      repos: [],
    });
  }
});

// Visitor & download analytics tracking
app.post("/api/analytics/event", (req, res) => {
  const { type, targetId } = req.body || {};
  const db = readDb();
  const a = db.analytics;

  if (type === "page_view") {
    a.pageViews = (a.pageViews || 0) + 1;
  } else if (type === "cv_download") {
    a.cvDownloads = (a.cvDownloads || 0) + 1;
  } else if (type === "project_view" && targetId) {
    a.projectViews = a.projectViews || {};
    a.projectViews[targetId] = (a.projectViews[targetId] || 0) + 1;
  } else {
    return res.status(400).json({ error: "Invalid analytics event." });
  }

  a.recentEvents = [
    { type, targetId: targetId || null, at: new Date().toISOString() },
    ...(a.recentEvents || []),
  ].slice(0, 25);

  writeDb(db);
  return res.json({ ok: true });
});

app.get("/api/analytics", requireAdmin, (_req, res) => {
  const db = readDb();
  res.json({ analytics: db.analytics });
});

// Admin authentication
app.post("/api/auth/login", (req, res) => {
  const { pin } = req.body || {};
  if (String(pin || "") !== ADMIN_PIN) {
    return res.status(401).json({ error: "Incorrect Admin PIN." });
  }
  return res.json({ token: signToken() });
});

// Upload screenshots / videos / certificates / CV PDFs
app.post("/api/upload", requireAdmin, upload.array("files", 10), (req, res) => {
  const files = (req.files || []).map((f) => ({
    filename: f.filename,
    url: `/uploads/${f.filename}`,
    size: f.size,
    mimetype: f.mimetype,
  }));
  res.json({ files });
});

// Profile update
app.put("/api/profile", requireAdmin, (req, res) => {
  const db = readDb();
  db.profile = { ...db.profile, ...(req.body || {}) };
  writeDb(db);
  githubCache.fetchedAt = 0;
  res.json({ profile: db.profile });
});

// Email notification settings (admin only)
app.get("/api/settings/email", requireAdmin, (_req, res) => {
  const db = readDb();
  res.json({
    smtpUser: db.mailConfig?.smtpUser || "",
    notifyEmail: db.mailConfig?.notifyEmail || db.profile?.email || PROFILE.email,
    configured: Boolean(db.mailConfig?.smtpUser && db.mailConfig?.smtpPass),
  });
});

app.put("/api/settings/email", requireAdmin, (req, res) => {
  const { smtpUser, smtpPass, notifyEmail } = req.body || {};
  const db = readDb();
  db.mailConfig = {
    smtpUser:
      smtpUser !== undefined ? String(smtpUser).trim() : db.mailConfig.smtpUser,
    smtpPass:
      smtpPass && String(smtpPass).trim() !== ""
        ? String(smtpPass).trim()
        : db.mailConfig.smtpPass,
    notifyEmail:
      notifyEmail !== undefined
        ? String(notifyEmail).trim()
        : db.mailConfig.notifyEmail,
  };
  writeDb(db);
  res.json({
    ok: true,
    configured: Boolean(db.mailConfig.smtpUser && db.mailConfig.smtpPass),
  });
});

// Projects CRUD
app.post("/api/projects", requireAdmin, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  if (!body.title) {
    return res.status(400).json({ error: "Project title is required." });
  }
  const newProject = {
    id:
      body.id ||
      `${body.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${Date.now().toString(36)}`,
    category: body.category || "Full-Stack Web Application",
    status: body.status || "Completed",
    title: body.title,
    summary: body.summary || "",
    stack: Array.isArray(body.stack) ? body.stack : [],
    images:
      Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : ["/images/tech-saas.jpg"],
    highlights: Array.isArray(body.highlights) ? body.highlights : [],
    role: body.role || "Full-Stack Developer",
    year: body.year || String(new Date().getFullYear()),
    githubUrl: body.githubUrl || "",
    demoUrl: body.demoUrl || "",
    videoUrl: body.videoUrl || "",
  };
  db.projects.unshift(newProject);
  writeDb(db);
  return res.status(201).json({ project: newProject, projects: db.projects });
});

app.put("/api/projects/:id", requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Project not found." });
  }
  db.projects[idx] = { ...db.projects[idx], ...(req.body || {}), id: req.params.id };
  writeDb(db);
  return res.json({ project: db.projects[idx], projects: db.projects });
});

app.delete("/api/projects/:id", requireAdmin, (req, res) => {
  const db = readDb();
  const before = db.projects.length;
  db.projects = db.projects.filter((p) => p.id !== req.params.id);
  if (db.projects.length === before) {
    return res.status(404).json({ error: "Project not found." });
  }
  writeDb(db);
  return res.json({ projects: db.projects });
});

// Certifications CRUD
app.post("/api/certifications", requireAdmin, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  if (!body.title) {
    return res.status(400).json({ error: "Certificate title is required." });
  }
  const newCert = {
    id: `cert-${Date.now().toString(36)}`,
    date: (body.date || "2026").toUpperCase(),
    type: body.type || "Certification",
    title: body.title,
    issuer: body.issuer || "",
    description: body.description || "",
    skills: Array.isArray(body.skills) ? body.skills : [],
    credentialId: body.credentialId || "",
    verifyUrl: body.verifyUrl || "",
    image: body.image || "/images/real/cert-microsoft.jpg",
  };
  db.certifications.unshift(newCert);
  writeDb(db);
  return res
    .status(201)
    .json({ certification: newCert, certifications: db.certifications });
});

app.put("/api/certifications/:id", requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.certifications.findIndex((c) => c.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "Certificate not found." });
  }
  db.certifications[idx] = {
    ...db.certifications[idx],
    ...(req.body || {}),
    id: req.params.id,
  };
  writeDb(db);
  return res.json({
    certification: db.certifications[idx],
    certifications: db.certifications,
  });
});

app.delete("/api/certifications/:id", requireAdmin, (req, res) => {
  const db = readDb();
  db.certifications = db.certifications.filter((c) => c.id !== req.params.id);
  writeDb(db);
  return res.json({ certifications: db.certifications });
});

// Activities CRUD
app.post("/api/activities", requireAdmin, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  if (!body.title) {
    return res.status(400).json({ error: "Activity title is required." });
  }
  const newAct = {
    id: `act-${Date.now().toString(36)}`,
    title: body.title,
    org: body.org || "",
    period: body.period || "2026",
    description: body.description || "",
    image: body.image || "/images/real/sadeep-portrait.jpg",
  };
  db.activities.unshift(newAct);
  writeDb(db);
  return res.status(201).json({ activity: newAct, activities: db.activities });
});

app.delete("/api/activities/:id", requireAdmin, (req, res) => {
  const db = readDb();
  db.activities = db.activities.filter((a) => a.id !== req.params.id);
  writeDb(db);
  return res.json({ activities: db.activities });
});

// Contact messages + instant Gmail alert when configured
app.post("/api/contact", async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }
  const db = readDb();
  const entry = {
    id: `msg-${Date.now().toString(36)}`,
    name: String(name).trim(),
    email: String(email).trim(),
    subject: String(subject || "Portfolio Inquiry").trim(),
    message: String(message).trim(),
    createdAt: new Date().toISOString(),
  };
  db.messages.unshift(entry);
  writeDb(db);

  let emailSent = false;
  const smtpUser = db.mailConfig?.smtpUser || process.env.SMTP_USER;
  const smtpPass = db.mailConfig?.smtpPass || process.env.SMTP_PASS;
  const notifyEmail =
    db.mailConfig?.notifyEmail || db.profile?.email || PROFILE.email;

  if (smtpUser && smtpPass && notifyEmail) {
    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from: `"Portfolio Contact" <${smtpUser}>`,
        to: notifyEmail,
        replyTo: entry.email,
        subject: `[Portfolio Inquiry] ${entry.subject} — ${entry.name}`,
        text: `New message from ${entry.name} (${entry.email}):\n\n${entry.message}`,
      });
      emailSent = true;
    } catch (mailErr) {
      console.error("Email alert failed:", mailErr?.message);
    }
  }

  return res.status(201).json({ ok: true, id: entry.id, emailSent });
});

app.get("/api/messages", requireAdmin, (_req, res) => {
  const db = readDb();
  res.json({ messages: db.messages });
});

app.delete("/api/messages/:id", requireAdmin, (req, res) => {
  const db = readDb();
  db.messages = db.messages.filter((m) => m.id !== req.params.id);
  writeDb(db);
  res.json({ messages: db.messages });
});

// Serve built production frontend if dist exists
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get(/^\/(?!api|uploads).*/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err?.message || "Server error" });
});

app.listen(PORT, () => {
  console.log(`Portfolio backend listening on http://localhost:${PORT}`);
});
