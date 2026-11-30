import type { Role } from "@/lib/auth/permissions";
import type { GuideModuleId } from "./content";

export const VISUAL_SPOTS = {
  login: ["credentials", "submit"],
  dashboard: ["identity", "modules", "priority"],
  list: ["module", "search", "record", "export", "add", "archive"],
  record: ["identity", "dates", "documents", "process", "history", "edit"],
  form: ["identity", "dates", "notes", "save"],
  upload: ["template", "file", "mapping", "review", "reason", "apply", "result"],
  inbox: ["tabs", "filters", "item", "urgent", "archive"],
  qc: ["source", "points", "send", "reply", "review", "close", "reopen"],
  pipeline: ["columns", "card", "contact", "history"],
  mail: ["mode", "template", "recipient", "delivery"],
  report: ["sheets", "summary", "portfolio", "detail"],
  master: ["groups", "search", "identity", "assignments"],
  accounts: ["identity", "roles", "scope", "save"],
  audit: ["search", "event", "values"],
  matrix: ["filters", "grid"],
  simulation: ["entry", "banner", "workspace", "exit"],
  help: ["context", "error"],
  guide: ["role", "tasks"],
} as const;
export type VisualKind = keyof typeof VISUAL_SPOTS;
export type VisualScene = { [K in VisualKind]: { kind: K; focus: (typeof VISUAL_SPOTS)[K][number] } }[VisualKind];
const scene = <K extends VisualKind>(kind: K, focus: (typeof VISUAL_SPOTS)[K][number]) => ({ kind, focus }) as VisualScene;
const list = (focus: (typeof VISUAL_SPOTS.list)[number]) => scene("list", focus);
const record = (focus: (typeof VISUAL_SPOTS.record)[number]) => scene("record", focus);
const form = (focus: (typeof VISUAL_SPOTS.form)[number]) => scene("form", focus);
const upload = (focus: (typeof VISUAL_SPOTS.upload)[number]) => scene("upload", focus);
const qc = (focus: (typeof VISUAL_SPOTS.qc)[number]) => scene("qc", focus);

/** One deliberately selected visual per step; never loads operational records. */
export const GUIDE_VISUALS = {
  mulai: [scene("login", "credentials"), scene("dashboard", "identity"), scene("dashboard", "priority"), list("record"), scene("guide", "tasks")],
  notifikasi: [scene("inbox", "tabs"), scene("inbox", "filters"), scene("inbox", "item"), scene("inbox", "urgent"), scene("inbox", "archive")],
  baca: [list("module"), list("search"), record("identity"), record("documents"), qc("source")],
  ekspor: [list("search"), list("export"), scene("report", "portfolio"), scene("report", "summary"), scene("report", "detail")],
  status: [scene("dashboard", "priority"), record("dates"), record("process"), qc("source")],
  master: [scene("master", "groups"), scene("master", "search"), form("identity"), scene("master", "assignments")],
  pegawai: [scene("master", "search"), form("identity"), form("save"), scene("master", "identity"), scene("accounts", "identity"), upload("review"), list("export")],
  "klien-data": [scene("master", "identity"), form("identity"), form("dates"), record("documents"), scene("pipeline", "columns")],
  "impor-klien": [upload("template"), upload("file"), upload("review"), upload("reason"), upload("mapping"), upload("apply")],
  pipeline: [scene("pipeline", "card"), scene("mail", "recipient"), scene("pipeline", "contact"), scene("pipeline", "history"), scene("pipeline", "columns"), record("history")],
  "pipeline-baca": [scene("pipeline", "columns"), scene("pipeline", "history"), record("dates")],
  "personil-data": [scene("master", "identity"), form("identity"), form("dates"), form("notes"), record("identity")],
  "impor-personil": [upload("template"), upload("file"), upload("review"), upload("reason"), record("process"), upload("apply")],
  "perpanjangan-personil": [list("record"), record("process"), form("notes"), form("identity"), record("history")],
  "alat-data": [list("search"), form("identity"), scene("accounts", "scope"), form("save"), record("identity")],
  "impor-alat": [upload("template"), upload("file"), upload("review"), upload("reason"), record("identity"), upload("apply")],
  peristiwa: [record("history"), form("identity"), form("dates"), form("notes"), list("record")],
  "ajukan-kalibrasi": [record("process"), form("identity"), form("notes"), form("save"), record("process"), record("history")],
  "proses-kalibrasi": [scene("inbox", "item"), record("identity"), record("process"), form("identity"), record("history")],
  "arsip-alat": [record("identity"), list("archive"), list("archive"), record("edit")],
  "qc-review": [qc("source"), qc("points"), qc("send"), qc("reply"), qc("close"), qc("reopen")],
  "qc-response": [scene("inbox", "item"), qc("points"), record("edit"), qc("review"), qc("close")],
  matriks: [list("module"), scene("matrix", "grid"), record("identity"), list("export")],
  "impor-pegawai": [upload("template"), upload("file"), upload("mapping"), upload("review"), upload("apply")],
  akun: [scene("master", "identity"), scene("accounts", "identity"), scene("accounts", "save"), scene("accounts", "roles"), scene("accounts", "scope"), scene("login", "submit")],
  penugasan: [scene("accounts", "identity"), scene("accounts", "roles"), scene("accounts", "scope"), scene("master", "assignments"), scene("audit", "event")],
  "pengguna-massal": [scene("master", "assignments"), upload("template"), upload("review"), upload("apply"), upload("result")],
  audit: [scene("audit", "search"), scene("audit", "event"), scene("audit", "values"), record("edit")],
  "email-admin": [scene("mail", "mode"), scene("mail", "template"), scene("mail", "recipient"), scene("mail", "delivery")],
  pimpinan: [scene("dashboard", "priority"), list("search"), record("process"), scene("report", "summary")],
  simulasi: [scene("simulation", "entry"), scene("simulation", "banner"), scene("simulation", "workspace"), scene("help", "context"), scene("simulation", "exit")],
  bantuan: [list("search"), scene("accounts", "scope"), scene("help", "error"), upload("review"), scene("help", "context")],
} satisfies Record<GuideModuleId, VisualScene[]>;

export function visualModule(topic: GuideModuleId, role: Role) {
  if (/klien|pipeline/.test(topic) || role === "account_manager") return "Sertifikat Klien";
  if (/alat|kalibrasi|peristiwa/.test(topic) || role === "equipment_manager" || role === "coordinator") return "Kalibrasi Alat";
  return "Kompetensi Personil";
}

export function visualSubject(module: string) {
  return module === "Kalibrasi Alat" ? "Hydrometer Contoh" : module === "Sertifikat Klien" ? "PT Contoh Latihan" : "Pegawai Contoh";
}
