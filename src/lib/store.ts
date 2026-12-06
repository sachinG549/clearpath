import { neon } from "@neondatabase/serverless";
import { connection } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { guideSchema, type Guide } from "@/lib/schema";

type Row = { payload: unknown };

const filePath = path.join(process.cwd(), ".data", "generated-guides.json");

let schemaReady: Promise<void> | null = null;

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

async function ensureSchema() {
  const sql = database();
  if (!sql) return;
  if (!schemaReady) {
    schemaReady = sql`
      CREATE TABLE IF NOT EXISTS generated_guides (
        normalized_key text PRIMARY KEY,
        slug text UNIQUE NOT NULL,
        app_name text NOT NULL,
        query text NOT NULL,
        payload jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )
    `
      .then(() => undefined)
      .catch((error: unknown) => {
        schemaReady = null;
        throw error;
      });
  }
  await schemaReady;
}

function asGuide(payload: unknown): Guide | null {
  const parsed = guideSchema.safeParse(payload);
  return parsed.success ? parsed.data : null;
}

async function readFileStore(): Promise<Guide[]> {
  try {
    const raw = await readFile(filePath, "utf8");
    const json = JSON.parse(raw) as unknown;
    if (!Array.isArray(json)) return [];
    return json.flatMap((item) => {
      const guide = asGuide(item);
      return guide ? [guide] : [];
    });
  } catch {
    return [];
  }
}

async function writeFileStore(guides: Guide[]) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(guides, null, 2));
}

export async function getStoredGuide(slugOrKey: string): Promise<Guide | null> {
  const sql = database();
  if (!sql) {
    if (process.env.VERCEL) return null;
    const guides = await readFileStore();
    return (
      guides.find(
        (guide) => guide.slug === slugOrKey || guide.normalizedKey === slugOrKey,
      ) ?? null
    );
  }

  try {
    await ensureSchema();
    const rows = (await sql`
      SELECT payload
      FROM generated_guides
      WHERE slug = ${slugOrKey} OR normalized_key = ${slugOrKey}
      LIMIT 1
    `) as Row[];
    return rows[0] ? asGuide(rows[0].payload) : null;
  } catch {
    return null;
  }
}

export async function listStoredGuides(): Promise<Guide[]> {
  await connection();
  const sql = database();
  if (!sql) {
    if (process.env.VERCEL) return [];
    return readFileStore();
  }
  try {
    await ensureSchema();
    const rows = (await sql`
      SELECT payload
      FROM generated_guides
      ORDER BY updated_at DESC
    `) as Row[];
    return rows.flatMap((row) => {
      const guide = asGuide(row.payload);
      return guide ? [guide] : [];
    });
  } catch {
    return [];
  }
}

export async function saveStoredGuide(guide: Guide, query: string): Promise<void> {
  const sql = database();
  if (!sql) {
    if (process.env.VERCEL) {
      throw new Error("Generated guides need DATABASE_URL. It is not available on this deployment.");
    }
    const guides = await readFileStore();
    const next = guides.filter((item) => item.normalizedKey !== guide.normalizedKey);
    next.unshift(guide);
    await writeFileStore(next);
    return;
  }

  await ensureSchema();
  const payload = JSON.stringify(guide);
  await sql`
    INSERT INTO generated_guides (normalized_key, slug, app_name, query, payload)
    VALUES (
      ${guide.normalizedKey},
      ${guide.slug},
      ${guide.appName},
      ${query},
      ${payload}::jsonb
    )
    ON CONFLICT (normalized_key) DO UPDATE SET
      slug = EXCLUDED.slug,
      app_name = EXCLUDED.app_name,
      query = EXCLUDED.query,
      payload = EXCLUDED.payload,
      updated_at = now()
  `;
}
