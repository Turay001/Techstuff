import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./portal.css";

/* ============================================================
   SETUP: paste your deployed Google Apps Script Web App URL here.
   (Deploy > New deployment > Web app > copy the URL ending in /exec)
   While this is unchanged, the form runs in preview mode and
   nothing is sent anywhere. In preview, the unlock code is TS-VER-000000.
   ============================================================ */
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzZyNBTKFAssILpae_0GAFmPVjo5HyCObncdqQp2hFCcl29Z1_gI9vdfZmgCfN1Ou94-w/exec";

/* Official production configuration. Keep idYear, WEEKS and the lists below
   in sync with CONFIG / ALLOWED in Code.gs. Exact session times were not supplied. */
const CONFIG = {
  idYear: "TS-OS-2026",                   // registration IDs are TS-OS-2026-XXXX (legacy TS2026 scans still work)
  classTitle: "TechStuff OS Installation MasterClass",
  deadline: "2026-12-30",
  deadlineLabel: "30 December 2026",
  startDate: "2027-01-02",                // interpreted from the supplied 2nd/01/207
  startLabel: "2 January 2027",
  classDays: "5 days per week",
  durationDays: 10,                       // 10 class days at 5 days per week
  durationWeeks: 2,
  maxParticipants: 100,
  fee: "NLe450",
  orangeMoney: { number: "+23274260405", name: "Alimamy Turay" },
  supportContact: "+23274260405",
  supportContactDisplay: "074 260 405",
  whatsappGroupUrl: "https://chat.whatsapp.com/K8c4mI0hq026SCY2LaL6cn?s=cl&p=a&iam=2",
  paymentVerifier: "TechStuff Academy",
  sessionLabel: "5 days per week - 10 days over 2 weeks",
  /* Internal value kept in sync with the deployed Apps Script ALLOWED.sessions.
     The backend now accepts the clean label, so new registrations no longer
     store the legacy "(time to be confirmed)" suffix. */
  sessionValue: "5 days per week - 10 days over 2 weeks",
};

function publicSessionLabel(value) {
  return String(value || "").replace(/\s*\((?:time\s+)?to be confirmed\)/i, "").trim();
}

const IS_PREVIEW = !GOOGLE_SCRIPT_URL || /PASTE_YOUR/i.test(GOOGLE_SCRIPT_URL);
const FRONTEND_CONFIG_PROBLEMS = [];
if (/XXX/i.test(CONFIG.fee)) FRONTEND_CONFIG_PROBLEMS.push("the course fee");
if (/\bXX\b|XXX/i.test(CONFIG.orangeMoney.number)) FRONTEND_CONFIG_PROBLEMS.push("the Orange Money number");
if (CONFIG.idYear !== "TS-OS-2026") FRONTEND_CONFIG_PROBLEMS.push("the registration ID year");
if (!(CONFIG.maxParticipants > 0)) FRONTEND_CONFIG_PROBLEMS.push("the participant limit");
const LIVE_CONFIG_READY = FRONTEND_CONFIG_PROBLEMS.length === 0;
const MAX_BYTES = 5 * 1024 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE_RE = /^TS-VER-\d{4,6}$/; // 6-digit codes are issued; older 4-5 digit codes still verify

const SKILLS = [
  { id: "Beginner", icon: "Sprout", desc: "New to installing operating systems." },
  { id: "Intermediate", icon: "TrendingUp", desc: "Have installed an OS before, want more confidence." },
  { id: "Advanced", icon: "Rocket", desc: "Comfortable with BIOS and want deeper partitioning skills." },
];
const TRACKS = [
  { id: "Windows 10/11", icon: "Monitor", desc: "Clean installation, start to finish." },
  { id: "Ubuntu/Linux", icon: "Terminal", desc: "Install and set up a Linux desktop." },
  { id: "Dual-Booting", icon: "Layers", desc: "Windows and Linux on one machine." },
  { id: "Bootable Media & Partitioning", icon: "Usb", desc: "USB creation and disk partitioning." },
];
const WEEKS = [
  { n: 1, days: "Days 1-5", title: "Foundations and installation", items: ["Bootable media", "BIOS/UEFI setup", "Windows installation", "Linux installation"] },
  { n: 2, days: "Days 6-10", title: "Advanced setup and repair", items: ["Dual-booting", "Disk partitioning", "Troubleshooting", "Drivers"] },
];
const COHORTS = [
  { id: CONFIG.sessionValue, icon: "CalendarDays", desc: "Session times are shared with registered participants before the class starts." },
];
const OS_SUGGESTIONS = ["Windows 11", "Windows 10", "Windows 7", "Ubuntu / Linux", "macOS", "No OS installed", "Not sure"];

/* The form is presented as one horizontal carousel at a time. The order below
   matches the original six sections, plus a final read-only review step. */
const STEPS = [
  { id: "participant", title: "Participant details", short: "Details", icon: "User" },
  { id: "hardware", title: "Hardware and readiness", short: "Hardware", icon: "Laptop" },
  { id: "tracks", title: "Course track and experience", short: "Tracks", icon: "Layers" },
  { id: "schedule", title: "Class schedule", short: "Schedule", icon: "CalendarDays" },
  { id: "payment", title: "Payment by Orange Money", short: "Payment", icon: "Smartphone" },
  { id: "photo", title: "Passport photo", short: "Photo", icon: "Camera" },
  { id: "review", title: "Review and submit", short: "Review", icon: "ClipboardCheck" },
];
/* Fields whose validation belongs to each carousel step. `org` is optional and
   the honeypot is never surfaced; they stay on their original steps. */
const STEP_FIELDS = [
  ["name", "email", "phone"],
  ["laptop", "model", "os"],
  ["skill", "tracks"],
  ["session"],
  ["receipt", "additionalImage"],
  ["passportPhoto"],
  [],
];

const INITIAL = {
  name: "", email: "", phone: "+232 ", org: "",
  laptop: "", model: "", os: "",
  skill: "", tracks: [], session: "",
  website: "", /* honeypot: real people never see or fill this */
};

/* ---------- Refresh-safe draft ---------- */
/* Text fields live in localStorage so they restore immediately. Uploaded
   screenshots/photos are too large for localStorage, so they live in
   IndexedDB and are rebuilt as File objects when the page loads. */
const DRAFT_FIELDS_KEY = "techstuff-os-registration-draft-v1";
const DRAFT_DB_NAME = "techstuff-os-registration-draft";
const DRAFT_DB_VERSION = 1;
const DRAFT_FILE_STORE = "files";
const DRAFT_FILE_KEY = "current";
const DRAFT_SAVE_MS = 350;

function readDraftFields() {
  try {
    const raw = window.localStorage.getItem(DRAFT_FIELDS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

function writeDraftFields(data) {
  try { window.localStorage.setItem(DRAFT_FIELDS_KEY, JSON.stringify(data)); } catch (e) {}
}

function removeDraftFields() {
  try { window.localStorage.removeItem(DRAFT_FIELDS_KEY); } catch (e) {}
}

function openDraftDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error("IndexedDB is not available")); return; }
    const req = window.indexedDB.open(DRAFT_DB_NAME, DRAFT_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DRAFT_FILE_STORE)) db.createObjectStore(DRAFT_FILE_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Could not open draft storage"));
    req.onblocked = () => reject(new Error("Draft storage is blocked"));
  });
}

function idbGetDraftFiles() {
  return openDraftDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFT_FILE_STORE, "readonly");
    const req = tx.objectStore(DRAFT_FILE_STORE).get(DRAFT_FILE_KEY);
    let value = null;
    req.onsuccess = () => { value = req.result || null; };
    req.onerror = () => reject(req.error || new Error("Could not read draft files"));
    tx.oncomplete = () => { db.close(); resolve(value); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error("Could not read draft files")); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error("Draft read aborted")); };
  }));
}

function idbPutDraftFiles(value) {
  return openDraftDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFT_FILE_STORE, "readwrite");
    tx.objectStore(DRAFT_FILE_STORE).put(value, DRAFT_FILE_KEY);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error("Could not save draft files")); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error("Draft save aborted")); };
  }));
}

function idbDeleteDraftFiles() {
  return openDraftDb().then((db) => new Promise((resolve, reject) => {
    const tx = db.transaction(DRAFT_FILE_STORE, "readwrite");
    tx.objectStore(DRAFT_FILE_STORE).delete(DRAFT_FILE_KEY);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error("Could not clear draft files")); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error("Draft clear aborted")); };
  }));
}

function draftFileRecord(file) {
  return file ? { blob: file, name: file.name, type: file.type, lastModified: file.lastModified || Date.now() } : null;
}

function draftFileFromRecord(rec, fallbackName) {
  if (!rec || !rec.blob) return null;
  const name = rec.name || fallbackName;
  const type = rec.type || rec.blob.type || "image/jpeg";
  try {
    return new File([rec.blob], name, { type: type, lastModified: rec.lastModified || Date.now() });
  } catch (e) {
    try {
      const blob = rec.blob.slice(0, rec.blob.size, type);
      Object.defineProperty(blob, "name", { value: name });
      Object.defineProperty(blob, "lastModified", { value: rec.lastModified || Date.now() });
      return blob;
    } catch (e2) { return null; }
  }
}

function draftHasContent(v, receipt, additionalImage, passportPhoto) {
  if (receipt || additionalImage || passportPhoto) return true;
  if (Array.isArray(v.tracks) && v.tracks.length) return true;
  const fields = ["name", "email", "org", "model", "os", "skill", "laptop", "session"];
  if (fields.some((k) => String(v[k] || "").trim())) return true;
  return String(v.phone || "").replace(/\s+/g, "") !== "+232";
}

function loadDraft() {
  const raw = readDraftFields();
  if (!raw || typeof raw !== "object") return null;
  const v = Object.assign({}, INITIAL, raw.v && typeof raw.v === "object" ? raw.v : {});
  v.website = "";
  if (!Array.isArray(v.tracks)) v.tracks = [];
  v.tracks = v.tracks.filter((t) => TRACKS.some((x) => x.id === t));
  if (!SKILLS.some((s) => s.id === v.skill)) v.skill = "";
  /* Normalise drafts saved before the backend accepted the clean session label. */
  v.session = publicSessionLabel(v.session);
  if (!COHORTS.some((c) => c.id === v.session)) v.session = "";
  if (v.laptop !== "yes" && v.laptop !== "no") v.laptop = "";
  ["name", "email", "phone", "org", "model", "os"].forEach((k) => {
    if (typeof v[k] !== "string") v[k] = INITIAL[k];
  });
  const step = Number.isInteger(raw.step) ? Math.max(0, Math.min(STEPS.length - 1, raw.step)) : 0;
  const maxVisited = Number.isInteger(raw.maxVisited)
    ? Math.max(step, Math.min(STEPS.length - 1, raw.maxVisited))
    : step;
  return { v, step, maxVisited };
}

function makeRegId() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return CONFIG.idYear + "-" + out;
}
function normCode(s) {
  const t = String(s || "").toUpperCase().replace(/\s+/g, "");
  return /^\d{4,6}$/.test(t) ? "TS-VER-" + t : t;
}
function fmtSize(b) { return b < 1024 * 1024 ? Math.max(1, Math.round(b / 1024)) + " KB" : (b / 1024 / 1024).toFixed(1) + " MB"; }
function prefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}
function imageFileError(file) {
  const okType = /^image\/(jpeg|png|webp)$/.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!okType) return "Upload a .jpg, .png or .webp image.";
  if (file.size > MAX_BYTES) return "That file is " + fmtSize(file.size) + ". The limit is 5 MB.";
  return "";
}

function validate(v, receipt, receiptError, additionalImageError, passportPhoto, passportPhotoError) {
  const e = {};
  if (v.name.trim().length < 3 || /[<>]/.test(v.name)) e.name = "Enter your full name.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid email address. Your confirmation is sent here.";
  const digits = v.phone.replace(/[\s().-]/g, "");
  if (!/^\+\d{8,15}$/.test(digits)) e.phone = "Use international format, for example +232 76 123456.";
  else if (digits.indexOf("+232") === 0 && digits.length !== 12) e.phone = "Sierra Leone numbers have 8 digits after +232.";
  if (!v.laptop) e.laptop = "Tell us whether you will bring your own laptop.";
  if (v.laptop === "yes") {
    if (!v.model.trim()) e.model = "Enter your laptop brand and model.";
    if (!v.os.trim()) e.os = "Enter the operating system currently installed, or write None.";
  }
  if (!v.skill) e.skill = "Choose your skill level.";
  if (v.tracks.length === 0) e.tracks = "Select at least one track.";
  if (!v.session) e.session = "Choose the class schedule.";
  if (receiptError) e.receipt = receiptError;
  else if (!receipt) e.receipt = "Upload your Orange Money payment screenshot.";
  if (additionalImageError) e.additionalImage = additionalImageError;
  if (passportPhotoError) e.passportPhoto = passportPhotoError;
  else if (!passportPhoto) e.passportPhoto = "Upload your passport photo. It is required for your certificate.";
  return e;
}
const FIELD_ORDER = ["name", "email", "phone", "laptop", "model", "os", "skill", "tracks", "session", "receipt", "additionalImage", "passportPhoto"];

/* ---------- Backend calls ---------- */
let MOCK = null; /* preview mode only */

async function callScript(payload, timeoutMs) {
  if (IS_PREVIEW) {
    await new Promise((r) => setTimeout(r, 1100));
    if (payload.action === "submit_pending") {
      MOCK = payload;
      return { status: "ok" };
    }
    if (payload.code === "TS-VER-000000") {
      const m = MOCK || { name: "Sample Student", phone: "+232 76 123456", org: "", laptop: "No", skill: "Beginner", tracks: ["Windows 10/11"], session: COHORTS[0].id };
      const id = makeRegId();
      const checkinUrl = GOOGLE_SCRIPT_URL && !/PASTE_YOUR/i.test(GOOGLE_SCRIPT_URL)
        ? GOOGLE_SCRIPT_URL + "?action=checkin&id=" + encodeURIComponent(id) + "&sig=preview-signature"
        : "";
      return { status: "ok", emailSent: true, alreadyVerified: false, registration: {
        regId: id, checkinUrl: checkinUrl, name: m.name, email: payload.email, phone: m.phone, org: m.org || "",
        laptop: m.laptop, model: m.laptopModel || "", os: m.currentOS || "", skill: m.skill, tracks: m.tracks, session: m.session,
      } };
    }
    return { status: "error", message: "Invalid verification code or email" };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    /* text/plain keeps this a "simple" request, so the browser skips the CORS preflight that Apps Script cannot answer. */
    const res = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST", redirect: "follow", signal: ctrl.signal,
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    try { return JSON.parse(text); } catch (e) { throw new Error("BAD_RESPONSE"); }
  } finally { clearTimeout(timer); }
}
function netMessage(err) {
  if (err && err.message === "BAD_RESPONSE") return "The server sent an unexpected reply. Check that the Web App is deployed with access set to Anyone, then try again.";
  if (err && err.name === "AbortError") return "The request took too long. Check your connection and try again.";
  return "We could not reach the registration server. Check your internet connection and try again.";
}

/* Reads the file, shrinks large screenshots to keep the upload fast, and returns base64 without the data: prefix. */
function readDataUrl(file) {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(file); });
}
function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
/* Browsers sometimes report an empty or non-standard MIME type. Derive it from the
   extension as a fallback so the backend accepts exactly jpeg/png/webp. */
function receiptMime(file) {
  const match = /\.([^.]+)$/.exec(String(file.name || ""));
  const ext = match ? match[1].toLowerCase() : "";
  const byExt = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" }[ext] || "";
  const byType = /^image\/(jpeg|png|webp)$/.test(String(file.type || "")) ? file.type : "";
  return byType || byExt || "image/jpeg";
}
function base64ByteCount(b64) {
  const s = String(b64 || "");
  const pad = s.endsWith("==") ? 2 : s.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor(s.length * 3 / 4) - pad);
}
async function prepareReceipt(file, baseName = "receipt") {
  const dataUrl = await readDataUrl(file);
  const base = file.name.replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "_").slice(0, 40) || baseName;
  const b64 = String(dataUrl).split(",")[1];
  const raw = {
    filename: file.name, mimeType: receiptMime(file), base64: b64,
    bytes: file.size, width: 0, height: 0,
  };
  try {
    const img = await loadImage(dataUrl);
    raw.width = img.naturalWidth; raw.height = img.naturalHeight;
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    if (scale === 1 && file.size <= 1.5 * 1024 * 1024) return raw;
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    const outB64 = c.toDataURL("image/jpeg", 0.85).split(",")[1];
    return {
      filename: base + ".jpg", mimeType: "image/jpeg", base64: outB64,
      bytes: base64ByteCount(outB64), width: c.width, height: c.height,
    };
  } catch (e) { return raw; }
}

/* ---------- Icons (Lucide) ---------- */
function Icon({ name, size = 18, className = "", strokeWidth = 2 }) {
  const lib = window.lucide && window.lucide.icons;
  const node = lib && lib[name];
  if (!node) return <span aria-hidden="true" style={{ display: "inline-block", width: size, height: size }} />;
  const children = Array.isArray(node[0]) ? node : (node[2] || []);
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
      className={"shrink-0 " + className} aria-hidden="true" focusable="false">
      {children.map((c, i) => React.createElement(c[0], Object.assign({ key: i }, c[1])))}
    </svg>
  );
}

/* ---------- Form building blocks ---------- */
const inputCls = (err) =>
  "w-full rounded-lg border bg-surface px-3.5 py-2.5 pr-10 text-[15px] text-ink placeholder:text-mute/70 transition focus:outline-none focus:ring-2 focus:ring-brand " +
  (err ? "border-bad" : "border-line");
const btnPrimary = "flex w-full items-center justify-center gap-2 rounded-xl bg-solid px-5 py-3.5 text-[15px] font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface";
const btnGhost = "inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-[15px] font-semibold text-ink transition hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

function Field({ id, label, required, optional, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium text-ink">
        {label}
        {required ? <span className="text-bad" aria-hidden="true">*</span> : null}
        {optional ? <span className="text-xs font-normal text-mute">Optional</span> : null}
      </label>
      {children}
      {error ? (
        <p id={id + "-msg"} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-bad">
          <Icon name="CircleAlert" size={14} />{error}
        </p>
      ) : (
        <p id={id + "-msg"} className={hint ? "mt-1.5 text-xs text-mute" : "hidden"}>{hint || ""}</p>
      )}
    </div>
  );
}

function TextInput({ id, value, onChange, onBlur, error, valid, list, className = "", ...rest }) {
  return (
    <div className="relative">
      <input id={id} name={id} value={value} onChange={onChange} onBlur={onBlur} list={list}
        aria-invalid={error ? "true" : "false"} aria-describedby={id + "-msg"}
        className={inputCls(error) + (className ? " " + className : "")} {...rest} />
      {valid && !error ? (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ok"><Icon name="CircleCheck" size={18} /></span>
      ) : null}
    </div>
  );
}

function Section({ step, title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <header className="mb-6 flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-soft font-mono text-sm font-semibold text-brand">{step}</span>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold leading-tight text-ink">{title}</h2>
          <p className="mt-0.5 text-sm text-mute">{subtitle}</p>
        </div>
      </header>
      <div className="space-y-6">{children}</div>
    </section>
  );
}

function Group({ id, legend, required, error, hint, children }) {
  return (
    <fieldset id={id + "-group"} tabIndex={-1} aria-describedby={error ? id + "-group-msg" : undefined} className="min-w-0 focus:outline-none">
      <legend className="mb-2 flex items-baseline gap-2 text-sm font-medium text-ink">
        {legend}{required ? <span className="text-bad" aria-hidden="true">*</span> : null}
        {hint ? <span className="text-xs font-normal text-mute">{hint}</span> : null}
      </legend>
      {children}
      {error ? (
        <p id={id + "-group-msg"} role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-bad"><Icon name="CircleAlert" size={14} />{error}</p>
      ) : null}
    </fieldset>
  );
}

function OptionCard({ type, name, value, checked, onChange, icon, title, desc }) {
  return (
    <label className="relative block cursor-pointer">
      <input type={type} name={name} value={value} checked={checked} onChange={onChange} className="peer sr-only" />
      <div className={"flex h-full items-start gap-3 rounded-xl border p-4 transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand " +
        (checked ? "border-brand bg-soft" : "border-line bg-surface hover:border-brand")}>
        <span className={"mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg " + (checked ? "bg-solid text-white" : "bg-surface2 text-brand")}>
          <Icon name={icon} size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-ink">{title}</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-mute">{desc}</span>
        </span>
        <span className={"mt-1 flex h-5 w-5 shrink-0 items-center justify-center border " + (type === "radio" ? "rounded-full " : "rounded-md ") +
          (checked ? "border-brand bg-solid text-white" : "border-line bg-surface text-transparent")}>
          <Icon name="Check" size={13} strokeWidth={3} />
        </span>
      </div>
    </label>
  );
}

function Collapse({ open, children }) {
  return (
    <div className="collapse-grid" data-open={open ? "true" : "false"}>
      <div className="collapse-inner" aria-hidden={open ? "false" : "true"} inert={open ? undefined : ""}>{children}</div>
    </div>
  );
}

function DetailRow({ label, value, mono }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-2 last:border-b-0">
      <dt className="text-sm text-mute">{label}</dt>
      <dd className={"text-right text-sm font-semibold text-ink " + (mono ? "font-mono" : "")}>{value}</dd>
    </div>
  );
}

/* Progress is a compact bar on phones and a clickable step rail on larger
   screens. Completed steps can be revisited; future steps stay locked. */
function StepProgress({ steps, current, maxVisited, onSelect }) {
  const label = "Step " + (current + 1) + " of " + steps.length + ": " + steps[current].title;
  const pct = Math.round(((current + 1) / steps.length) * 100);
  const complete = current >= steps.length - 1 ? 100 : Math.round((current / steps.length) * 100);
  return (
    <nav aria-label="Registration progress" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p aria-live="polite" className="min-w-0 text-sm font-semibold text-ink">{label}</p>
        <p className="hidden shrink-0 text-xs text-mute sm:block">{complete}% complete</p>
      </div>
      <div role="progressbar" aria-label="Registration progress" aria-valuemin={1} aria-valuemax={steps.length}
        aria-valuenow={current + 1} aria-valuetext={label} className="sr-only" />
      <div aria-hidden="true" className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface2 sm:hidden">
        <div className="h-full rounded-full bg-solid transition-[width] duration-300" style={{ width: pct + "%" }} />
      </div>
      <ol className="mt-4 hidden items-center gap-1 sm:flex">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          const reachable = i <= maxVisited;
          return (
            <li key={s.id} className="flex min-w-0 flex-1 items-center gap-1.5 last:flex-none">
              <button type="button" onClick={() => onSelect(i)} disabled={!reachable}
                aria-current={active ? "step" : undefined} aria-label={(i + 1) + " " + s.title + ", step " + (i + 1) + " of " + steps.length}
                className={"inline-flex min-w-0 items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed " +
                  (active ? "bg-soft text-brand" : reachable ? "text-ink hover:bg-surface2" : "text-mute/60")}>
                <span className={"flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] " +
                  (done ? "border-solid bg-solid text-white" : active ? "border-brand bg-brand text-white" : "border-line bg-surface2 text-mute")}>
                  {done ? <Icon name="Check" size={13} strokeWidth={3} /> : i + 1}
                </span>
                {" "}
                <span className="hidden truncate lg:block">{s.title}</span>
              </button>
              {i < steps.length - 1 ? <span aria-hidden="true" className="h-px min-w-2 flex-1 bg-line" /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ReviewBlock({ title, step, onEdit, children }) {
  return (
    <div className="rounded-xl border border-line bg-surface2 p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{title}</p>
        <button type="button" onClick={onEdit} aria-label={"Edit " + title}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-brand transition hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
          <Icon name="Pencil" size={13} />Edit
        </button>
      </div>
      <dl>{children}</dl>
    </div>
  );
}

function Notice({ tone, icon, children }) {
  const cls = tone === "ok" ? "bg-ok-bg text-ok" : tone === "warn" ? "bg-warn-bg text-warn-fg" : "border border-bad text-bad";
  return (
    <div role={tone === "bad" ? "alert" : undefined} className={"flex items-start gap-3 rounded-xl p-4 text-sm " + cls}>
      <Icon name={icon} size={19} className="mt-0.5" /><div className="min-w-0 break-words">{children}</div>
    </div>
  );
}

/* ---------- Schedule ---------- */
function Curriculum() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {WEEKS.map((w) => (
        <div key={w.n} className="rounded-xl border border-line bg-surface2 p-4">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-brand">Week {w.n} &middot; {w.days}</p>
          <p className="mt-1 text-[15px] font-semibold text-ink">{w.title}</p>
          <ul className="mt-3 space-y-1.5 text-sm text-ink">
            {w.items.map((it) => (
              <li key={it} className="flex items-center gap-2"><Icon name="Check" size={14} className="text-brand" />{it}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* ---------- Orange Money + receipt ---------- */
function OrangeMoneyPanel() {
  const steps = [
    "Complete and submit the registration form on this page.",
    "Pay " + CONFIG.fee + " via Orange Money to the account below.",
    "Take a clear screenshot of the confirmation message (amount, number, transaction ID and date).",
    "Upload the screenshot here. TechStuff verifies it and sends your Unique Verification Code by WhatsApp or SMS.",
  ];
  return (
    <div className="rounded-xl border border-line bg-surface2 p-4 sm:p-5">
      <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink"><Icon name="Smartphone" size={16} className="text-brand" />Pay with Orange Money</p>
      <dl className="mb-4 rounded-lg border border-line bg-surface px-4 py-1">
        <DetailRow label="Registration fee" value={CONFIG.fee} />
        <DetailRow label="Payment number" value={CONFIG.orangeMoney.number} mono />
        <DetailRow label="Account name" value={CONFIG.orangeMoney.name} />
        <DetailRow label="Call / WhatsApp" value={CONFIG.supportContactDisplay} />
      </dl>
      <div className="mb-4 space-y-3">
        <Notice tone="warn" icon="CircleAlert">
          <p className="font-semibold">Important</p>
          <p className="mt-0.5">Joining the WhatsApp group alone does not complete your registration. Participants must complete the registration form and payment process.</p>
        </Notice>
        <Notice tone="warn" icon="Info">
          Submitting this form does not confirm your payment or reserve a seat. Your registration is only confirmed after TechStuff verifies your Orange Money receipt and you complete verification with the code sent to you.
        </Notice>
      </div>
      <ol className="space-y-2 text-sm text-ink">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-soft font-mono text-[11px] font-semibold text-brand">{i + 1}</span>
            <span className="min-w-0">{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Dropzone({ receipt, error, onFile, onRemove, id = "receipt", title = "Drop your screenshot here, or click to choose", alt = "Preview of your uploaded image", hint = "Check that the amount and transaction ID are readable." }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);
  const drop = (e) => {
    e.preventDefault(); setDrag(false);
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) onFile(f);
  };
  return (
    <div>
      <input ref={inputRef} id={id} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" className="peer sr-only"
        aria-invalid={error ? "true" : "false"} aria-describedby={error ? id + "-msg" : undefined}
        onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) onFile(f); e.target.value = ""; }} />
      {receipt ? (
        <div className="fade-in flex flex-col gap-4 rounded-xl border border-line bg-surface p-3 sm:flex-row sm:items-center">
          <img src={receipt.url} alt={alt} className="max-h-64 w-full rounded-lg border border-line bg-surface2 object-contain sm:h-32 sm:w-32" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 break-all text-sm font-semibold text-ink"><Icon name="CircleCheck" size={16} className="text-ok" />{receipt.file.name}</p>
            <p className="mt-0.5 text-xs text-mute">{fmtSize(receipt.file.size)}. {hint}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-brand">
                <Icon name="Upload" size={14} />Replace
              </label>
              <button type="button" onClick={onRemove} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-bad hover:text-bad focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                <Icon name="X" size={14} />Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label htmlFor={id}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={drop}
          className={"flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-9 text-center transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand " +
            (drag ? "border-brand bg-soft" : error ? "border-bad bg-surface" : "border-line bg-surface hover:border-brand")}>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-soft text-brand"><Icon name="Upload" size={20} /></span>
          <span className="text-[15px] font-semibold text-ink">{title}</span>
          <span className="text-xs text-mute">.jpg, .png or .webp, up to 5 MB</span>
        </label>
      )}
      {error ? (
        <p id={id + "-msg"} role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-medium text-bad"><Icon name="CircleAlert" size={14} />{error}</p>
      ) : null}
    </div>
  );
}

/* ---------- Hero ---------- */
function Hero() {
  const pills = [["Wrench", "Hands-On Practical"], ["CalendarDays", CONFIG.durationDays + "-Day Intensive"], ["Users", CONFIG.maxParticipants + " Seats Max"], ["CalendarDays", CONFIG.classDays]];
  const outcomes = [
    "Bootable USB preparation.",
    "Essential OS installation procedures.",
    "Basic troubleshooting.",
    "Confidence handling software installation.",
    "Practical problem-solving skills.",
  ];
  return (
    <header className="hero">
      <div className="gutter mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-hero-line bg-hero-chip py-1.5 pl-1.5 pr-4">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-solid text-white"><Icon name="Terminal" size={15} /></span>
            <span className="font-display text-sm font-semibold tracking-wide">TECHSTUFF</span>
            <span className="text-xs text-hero-mute">Tech Academy</span>
          </div>
          <p className="mt-5 inline-flex items-center rounded-full border border-hero-line bg-hero-chip px-3 py-1 text-xs font-semibold tracking-wide text-hero-accent">
            Registration fee reduced
          </p>
          <h1 className="mt-4 font-display text-[2rem] font-bold leading-[1.1] tracking-tight sm:text-5xl">
            {CONFIG.classTitle}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-hero-mute">
            This is more than just installing an operating system. In this hands-on class you will learn practical skills you can use on real computers.
          </p>
          <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-hero-mute">Now only</p>
              <p className="font-display text-4xl font-bold tracking-tight text-hero-accent sm:text-5xl">{CONFIG.fee}</p>
            </div>
            <div className="rounded-xl border border-hero-line bg-hero-chip px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-hero-mute">Registration closes</p>
              <p className="mt-1 text-sm font-semibold text-hero-fg">{CONFIG.deadlineLabel}</p>
            </div>
          </div>
          <ul className="mt-6 space-y-2" aria-label="Learning outcomes">
            {outcomes.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-hero-fg">
                <Icon name="BadgeCheck" size={16} className="mt-0.5 shrink-0 text-hero-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2">
            {pills.map((p) => (
              <li key={p[1]} className="inline-flex items-center gap-2 rounded-full border border-hero-line bg-hero-chip px-3.5 py-1.5 text-[13px] font-medium">
                <Icon name={p[0]} size={14} className="text-hero-accent" />{p[1]}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 rounded-xl border border-hero-line bg-hero-chip p-4 font-mono text-[13px] leading-7 shadow-lg sm:p-5">
          <p className="text-hero-mute"><span className="text-hero-accent">techstuff@lab</span> ~ $ install --guided</p>
          {["Prepare a bootable USB drive", "Install an operating system", "Troubleshoot common issues", "Build real problem-solving confidence"].map((l) => (
            <p key={l}><span className="text-hero-ok">[ OK ]</span> <span className="text-hero-fg">{l}</span></p>
          ))}
          <p className="text-hero-mute">Skills ready<span className="ml-1 inline-block h-4 w-2 translate-y-0.5 bg-hero-accent" aria-hidden="true"></span></p>
        </div>
      </div>
    </header>
  );
}

/* ---------- Stage 2: verify code ---------- */
function VerifyBox({ initialEmail, onVerified }) {
  const [email, setEmail] = useState(initialEmail || "");
  const [code, setCode] = useState("");
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const emailErr = EMAIL_RE.test(email.trim()) ? "" : "Enter the email you registered with.";
  const codeErr = CODE_RE.test(normCode(code)) ? "" : "Enter your 6-digit code, for example TS-VER-849213.";

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, code: true }); setErr("");
    if (emailErr || codeErr) return;
    setBusy(true);
    try {
      const res = await callScript({ action: "verify_code", email: email.trim(), code: normCode(code) }, 30000);
      if (res && res.status === "ok" && res.registration) onVerified(res);
      else setErr((res && res.message) || "Invalid verification code or email");
    } catch (ex) { setErr(netMessage(ex)); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="v-email" label="Email" required error={touched.email ? emailErr : ""}>
          <TextInput id="v-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched((t) => Object.assign({}, t, { email: true }))}
            error={touched.email ? emailErr : ""} autoComplete="email" inputMode="email" placeholder="you@example.com" />
        </Field>
        <Field id="v-code" label="Unique Verification Code" required error={touched.code ? codeErr : ""}>
          <TextInput id="v-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} onBlur={() => setTouched((t) => Object.assign({}, t, { code: true }))}
            error={touched.code ? codeErr : ""} autoComplete="off" autoCapitalize="characters" spellCheck="false" placeholder="TS-VER-849213" className="font-mono" />
        </Field>
      </div>
      {err ? <Notice tone="bad" icon="CircleAlert">{err}</Notice> : null}
      <button type="submit" disabled={busy} className={btnPrimary}>
        {busy ? (<><Icon name="LoaderCircle" size={18} className="animate-spin" />Verifying...</>) : (<><Icon name="KeyRound" size={18} />Verify &amp; Complete Registration</>)}
      </button>
    </form>
  );
}

function PendingView({ info, onVerified }) {
  return (
    <div className="space-y-5">
      <article className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-hero-bg px-5 py-4 text-hero-fg sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-solid text-white"><Icon name="Terminal" size={16} /></span>
            <div>
              <p className="font-display text-sm font-semibold tracking-wide">TECHSTUFF</p>
              <p className="text-xs text-hero-mute">OS Installation Masterclass</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hero-line bg-hero-chip px-3 py-1 text-xs font-medium">
            <Icon name="Hourglass" size={13} className="text-hero-accent" />On Hold
          </span>
        </div>
        <div className="p-5 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-ink">Payment under review</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-mute">
            TechStuff is verifying your Orange Money receipt. Your registration stays on hold until that is done. Once your payment is confirmed, we send your Unique Verification Code to <strong className="text-ink">{info.phone}</strong> by WhatsApp or SMS.
          </p>
          {info.notice ? <div className="mt-4"><Notice tone="warn" icon="Info">{info.notice}</Notice></div> : null}
          <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_auto]">
            <dl className="grid min-w-0 gap-x-8 gap-y-4 sm:grid-cols-2">
              <div className="min-w-0"><dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">Participant</dt><dd className="mt-1 break-words text-[15px] font-medium text-ink">{info.name}</dd></div>
              <div className="min-w-0"><dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">Email</dt><dd className="mt-1 break-words text-[15px] font-medium text-ink">{info.email}</dd></div>
              <div className="min-w-0"><dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">Schedule</dt><dd className="mt-1 text-[15px] font-medium text-ink">{publicSessionLabel(info.session)}</dd></div>
              <div className="min-w-0"><dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">Skill level</dt><dd className="mt-1 text-[15px] font-medium text-ink">{info.skill}</dd></div>
              <div className="min-w-0"><dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">Hardware</dt><dd className="mt-1 break-words text-[15px] font-medium text-ink">{info.laptop === "yes" ? "Own laptop: " + info.model : "Shared lab workstation"}</dd></div>
              <div className="min-w-0"><dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">Payment</dt><dd className="mt-1 text-[15px] font-medium text-ink">Orange Money <span className="ml-1 rounded-full bg-warn-bg px-2 py-0.5 text-xs font-medium text-warn-fg">Pending</span></dd></div>
              <div className="min-w-0 sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">Target OS tracks</dt>
                <dd className="mt-2 flex flex-wrap gap-2">{info.tracks.map((t) => <span key={t} className="rounded-full bg-soft px-3 py-1 text-[13px] font-medium text-brand">{t}</span>)}</dd>
              </div>
            </dl>
            {info.receiptUrl || info.additionalImageUrl ? (
              <div className="flex w-full flex-row gap-4 sm:w-36 sm:flex-col">
                {info.receiptUrl ? (
                  <figure className="min-w-0 flex-1 sm:w-full">
                    <img src={info.receiptUrl} alt="Your submitted Orange Money screenshot" className="max-h-52 w-full rounded-lg border border-line bg-surface2 object-contain" />
                    <figcaption className="mt-1.5 text-center text-xs text-mute">Submitted receipt</figcaption>
                  </figure>
                ) : null}
                {info.additionalImageUrl ? (
                  <figure className="min-w-0 flex-1 sm:w-full">
                    <img src={info.additionalImageUrl} alt="Your submitted additional image" className="max-h-52 w-full rounded-lg border border-line bg-surface2 object-contain" />
                    <figcaption className="mt-1.5 text-center text-xs text-mute">Additional image</figcaption>
                  </figure>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </article>

      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-soft text-brand"><Icon name="KeyRound" size={18} /></span>
          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold leading-tight text-ink">Already received your Unique Verification Code?</h3>
            <p className="mt-0.5 text-sm text-mute">Enter it below to unlock and complete your registration. You can close this page and come back any time: use "Enter verification code" on the registration page with your email and code.</p>
          </div>
        </div>
        <VerifyBox initialEmail={info.email} onVerified={onVerified} />
        {IS_PREVIEW ? <p className="mt-3 text-xs text-warn-fg">Preview mode: use the code TS-VER-000000.</p> : null}
      </section>
    </div>
  );
}

function UnlockView({ onVerified, onBack }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
        <Icon name="ArrowLeft" size={16} />Back to registration
      </button>
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-soft text-brand"><Icon name="KeyRound" size={18} /></span>
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold leading-tight text-ink">Enter your verification code</h2>
          <p className="mt-0.5 text-sm text-mute">Use the email you registered with and the Unique Verification Code we sent you by WhatsApp or SMS.</p>
        </div>
      </div>
      <VerifyBox initialEmail="" onVerified={onVerified} />
      {IS_PREVIEW ? <p className="mt-3 text-xs text-warn-fg">Preview mode: use the code TS-VER-000000 with any valid email.</p> : null}
    </section>
  );
}

/* ---------- Signed check-in QR (client-side, level H) ---------- */
function CheckinQR({ url, regId, onCopy, copied }) {
  const canvasRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!url) { setError("Check-in QR is not available yet."); return; }
    const factory = window.qrcode;
    if (typeof factory !== "function") { setError("QR library did not load. Check your connection and reload."); return; }
    try {
      const qr = factory(0, "H"); // 0 = auto type, H = 30% error correction
      qr.addData(url);
      qr.make();
      const modules = qr.getModuleCount();
      const quiet = 4; // QR standard quiet zone, in modules
      const total = modules + quiet * 2;
      const cell = Math.max(2, Math.floor(480 / total));
      const px = cell * total;
      canvas.width = px;
      canvas.height = px;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, px, px);
      ctx.fillStyle = "#0d1526";
      for (let row = 0; row < modules; row++) {
        for (let col = 0; col < modules; col++) {
          if (!qr.isDark(row, col)) continue;
          ctx.fillRect((col + quiet) * cell, (row + quiet) * cell, cell, cell);
        }
      }
      setError("");
    } catch (e) {
      setError("Could not generate the check-in QR.");
    }
  }, [url]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas || error) return;
    try {
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = (regId || "registration-pass") + "-checkin-qr.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (e) {
      setError("Could not download the QR image.");
    }
  };

  return (
    <section className="checkin-card rounded-2xl border border-line bg-surface p-4 shadow-sm print:break-inside-avoid">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-soft text-brand">
          <Icon name="QrCode" size={17} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug text-ink">Check-in pass</p>
          <p className="text-[11px] leading-snug text-mute">Signed QR Â· High error correction</p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[260px]">
        <div className="qr-square mx-auto aspect-square w-full rounded-xl bg-white p-3 sm:p-4">
          <canvas ref={canvasRef} className="h-full w-full" role="img"
            aria-label={"Check-in QR for registration " + (regId || "")} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-line bg-surface2 px-3 py-2">
          <span className="qr-id min-w-0 flex-1 font-mono text-[13px] font-semibold tabular-nums tracking-tight text-brand">{regId}</span>
          <button type="button" onClick={onCopy} aria-label="Copy registration ID"
            className="no-print inline-flex shrink-0 items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink transition hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
            <Icon name={copied ? "Check" : "Copy"} size={12} />{copied ? "Copied" : "Copy"}
          </button>
        </div>
        {error ? <p role="alert" className="mt-2 text-center text-xs font-medium text-red-600">{error}</p> : null}
        <p className="checkin-note no-print mt-3 text-center text-xs leading-relaxed text-mute">
          Scan this at the venue, or print it with your pass. It contains only a signed link â€” no personal details.
        </p>
        <button type="button" onClick={download} disabled={!!error}
          aria-label={"Download QR PNG for " + (regId || "registration pass")}
          className={btnGhost + " download-qr no-print mt-3 w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"}>
          <Icon name="Download" size={16} />Download QR (PNG)
        </button>
      </div>
    </section>
  );
}

/* ---------- Confirmed pass ---------- */
function PassItem({ label, children, mono, numeric, capitalize, wide }) {
  return (
    <div className={"min-w-0 " + (wide ? "sm:col-span-2 " : "")}>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">{label}</dt>
      <dd className={"mt-1 break-words text-[15px] font-medium leading-relaxed text-ink " +
        (mono ? "font-mono " : "") +
        (mono || numeric ? "tabular-nums " : "") +
        (capitalize ? "capitalize " : "")}>
        {children}
      </dd>
    </div>
  );
}

function Pass({ pass, meta, onReset }) {
  const [copied, setCopied] = useState(false);
  const copyId = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(pass.regId); ok = true; } catch (e) {
      try {
        const t = document.createElement("textarea");
        t.value = pass.regId; document.body.appendChild(t); t.select();
        ok = document.execCommand("copy"); document.body.removeChild(t);
      } catch (e2) {}
    }
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1800); }
  };
  const doPrint = () => { try { window.print(); } catch (e) {} };
  const hasLaptop = pass.laptop === "Yes" || pass.laptop === "yes";

  return (
    <div className="space-y-5">
      {meta.emailSent ? (
        <div className="no-print"><Notice tone="ok" icon={meta.alreadyVerified ? "BadgeCheck" : "MailCheck"}>
          <p className="font-semibold">{meta.alreadyVerified ? "Your registration is already confirmed." : "Payment verified. You are registered."}</p>
          <p className="mt-0.5">{meta.alreadyVerified
            ? "Your confirmation email was sent when your payment was first verified."
            : <>A confirmation email with your class WhatsApp group link has been sent to <strong>{pass.email}</strong>. Check your spam or promotions folder if you do not see it.</>}</p>
        </Notice></div>
      ) : meta.emailStatus === "failed" ? (
        <div className="no-print"><Notice tone="warn" icon="TriangleAlert"><p className="font-semibold">Payment verified. You are registered.</p><p className="mt-0.5">We could not send the confirmation email to {pass.email}. Save or print this pass and contact TechStuff for the class group link.</p></Notice></div>
      ) : (
        <div className="no-print"><Notice tone="warn" icon="Hourglass"><p className="font-semibold">Payment verified. You are registered.</p><p className="mt-0.5">Your confirmation email has not been sent yet. Try your verification code again later, or contact TechStuff for the class group link.</p></Notice></div>
      )}

      <article className="print-area overflow-hidden rounded-2xl border border-line bg-surface shadow-sm print:break-inside-avoid">
        <div className="pass-header flex flex-wrap items-center justify-between gap-3 bg-hero-bg px-5 py-4 text-hero-fg sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-solid text-white"><Icon name="Terminal" size={16} /></span>
            <div>
              <p className="font-display text-sm font-semibold tracking-wide">TECHSTUFF</p>
              <p className="text-xs text-hero-mute">OS Installation Masterclass</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-hero-line bg-hero-chip px-3 py-1 text-xs font-medium">
            <Icon name="Ticket" size={13} className="text-hero-accent" />Registration Pass
          </span>
        </div>

        <div className="pass-body p-6 sm:p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">Registration ID</p>
          <div className="mt-1.5 flex items-center">
            <span className="pass-id font-mono text-2xl font-semibold tabular-nums tracking-tight text-brand sm:text-3xl">{pass.regId}</span>
          </div>

          <div className="pass-layout mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            <dl className="pass-main pass-details order-2 m-0 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2 lg:order-1 lg:col-span-8 print:break-inside-avoid">
              <PassItem label="Participant" capitalize>{pass.name}</PassItem>
              <PassItem label="Email">{pass.email}</PassItem>
              <PassItem label="WhatsApp" numeric>{pass.phone}</PassItem>
              <PassItem label="Skill level">{pass.skill}</PassItem>
              <PassItem label="Payment">Orange Money <span className="pass-chip ml-1 rounded-full bg-ok-bg px-2 py-0.5 text-xs font-medium text-ok">Verified</span></PassItem>
              {pass.org ? <PassItem label="Department / Organization" wide>{pass.org}</PassItem> : null}
              <PassItem label="Class schedule" wide>{publicSessionLabel(pass.session)}</PassItem>
              <PassItem label="Hardware" wide>{hasLaptop ? "Own laptop: " + pass.model + (pass.os ? " (" + pass.os + ")" : "") : "Shared lab workstation (first-come, first-served)"}</PassItem>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">Target OS tracks</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {pass.tracks.map((t) => (
                    <span key={t} className="pass-chip rounded-full bg-soft px-3 py-1 text-[13px] font-medium text-brand">{t}</span>
                  ))}
                </dd>
              </div>
            </dl>
            <aside className="pass-side order-1 flex flex-col gap-5 lg:order-2 lg:col-span-4">
              <CheckinQR url={pass.checkinUrl || ""} regId={pass.regId} onCopy={copyId} copied={copied} />
              <section className="pass-photo-card rounded-2xl border border-line bg-surface p-4 shadow-sm print:break-inside-avoid">
                <p className="text-sm font-semibold leading-snug text-ink">Passport photo</p>
                <div className="mt-3 flex items-center gap-4">
                  {pass.photoUrl ? (
                    <img src={pass.photoUrl} alt="Student passport photo" className="aspect-[4/5] w-20 shrink-0 rounded-lg border border-line object-cover" />
                  ) : (
                    <div className="flex aspect-[4/5] w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-line bg-surface2 px-1 text-center text-[10px] leading-snug text-mute">No photo on file</div>
                  )}
                  <p className="min-w-0 flex-1 text-xs leading-relaxed text-mute">Attached for certificate processing.</p>
                </div>
              </section>
            </aside>
          </div>
        </div>

        <div className="cut"></div>
        <div className="pass-footer flex flex-wrap items-center justify-between gap-2 bg-surface2 px-5 py-4 text-xs text-mute sm:px-8">
          <span className="tabular-nums">Confirmed {pass.issued}</span>
          <span>Show this pass, printed or on your phone, at check-in.</span>
        </div>
      </article>

      <div className="no-print flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={doPrint} className={btnPrimary + " flex-1"}>
          <Icon name="Printer" size={18} />Print / Save Pass
        </button>
        <button type="button" onClick={onReset} className={btnGhost + " flex-1"}>
          <Icon name="RotateCcw" size={18} />Register Another Student
        </button>
      </div>
      <p className="no-print text-center text-xs text-mute">To save a PDF, choose Save as PDF in the print dialog. If it does not open, use Ctrl/Cmd + P in your browser.</p>
    </div>
  );
}

function RegistrationInfo() {
  return (
    <section aria-labelledby="how-to-join-heading" className="space-y-4">
      <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mute">How to join</p>
        <h2 id="how-to-join-heading" className="mt-2 font-display text-2xl font-semibold text-ink">Register, pay, and get verified.</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["1", "Complete the form", "Fill in the registration form on this page and submit it."],
            ["2", "Pay NLe450", "Pay via Orange Money to +232 74 260 405 (Alimamy Turay)."],
            ["3", "Wait for verification", "TechStuff verifies your payment and sends your verification code."],
          ].map((s) => (
            <li key={s[0]} className="rounded-xl border border-line bg-surface2 p-4">
              <p className="font-mono text-xs font-semibold text-brand">STEP {s[0]}</p>
              <p className="mt-2 text-sm font-semibold text-ink">{s[1]}</p>
              <p className="mt-1 text-sm leading-relaxed text-mute">{s[2]}</p>
            </li>
          ))}
        </ol>
        <div className="mt-4">
          <Notice tone="warn" icon="CircleAlert">
            <p className="font-semibold">Important</p>
            <p className="mt-0.5">Joining the WhatsApp group alone does not complete your registration. Participants must complete the registration form and payment process.</p>
          </Notice>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mute">WhatsApp community</p>
          <p className="mt-2 text-sm leading-relaxed text-mute">Join our general TechStuff WhatsApp community to receive updates, announcements, and other important information.</p>
          <a href={CONFIG.whatsappGroupUrl} target="_blank" rel="noopener noreferrer" className={btnGhost + " mt-4 w-full sm:w-auto"}>
            <Icon name="MessageCircle" size={16} />Join the TechStuff WhatsApp Group
          </a>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mute">Questions?</p>
          <p className="mt-2 text-sm leading-relaxed text-mute">Call or WhatsApp us and we&apos;ll help you.</p>
          <p className="mt-2 font-display text-xl font-semibold text-ink">{CONFIG.supportContactDisplay}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={"tel:" + CONFIG.supportContact} className={btnGhost}>
              <Icon name="Phone" size={16} />Call Us
            </a>
            <a href={"https://wa.me/23274260405"} target="_blank" rel="noopener noreferrer" className={btnGhost}>
              <Icon name="MessageCircle" size={16} />Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- App ---------- */
function App() {
  const [savedDraft] = useState(loadDraft); /* read once so refreshes restore progress */
  const [view, setView] = useState("form"); /* form | pending | unlock | pass */
  const [v, setV] = useState(() => (savedDraft ? savedDraft.v : INITIAL));
  const [receipt, setReceipt] = useState(null); /* { file, url } */
  const [receiptError, setReceiptError] = useState("");
  const [additionalImage, setAdditionalImage] = useState(null); /* optional { file, url } */
  const [additionalImageError, setAdditionalImageError] = useState("");
  const [passportPhoto, setPassportPhoto] = useState(null); /* required { file, url } */
  const [passportPhotoError, setPassportPhotoError] = useState("");
  const [touched, setTouched] = useState({});
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [serverErrors, setServerErrors] = useState({}); /* fields the backend rejected */
  const [pending, setPending] = useState(null);
  const [pass, setPass] = useState(null);
  const [meta, setMeta] = useState({});
  const [serverStatus, setServerStatus] = useState(null);
  const [step, setStep] = useState(() => (savedDraft ? savedDraft.step : 0));
  const [direction, setDirection] = useState("forward");
  const [maxVisited, setMaxVisited] = useState(() => (savedDraft ? savedDraft.maxVisited : 0));
  const [filesReady, setFilesReady] = useState(false);
  const mainRef = useRef(null);
  const carouselRef = useRef(null);
  const focusRef = useRef(null);
  const submitLock = useRef(false);
  const mounted = useRef(false);
  const stepMounted = useRef(false);
  const draftActive = useRef(true);

  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    try {
      mainRef.current && mainRef.current.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    } catch (e) {}
  }, [view]);

  /* Bring the active carousel section into view and restore focus when a
     validation error sent the user back to an earlier step. */
  useEffect(() => {
    if (!stepMounted.current) { stepMounted.current = true; return; }
    if (view !== "form") return;
    try {
      carouselRef.current && carouselRef.current.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    } catch (e) {}
    const target = focusRef.current;
    if (!target) return;
    focusRef.current = null;
    const run = () => {
      const el = document.getElementById(target) || document.getElementById(target + "-group");
      if (!el) return;
      try { el.focus(); el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" }); } catch (e) {}
    };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run); else run();
  }, [step, view]);

  useEffect(() => {
    if (IS_PREVIEW || !GOOGLE_SCRIPT_URL) return;
    let cancelled = false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    fetch(GOOGLE_SCRIPT_URL, { redirect: "follow", signal: ctrl.signal })
      .then((r) => r.text())
      .then((text) => {
        try {
          const info = JSON.parse(text);
          if (!cancelled && info && info.registration) setServerStatus(info.registration);
        } catch (e) { /* health response is optional; the server still enforces limits */ }
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => { cancelled = true; clearTimeout(timer); ctrl.abort(); };
  }, []);

  /* Restore uploaded images from IndexedDB once, and never clobber an image
     the user picked before hydration finishes. */
  useEffect(() => {
    let cancelled = false;
    const urls = [];
    idbGetDraftFiles()
      .then((recs) => {
        if (cancelled || !recs) return;
        const restore = (rec, fallbackName, apply) => {
          const file = draftFileFromRecord(rec, fallbackName);
          if (!file) return;
          const url = URL.createObjectURL(file);
          urls.push(url);
          apply({ file: file, url: url });
        };
        restore(recs.receipt, "receipt", (img) => setReceipt((cur) => cur || img));
        restore(recs.additionalImage, "additional_image", (img) => setAdditionalImage((cur) => cur || img));
        restore(recs.passportPhoto, "passport_photo", (img) => setPassportPhoto((cur) => cur || img));
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setFilesReady(true); });
    return () => {
      cancelled = true;
      urls.forEach((u) => { try { URL.revokeObjectURL(u); } catch (e) {} });
    };
  }, []);

  /* Persist text fields and carousel position after a short pause. */
  useEffect(() => {
    if (!draftActive.current) return;
    const id = setTimeout(() => {
      if (!draftActive.current) return;
      if (!draftHasContent(v, receipt, additionalImage, passportPhoto)) { removeDraftFields(); return; }
      writeDraftFields({
        v: Object.assign({}, v, { website: "" }),
        step: step,
        maxVisited: maxVisited,
      });
    }, DRAFT_SAVE_MS);
    return () => clearTimeout(id);
  }, [v, step, maxVisited, receipt, additionalImage, passportPhoto]);

  /* Persist images separately; wait for hydration so we do not delete a
     saved upload before it has been read back. */
  useEffect(() => {
    if (!filesReady || !draftActive.current) return;
    const id = setTimeout(() => {
      if (!filesReady || !draftActive.current) return;
      const recs = {
        receipt: receipt ? draftFileRecord(receipt.file) : null,
        additionalImage: additionalImage ? draftFileRecord(additionalImage.file) : null,
        passportPhoto: passportPhoto ? draftFileRecord(passportPhoto.file) : null,
      };
      if (!recs.receipt && !recs.additionalImage && !recs.passportPhoto) {
        idbDeleteDraftFiles().catch(() => {});
      } else {
        idbPutDraftFiles(recs).catch(() => {});
      }
    }, DRAFT_SAVE_MS);
    return () => clearTimeout(id);
  }, [receipt, additionalImage, passportPhoto, filesReady]);

  const discardSavedDraft = () => {
    draftActive.current = false;
    removeDraftFields();
    idbDeleteDraftFiles().catch(() => {});
  };

  const clientErrors = validate(v, receipt, receiptError, additionalImageError, passportPhoto, passportPhotoError);
  const errors = Object.assign({}, clientErrors, serverErrors);
  /* Only client-side errors gate submission, so a stale server rejection
     cannot trap the user on the review step after they correct the field. */
  const errorCount = Object.keys(clientErrors).length;
  const closedByCapacity = !!serverStatus && serverStatus.capacityReached === true;
  const closedByDeadline = !!serverStatus && serverStatus.deadlinePassed === true;
  const closedMessage = closedByCapacity
    ? "All " + CONFIG.maxParticipants + " confirmed places are filled. Registration is closed. Contact " + CONFIG.supportContact + " for the waitlist."
    : closedByDeadline
      ? "Registration closed on " + CONFIG.deadlineLabel + ". Contact " + CONFIG.supportContact + " if you already paid."
      : "";
  const shown = (k) => ((touched[k] || attempted) ? errors[k] : undefined);
  const isValid = (k) => touched[k] && !errors[k];
  const set = (k, val) => {
    setV((p) => Object.assign({}, p, { [k]: val }));
    setServerErrors((p) => { if (!p[k]) return p; const n = Object.assign({}, p); delete n[k]; return n; });
  };
  const touch = (k) => setTouched((p) => Object.assign({}, p, { [k]: true }));
  const pick = (k) => (e) => { set(k, e.target.value); touch(k); };
  const toggleTrack = (id) => {
    setV((p) => Object.assign({}, p, { tracks: p.tracks.indexOf(id) >= 0 ? p.tracks.filter((t) => t !== id) : p.tracks.concat([id]) }));
    setServerErrors((p) => { if (!p.tracks) return p; const n = Object.assign({}, p); delete n.tracks; return n; });
    touch("tracks");
  };

  const focusField = (key) => {
    const el = document.getElementById(key) || document.getElementById(key + "-group");
    if (el) {
      try { el.focus(); el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" }); } catch (e) {}
    }
  };
  const markStepFields = (index) => {
    const fields = STEP_FIELDS[index] || [];
    if (!fields.length) return;
    setTouched((p) => {
      const next = Object.assign({}, p);
      fields.forEach((f) => { next[f] = true; });
      return next;
    });
  };
  const firstBadField = (index) => (STEP_FIELDS[index] || []).find((f) => errors[f]);

  /* Navigation is validation-aware: moving forward re-checks every step being
     skipped, so a progress shortcut can never bypass an invalid field. */
  const goToStep = (target) => {
    if (target === step || target < 0 || target >= STEPS.length) return;
    if (target > step) {
      for (let i = step; i < target; i++) {
        const bad = firstBadField(i);
        if (bad) {
          markStepFields(i);
          focusRef.current = bad;
          setDirection("back");
          setStep(i);
          return;
        }
      }
    }
    setDirection(target > step ? "forward" : "back");
    setStep(target);
    setMaxVisited((m) => Math.max(m, target));
  };
  const goNext = () => {
    if (step >= STEPS.length - 1) return;
    const bad = firstBadField(step);
    if (bad) { markStepFields(step); focusField(bad); return; }
    goToStep(step + 1);
  };
  const goBack = () => { if (step > 0) goToStep(step - 1); };

  const clearReceipt = () => { if (receipt) { try { URL.revokeObjectURL(receipt.url); } catch (e) {} } setReceipt(null); };
  const clearAdditionalImage = () => { if (additionalImage) { try { URL.revokeObjectURL(additionalImage.url); } catch (e) {} } setAdditionalImage(null); };
  const clearPassportPhoto = () => { if (passportPhoto) { try { URL.revokeObjectURL(passportPhoto.url); } catch (e) {} } setPassportPhoto(null); };
  const chooseReceipt = (file) => {
    touch("receipt");
    const err = imageFileError(file);
    if (err) { setReceiptError(err); return; }
    setReceiptError("");
    clearReceipt();
    setReceipt({ file: file, url: URL.createObjectURL(file) });
  };
  const chooseAdditionalImage = (file) => {
    touch("additionalImage");
    const err = imageFileError(file);
    if (err) { setAdditionalImageError(err); return; }
    setAdditionalImageError("");
    clearAdditionalImage();
    setAdditionalImage({ file: file, url: URL.createObjectURL(file) });
  };
  const choosePassportPhoto = (file) => {
    touch("passportPhoto");
    const err = imageFileError(file);
    if (err) { setPassportPhotoError(err); return; }
    setPassportPhotoError("");
    clearPassportPhoto();
    setPassportPhoto({ file: file, url: URL.createObjectURL(file) });
  };

  const reset = () => {
    clearReceipt(); clearAdditionalImage(); clearPassportPhoto();
    setV(INITIAL); setReceiptError(""); setAdditionalImageError(""); setPassportPhotoError(""); setTouched({}); setAttempted(false); setSubmitError(""); setServerErrors({});
    setPending(null); setPass(null); setMeta({}); setView("form");
    setDirection("back"); setStep(0); setMaxVisited(0); focusRef.current = null; submitLock.current = false;
    draftActive.current = true;
    removeDraftFields();
    idbDeleteDraftFiles().catch(() => {});
    setFilesReady(true);
  };

  const goVerified = (res) => {
    discardSavedDraft();
    const r = res.registration;
    setPass({
      regId: r.regId, checkinUrl: r.checkinUrl || "", name: r.name, email: r.email, phone: r.phone, org: r.org || "",
      laptop: r.laptop, model: r.model || "", os: r.os || "", skill: r.skill,
      tracks: Array.isArray(r.tracks) ? r.tracks : String(r.tracks || "").split(",").map((s) => s.trim()).filter(Boolean),
      session: r.session,
      /* The private Drive link needs Google auth and cannot render in an <img>; use the local preview only. */
      photoUrl: passportPhoto ? passportPhoto.url : "",
      issued: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    });
    setMeta({
      emailSent: !!res.emailSent,
      alreadyVerified: !!res.alreadyVerified,
      emailStatus: res.emailStatus || (res.emailSent ? "sent" : "pending")
    });
    setView("pass");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || submitLock.current) return;
    if (!IS_PREVIEW && !LIVE_CONFIG_READY) {
      setSubmitError("Registration is paused until " + FRONTEND_CONFIG_PROBLEMS.join(" and ") + " are configured.");
      return;
    }
    if (closedMessage) { setSubmitError(closedMessage); return; }
    setAttempted(true);
    if (errorCount > 0) {
      const first = FIELD_ORDER.find((k) => errors[k]);
      const target = Math.max(0, STEP_FIELDS.findIndex((fields) => fields.indexOf(first) >= 0));
      focusRef.current = first;
      if (target !== step) {
        markStepFields(target);
        setDirection("back");
        setStep(target);
      } else {
        markStepFields(step);
        focusField(first);
      }
      return;
    }
    setSubmitError("");
    submitLock.current = true;
    setSubmitting(true);
    try {
      const img = await prepareReceipt(receipt.file, "receipt");
      const extraImg = additionalImage ? await prepareReceipt(additionalImage.file, "additional_image") : null;
      const passportImg = await prepareReceipt(passportPhoto.file, "passport_photo");
      const payload = {
        action: "submit_pending",
        name: v.name.trim(), email: v.email.trim(),
        phone: v.phone.replace(/\s+/g, " ").trim(), org: v.org.trim(),
        laptop: v.laptop === "yes" ? "Yes" : "No",
        laptopModel: v.laptop === "yes" ? v.model.trim() : "",
        currentOS: v.laptop === "yes" ? v.os.trim() : "",
        skill: v.skill, tracks: v.tracks, session: v.session,
        payment: "Orange Money",
        receipt: img,
        additionalImage: extraImg,
        passportPhoto: passportImg,
        website: v.website,
      };
      const info = {
        name: payload.name, email: payload.email, phone: payload.phone, org: payload.org,
        laptop: v.laptop, model: payload.laptopModel, os: payload.currentOS,
        skill: v.skill, tracks: v.tracks, session: v.session,
        receiptUrl: receipt.url, additionalImageUrl: additionalImage ? additionalImage.url : "", notice: "",
      };
      const res = await callScript(payload, 90000);
      if (res && res.status === "ok") { discardSavedDraft(); setPending(info); setView("pending"); }
      else if (res && res.code === "ALREADY_PENDING") {
        discardSavedDraft();
        info.notice = "We already have a payment from this email under review, so we did not create a second one.";
        setPending(info); setView("pending");
      } else if (res && res.code === "ALREADY_VERIFIED") {
        setSubmitError("This email is already registered and verified. Use \"Enter verification code\" at the top of the page to open your pass.");
      } else if (res && res.code === "CONFIG_INCOMPLETE") {
        setSubmitError("Registration is not configured yet. Please contact the organizer.");
      } else if (res && res.code === "CAPACITY_REACHED") {
        setSubmitError("All " + CONFIG.maxParticipants + " confirmed places are filled. Contact " + CONFIG.supportContact + " for the waitlist.");
        setServerStatus((s) => Object.assign({}, s || {}, { capacityReached: true }));
      } else if (res && res.code === "REGISTRATION_CLOSED") {
        setSubmitError("Registration closed on " + CONFIG.deadlineLabel + ". Contact " + CONFIG.supportContact + " if you already paid.");
        setServerStatus((s) => Object.assign({}, s || {}, { deadlinePassed: true }));
      } else if (res && res.code === "INVALID" && Array.isArray(res.fields) && res.fields.length) {
        /* The backend accepted the request but rejected specific fields.
           Point the user at them instead of showing a generic message. */
        const labels = { name: "full name", email: "email address", phone: "WhatsApp number", laptop: "laptop choice", model: "laptop model", os: "operating system", skill: "skill level", tracks: "course track", session: "class schedule" };
        const rejected = {};
        res.fields.forEach((f) => { rejected[f] = "The server could not accept this. Please check it and try again."; });
        setServerErrors(rejected);
        const first = FIELD_ORDER.find((k) => rejected[k]) || res.fields[0];
        const target = Math.max(0, STEP_FIELDS.findIndex((fields) => fields.indexOf(first) >= 0));
        markStepFields(target);
        focusRef.current = first;
        setDirection("back");
        setStep(target);
        setSubmitError("Your registration was not saved. Please check: " + res.fields.map((f) => labels[f] || f).join(", ") + ".");
      } else {
        setSubmitError((res && res.message) || "Something went wrong while saving your registration. Please try again.");
      }
    } catch (err) {
      setSubmitError(netMessage(err) + " Your details and images are still filled in.");
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Hero />
      <main id="main-content" ref={mainRef} className={"gutter mx-auto w-full scroll-mt-4 pb-16 pt-8 sm:pt-10 " + (view === "pass" ? "max-w-5xl" : "max-w-3xl")}>
        {view === "pass" && pass ? (
          <Pass pass={pass} meta={meta} onReset={reset} />
        ) : view === "pending" && pending ? (
          <PendingView info={pending} onVerified={goVerified} />
        ) : view === "unlock" ? (
          <UnlockView onVerified={goVerified} onBack={() => setView("form")} />
        ) : (
          <div className="space-y-5">
          <RegistrationInfo />
          <form onSubmit={handleSubmit} noValidate className="carousel space-y-5" ref={carouselRef}>
            {!IS_PREVIEW && !LIVE_CONFIG_READY ? (
              <Notice tone="bad" icon="TriangleAlert">
                <p className="font-semibold">Registration is not configured yet.</p>
                <p className="mt-0.5">Complete {FRONTEND_CONFIG_PROBLEMS.join(" and ")} in this page before accepting payments. No submissions are being sent.</p>
              </Notice>
            ) : null}
            {closedMessage ? (
              <Notice tone="bad" icon="CircleAlert">
                <p className="font-semibold">{closedByCapacity ? "Capacity reached" : "Registration closed"}</p>
                <p className="mt-0.5">{closedMessage}</p>
                {serverStatus && typeof serverStatus.confirmed === "number"
                  ? <p className="mt-0.5">{serverStatus.confirmed} of {CONFIG.maxParticipants} confirmed places filled.</p>
                  : null}
              </Notice>
            ) : null}
            <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="flex items-start gap-2.5 text-sm text-ink"><Icon name="KeyRound" size={18} className="mt-0.5 text-brand" />Already paid and received your Unique Verification Code?</p>
              <button type="button" onClick={() => setView("unlock")} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                Enter verification code<Icon name="ArrowRight" size={15} />
              </button>
            </div>

            <div className="hp" aria-hidden="true">
              <label htmlFor="website">Leave this field empty</label>
              <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
            </div>

            <StepProgress steps={STEPS} current={step} maxVisited={maxVisited} onSelect={goToStep} />

            {attempted && errorCount > 0 ? (
              <p role="status" className="flex items-center gap-2 rounded-xl border border-bad bg-surface px-4 py-3 text-sm font-medium text-bad">
                <Icon name="CircleAlert" size={16} />{errorCount} {errorCount === 1 ? "field needs" : "fields need"} your attention before you can submit.
              </p>
            ) : null}

            <div className="carousel-viewport">
              <div key={step} data-direction={direction} className="carousel-step space-y-5">
                {step === 0 ? (
                  <Section step="1" title="Participant details" subtitle="Your class updates and verification code are sent to these contacts.">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <Field id="name" label="Full name" required error={shown("name")}>
                          <TextInput id="name" value={v.name} onChange={(e) => set("name", e.target.value)} onBlur={() => touch("name")}
                            error={shown("name")} valid={isValid("name")} autoComplete="name" placeholder="e.g. Aminata Kamara" />
                        </Field>
                      </div>
                      <Field id="email" label="Email address" required error={shown("email")} hint="We email your confirmation here once payment is verified.">
                        <TextInput id="email" type="email" value={v.email} onChange={(e) => set("email", e.target.value)} onBlur={() => touch("email")}
                          error={shown("email")} valid={isValid("email")} autoComplete="email" inputMode="email" placeholder="you@example.com" />
                      </Field>
                      <Field id="phone" label="WhatsApp number" required error={shown("phone")} hint="Your verification code is sent here.">
                        <TextInput id="phone" type="tel" value={v.phone} onChange={(e) => set("phone", e.target.value)} onBlur={() => touch("phone")}
                          error={shown("phone")} valid={isValid("phone")} autoComplete="tel" inputMode="tel" placeholder="+232 76 123456" />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field id="org" label="Department / Organization" optional>
                          <TextInput id="org" value={v.org} onChange={(e) => set("org", e.target.value)} autoComplete="organization" placeholder="e.g. Computer Science, UNIMTECH" />
                        </Field>
                      </div>
                    </div>
                  </Section>
                ) : null}

                {step === 1 ? (
                  <Section step="2" title="Hardware and readiness" subtitle="This is a hands-on class, so we plan machines around your answer.">
                    <Group id="laptop" legend="Will you bring your own laptop?" required error={shown("laptop")}>
                      <div className="grid max-w-md grid-cols-2 gap-2 rounded-xl bg-surface2 p-1.5" role="radiogroup">
                        {[["yes", "Yes", "Laptop"], ["no", "No", "Monitor"]].map((o) => (
                          <label key={o[0]} className="relative block cursor-pointer">
                            <input type="radio" name="laptop" value={o[0]} checked={v.laptop === o[0]} onChange={pick("laptop")} className="peer sr-only" />
                            <span className={"flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[15px] font-semibold transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand " +
                              (v.laptop === o[0] ? "bg-solid text-white shadow-sm" : "text-mute hover:text-ink")}>
                              <Icon name={o[2]} size={17} />{o[1]}
                            </span>
                          </label>
                        ))}
                      </div>
                    </Group>

                    <Collapse open={v.laptop === "yes"}>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field id="model" label="Laptop brand / model" required error={shown("model")} hint="For example HP ProBook 450, Dell Latitude, MacBook Air.">
                          <TextInput id="model" value={v.model} onChange={(e) => set("model", e.target.value)} onBlur={() => touch("model")}
                            error={shown("model")} valid={isValid("model")} placeholder="e.g. HP ProBook 450 G8" />
                        </Field>
                        <Field id="os" label="Current operating system" required error={shown("os")} hint="Pick a suggestion or type your own.">
                          <TextInput id="os" list="os-options" value={v.os} onChange={(e) => set("os", e.target.value)} onBlur={() => touch("os")}
                            error={shown("os")} valid={isValid("os")} placeholder="e.g. Windows 10" />
                          <datalist id="os-options">{OS_SUGGESTIONS.map((o) => <option key={o} value={o} />)}</datalist>
                        </Field>
                      </div>
                    </Collapse>

                    <Collapse open={v.laptop === "no"}>
                      <div className="flex items-start gap-3 rounded-xl border border-line bg-soft p-4 text-sm text-ink">
                        <Icon name="Info" size={18} className="mt-0.5 text-brand" />
                        <p className="min-w-0">Shared lab workstations are limited and assigned first-come, first-served. Registering early gives you the best chance of getting one.</p>
                      </div>
                    </Collapse>
                  </Section>
                ) : null}

                {step === 2 ? (
                  <Section step="3" title="Course track and experience" subtitle="Tell us where you are starting from and what you want to practise.">
                    <Group id="skill" legend="Skill level" required error={shown("skill")}>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {SKILLS.map((s) => (
                          <OptionCard key={s.id} type="radio" name="skill" value={s.id} checked={v.skill === s.id} onChange={pick("skill")} icon={s.icon} title={s.id} desc={s.desc} />
                        ))}
                      </div>
                    </Group>
                    <Group id="tracks" legend="Target OS tracks" required hint="Select all that apply." error={shown("tracks")}>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {TRACKS.map((t) => (
                          <OptionCard key={t.id} type="checkbox" name="tracks" value={t.id} checked={v.tracks.indexOf(t.id) >= 0} onChange={() => toggleTrack(t.id)} icon={t.icon} title={t.id} desc={t.desc} />
                        ))}
                      </div>
                    </Group>
                  </Section>
                ) : null}

                {step === 3 ? (
                  <Section step="4" title={CONFIG.durationDays + "-Day class schedule"} subtitle={CONFIG.classDays + ". Session times are shared with registered participants before the class starts."}>
                    <Curriculum />
                    <Group id="session" legend="Class schedule" required error={shown("session")}>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {COHORTS.map((s) => (
                          <OptionCard key={s.id} type="radio" name="session" value={s.id} checked={v.session === s.id} onChange={pick("session")} icon={s.icon} title={CONFIG.sessionLabel} desc={s.desc} />
                        ))}
                      </div>
                    </Group>
                  </Section>
                ) : null}

                {step === 4 ? (
                  <Section step="5" title="Payment by Orange Money" subtitle="Orange Money is the only payment method. Your seat is held after we verify your receipt.">
                    <OrangeMoneyPanel />
                    <Group id="receipt" legend="Orange Money payment screenshot" required error={null}>
                      <Dropzone id="receipt" receipt={receipt} error={shown("receipt")} onFile={chooseReceipt}
                        onRemove={() => { clearReceipt(); setReceiptError(""); touch("receipt"); }} />
                    </Group>
                    <Group id="additionalImage" legend="Additional image" hint="Optional" error={null}>
                      <Dropzone id="additionalImage" title="Drop a second image here, or click to choose"
                        alt="Preview of your additional image" hint="This image is stored with your registration for review."
                        receipt={additionalImage} error={shown("additionalImage")} onFile={chooseAdditionalImage}
                        onRemove={() => { clearAdditionalImage(); setAdditionalImageError(""); touch("additionalImage"); }} />
                    </Group>
                  </Section>
                ) : null}

                {step === 5 ? (
                  <Section step="6" title="Passport photo" subtitle="Required. Your photo appears on your pass and is kept privately to process your certificate after you complete the class.">
                    <Group id="passportPhoto" legend="Passport photo" required error={null}>
                      <Dropzone id="passportPhoto" title="Drop your passport photo here, or click to choose"
                        alt="Preview of your passport photo" hint="Use a clear head-and-shoulders photo in .jpg, .png or .webp format (max 5 MB). It is stored privately and shown on your pass."
                        receipt={passportPhoto} error={shown("passportPhoto")} onFile={choosePassportPhoto}
                        onRemove={() => { clearPassportPhoto(); setPassportPhotoError(""); touch("passportPhoto"); }} />
                    </Group>
                  </Section>
                ) : null}

                {step === 6 ? (
                  <Section step="7" title="Review and submit" subtitle="Check every detail before sending your registration for payment verification.">
                    <div className="space-y-4">
                      <ReviewBlock step={1} title="Participant details" onEdit={() => goToStep(0)}>
                        <DetailRow label="Full name" value={v.name.trim() || "Not provided"} />
                        <DetailRow label="Email address" value={v.email.trim() || "Not provided"} />
                        <DetailRow label="WhatsApp number" value={v.phone.trim() || "Not provided"} />
                        <DetailRow label="Department / Organization" value={v.org.trim() || "Not provided"} />
                      </ReviewBlock>
                      <ReviewBlock step={2} title="Hardware and readiness" onEdit={() => goToStep(1)}>
                        <DetailRow label="Bring your own laptop" value={v.laptop === "yes" ? "Yes" : "No"} />
                        {v.laptop === "yes" ? (
                          <>
                            <DetailRow label="Laptop brand / model" value={v.model.trim() || "Not provided"} />
                            <DetailRow label="Current operating system" value={v.os.trim() || "Not provided"} />
                          </>
                        ) : (
                          <DetailRow label="Workstation" value="Shared lab workstation (first-come, first-served)" />
                        )}
                      </ReviewBlock>
                      <ReviewBlock step={3} title="Course track and experience" onEdit={() => goToStep(2)}>
                        <DetailRow label="Skill level" value={v.skill || "Not selected"} />
                        <div className="border-b border-line py-2 last:border-b-0">
                          <dt className="text-sm text-mute">Target OS tracks</dt>
                          <dd className="mt-1 flex flex-wrap gap-2">
                            {v.tracks.length
                              ? v.tracks.map((t) => <span key={t} className="rounded-full bg-soft px-3 py-1 text-[13px] font-medium text-brand">{t}</span>)
                              : <span className="text-sm font-semibold text-ink">Not selected</span>}
                          </dd>
                        </div>
                      </ReviewBlock>
                      <ReviewBlock step={4} title="Class schedule" onEdit={() => goToStep(3)}>
                        <DetailRow label="Schedule" value={publicSessionLabel(v.session) || "Not selected"} />
                      </ReviewBlock>
                      <ReviewBlock step={5} title="Payment by Orange Money" onEdit={() => goToStep(4)}>
                        <DetailRow label="Class fee" value={CONFIG.fee} />
                        <DetailRow label="Merchant / account number" value={CONFIG.orangeMoney.number} mono />
                        <DetailRow label="Payment screenshot" value={receipt ? receipt.file.name : "Not uploaded"} />
                        {additionalImage ? <DetailRow label="Additional image" value={additionalImage.file.name} /> : null}
                      </ReviewBlock>
                      <ReviewBlock step={6} title="Passport photo" onEdit={() => goToStep(5)}>
                        <DetailRow label="Passport photo" value={passportPhoto ? passportPhoto.file.name : "Not uploaded"} />
                        <p className="mt-2 text-xs text-mute">Stored privately and shown on your pass for certificate processing after the class.</p>
                      </ReviewBlock>
                    </div>
                    {receipt || additionalImage || passportPhoto ? (
                      <div className="mt-5 flex flex-wrap gap-4">
                        {receipt ? (
                          <figure className="min-w-0 flex-1">
                            <img src={receipt.url} alt="Preview of your Orange Money payment screenshot" className="max-h-40 w-full rounded-lg border border-line bg-surface2 object-contain" />
                            <figcaption className="mt-1 text-center text-xs text-mute">Payment screenshot</figcaption>
                          </figure>
                        ) : null}
                        {additionalImage ? (
                          <figure className="min-w-0 flex-1">
                            <img src={additionalImage.url} alt="Preview of your additional image" className="max-h-40 w-full rounded-lg border border-line bg-surface2 object-contain" />
                            <figcaption className="mt-1 text-center text-xs text-mute">Additional image</figcaption>
                          </figure>
                        ) : null}
                        {passportPhoto ? (
                          <figure className="min-w-0 flex-1">
                            <img src={passportPhoto.url} alt="Preview of your passport photo" className="max-h-40 w-full rounded-lg border border-line bg-surface2 object-contain" />
                            <figcaption className="mt-1 text-center text-xs text-mute">Passport photo</figcaption>
                          </figure>
                        ) : null}
                      </div>
                    ) : null}
                    <div className="mt-5">
                      <Notice tone="warn" icon="CircleAlert">
                        Submitting does not confirm your payment or reserve a seat. TechStuff verifies your Orange Money receipt and sends a Unique Verification Code before your registration is confirmed.
                      </Notice>
                    </div>
                  </Section>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" onClick={goBack} disabled={step === 0}
                  className={btnGhost + " disabled:cursor-not-allowed disabled:opacity-50"}>
                  <Icon name="ArrowLeft" size={17} />Previous
                </button>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <p className="text-center text-xs text-mute sm:text-right">Step {step + 1} of {STEPS.length}</p>
                  {step < STEPS.length - 1 ? (
                    <button key="continue" type="button" onClick={goNext} className={btnPrimary + " sm:w-auto"}>
                      Continue<Icon name="ArrowRight" size={17} />
                    </button>
                  ) : (
                    <button key="submit" type="submit" disabled={submitting} className={btnPrimary + " sm:w-auto"}>
                      {submitting
                        ? (<><Icon name="LoaderCircle" size={18} className="animate-spin" />Submitting...</>)
                        : (<>Submit Payment for Verification<Icon name="ArrowRight" size={18} /></>)}
                    </button>
                  )}
                </div>
              </div>
              {step === STEPS.length - 1 && submitError ? (
                <div className="mt-4"><Notice tone="bad" icon="CircleAlert">{submitError}</Notice></div>
              ) : null}
              {submitting ? <p role="status" className="mt-3 text-center text-xs text-mute">Uploading your images. Please keep this page open.</p> : null}
              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-mute">
                <Icon name="ShieldCheck" size={14} />Your details and images are used only to manage this class.
              </p>
            </div>
          </form>
          <p className="mt-8 text-center text-xs font-medium tracking-wide text-mute">TECHSTUFF ACADEMY &middot; Smart Tools. Real Impact.</p>
          </div>
        )}
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
