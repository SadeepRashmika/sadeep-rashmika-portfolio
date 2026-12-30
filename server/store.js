import "dotenv/config";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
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
const LOCAL_SA_PATH = path.join(__dirname, "firebase-service-account.json");
export const UPLOAD_DIR = process.env.VERCEL
  ? "/tmp/uploads"
  : path.join(ROOT_DIR, "public", "uploads");

try {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
} catch {
  // Ignore on read-only serverless filesystem when Firestore is active
}

export function createSeedData() {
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

function normalizeState(parsed) {
  const seed = createSeedData();
  return {
    profile: parsed.profile || seed.profile,
    skills: parsed.skills || seed.skills,
    projects: parsed.projects || seed.projects,
    activities: parsed.activities || seed.activities,
    certifications: parsed.certifications || seed.certifications,
    messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    analytics: parsed.analytics || seed.analytics,
    mailConfig: parsed.mailConfig || seed.mailConfig,
  };
}

function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (raw && raw.trim()) {
    try {
      return JSON.parse(raw);
    } catch {
      try {
        return JSON.parse(Buffer.from(raw, "base64").toString("utf8"));
      } catch (err) {
        console.error("Invalid FIREBASE_SERVICE_ACCOUNT JSON:", err.message);
      }
    }
  }

  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return {
      project_id: process.env.FIREBASE_PROJECT_ID,
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
      private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    };
  }

  if (fs.existsSync(LOCAL_SA_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(LOCAL_SA_PATH, "utf8"));
    } catch (err) {
      console.error("Invalid local firebase-service-account.json:", err.message);
    }
  }

  return null;
}

let firestore = null;
let storageBucket = null;
let storageMode = "local-json";

const sa = loadServiceAccount();
if (sa) {
  try {
    const bucketName =
      process.env.FIREBASE_STORAGE_BUCKET ||
      (sa.project_id ? `${sa.project_id}.firebasestorage.app` : undefined);

    if (getApps().length === 0) {
      initializeApp({
        credential: cert(sa),
        ...(bucketName ? { storageBucket: bucketName } : {}),
      });
    }

    firestore = getFirestore();
    firestore.settings({ ignoreUndefinedProperties: true });
    if (process.env.FIREBASE_STORAGE_BUCKET) {
      storageBucket = getStorage().bucket();
    }
    storageMode = "firebase";
    console.log(`Firebase Firestore connected (project: ${sa.project_id})`);
  } catch (err) {
    console.error("Firebase init failed, using local JSON fallback:", err.message);
    firestore = null;
    storageMode = "local-json";
  }
}

export function getStorageMode() {
  return storageMode;
}

export async function readDb() {
  if (firestore) {
    const docRef = firestore.collection("portfolio").doc("site_state");
    const snap = await docRef.get();
    if (!snap.exists) {
      const initial = fs.existsSync(DB_PATH)
        ? normalizeState(JSON.parse(fs.readFileSync(DB_PATH, "utf8")))
        : createSeedData();
      await docRef.set(initial);
      return initial;
    }
    return normalizeState(snap.data());
  }

  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
  return normalizeState(JSON.parse(fs.readFileSync(DB_PATH, "utf8")));
}

export async function writeDb(data) {
  const clean = normalizeState(data);
  if (firestore) {
    await firestore.collection("portfolio").doc("site_state").set(clean);
    return;
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(clean, null, 2), "utf8");
}

export async function saveUploadedFile(file) {
  const ext = path.extname(file.originalname || ".bin").toLowerCase() || ".bin";
  const safeBase = path
    .basename(file.originalname || "media", ext)
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .slice(0, 32);
  const filename = `${Date.now()}-${safeBase}${ext}`;

  if (firestore) {
    if (storageBucket) {
      const remoteFile = storageBucket.file(`portfolio/${filename}`);
      await remoteFile.save(file.buffer, {
        metadata: { contentType: file.mimetype || "application/octet-stream" },
      });
      await remoteFile.makePublic();
      return {
        filename,
        url: `https://storage.googleapis.com/${storageBucket.name}/portfolio/${filename}`,
        size: file.size,
        mimetype: file.mimetype,
      };
    }

    // Spark-friendly zero-card persistence: store files <= 900KB in Firestore media collection
    if (file.size <= 900 * 1024) {
      const id = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}`;
      await firestore.collection("portfolio_media").doc(id).set({
        filename,
        mimetype: file.mimetype || "application/octet-stream",
        size: file.size,
        data: file.buffer.toString("base64"),
        createdAt: new Date().toISOString(),
      });
      return {
        filename,
        url: `/api/media/${id}`,
        size: file.size,
        mimetype: file.mimetype,
      };
    }

    throw new Error(
      "File exceeds 900KB Firestore limit. Add FIREBASE_STORAGE_BUCKET for large files or use a YouTube link for videos."
    );
  }

  const dest = path.join(UPLOAD_DIR, filename);
  fs.writeFileSync(dest, file.buffer);
  return {
    filename,
    url: `/uploads/${filename}`,
    size: file.size,
    mimetype: file.mimetype,
  };
}

export async function readMediaById(id) {
  if (!firestore) return null;
  const snap = await firestore.collection("portfolio_media").doc(id).get();
  if (!snap.exists) return null;
  const doc = snap.data();
  return {
    mimetype: doc.mimetype || "application/octet-stream",
    buffer: Buffer.from(doc.data || "", "base64"),
  };
}
