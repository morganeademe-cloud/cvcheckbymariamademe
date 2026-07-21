import fs from "fs";
import path from "path";
import crypto from "crypto";

// Stockage simple par fichiers JSON.
// Suffisant pour une démo / un petit volume. Pour la production, remplacer
// par une vraie base (Postgres + Prisma, Supabase, etc.) en gardant la même
// interface (getAnalysis / createAnalysis / updateAnalysis).

const DATA_DIR = path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "analyses.json");

export type Axis = {
  label: string;
  current: number;
  potential: number;
};

export type Analysis = {
  id: string;
  createdAt: string;
  fileName: string;
  cvText: string;
  jobText: string;
  overallScore: number;
  potentialScore: number;
  axes: Axis[];
  strengths: string[];
  improvements: string[];
  paid: boolean;
  optimizedCv?: {
    fullName: string;
    title: string;
    summary: string;
    experience: { role: string; company: string; period: string; bullets: string[] }[];
    skills: string[];
    languages: string[];
  };
};

function ensureStore() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, "{}", "utf-8");
}

function readAll(): Record<string, Analysis> {
  ensureStore();
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf-8"));
  } catch {
    return {};
  }
}

function writeAll(data: Record<string, Analysis>) {
  ensureStore();
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), "utf-8");
}

export function createAnalysis(input: Omit<Analysis, "id" | "createdAt" | "paid">): Analysis {
  const all = readAll();
  const id = crypto.randomUUID();
  const analysis: Analysis = {
    ...input,
    id,
    createdAt: new Date().toISOString(),
    paid: false,
  };
  all[id] = analysis;
  writeAll(all);
  return analysis;
}

export function getAnalysis(id: string): Analysis | undefined {
  const all = readAll();
  return all[id];
}

export function updateAnalysis(id: string, patch: Partial<Analysis>): Analysis | undefined {
  const all = readAll();
  if (!all[id]) return undefined;
  all[id] = { ...all[id], ...patch };
  writeAll(all);
  return all[id];
}
