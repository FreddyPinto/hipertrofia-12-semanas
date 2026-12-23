import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Connect, Plugin } from "vite";

type Row = Record<string, unknown> & { id: string };
type DbShape = Record<string, Row[]>;

const TABLES = new Set([
  "training_weeks",
  "upper_a_exercises",
  "lower_a_exercises",
  "upper_b_exercises",
  "lower_b_exercises",
]);

const SEARCH_FIELDS: Record<string, string[]> = {
  training_weeks: ["semana", "fase", "observaciones"],
  upper_a_exercises: ["semana", "fase", "ejercicio", "rangoReps", "serie1", "serie2", "serie3", "serie4", "notas"],
  lower_a_exercises: ["semana", "fase", "ejercicio", "rangoReps", "serie1", "serie2", "serie3", "serie4", "notas"],
  upper_b_exercises: ["semana", "fase", "ejercicio", "rangoReps", "serie1", "serie2", "serie3", "serie4", "notas"],
  lower_b_exercises: ["semana", "fase", "ejercicio", "rangoReps", "serie1", "serie2", "serie3", "serie4", "notas"],
};

const NULLABLE_DATE_FIELDS = new Set(["fecha", "fechaInicio"]);
const NUMERIC_FIELDS = new Set(["series", "cargaKg", "descanso", "rir"]);

function dbPath(): string {
  return path.resolve(process.cwd(), "local/db.json");
}

function readDb(): DbShape {
  const file = dbPath();
  if (!fs.existsSync(file)) {
    return {
      training_weeks: [],
      upper_a_exercises: [],
      lower_a_exercises: [],
      upper_b_exercises: [],
      lower_b_exercises: [],
    };
  }
  return JSON.parse(fs.readFileSync(file, "utf8")) as DbShape;
}

function writeDb(db: DbShape): void {
  const file = dbPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(db, null, 2) + "\n", "utf8");
}

function sortDescById(rows: Row[]): Row[] {
  return [...rows].sort((a, b) => {
    const aNum = Number(a.id);
    const bNum = Number(b.id);
    if (Number.isFinite(aNum) && Number.isFinite(bNum)) return bNum - aNum;
    return String(b.id).localeCompare(String(a.id));
  });
}

function normalizeValue(key: string, value: unknown): unknown {
  if (NULLABLE_DATE_FIELDS.has(key) && (value === "" || value === undefined)) {
    return null;
  }
  if (NUMERIC_FIELDS.has(key)) {
    if (value === "" || value === null || value === undefined) return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return value === undefined ? null : value;
}

function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw) as Record<string, unknown>);
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

function createMiddleware(): Connect.NextHandleFunction {
  return async (req, res, next) => {
    const rawUrl = req.url ?? "";
    if (!rawUrl.startsWith("/app-api/")) {
      next();
      return;
    }

    const url = new URL(rawUrl, "http://127.0.0.1");
    const segments = url.pathname
      .replace(/^\/app-api\//, "")
      .split("/")
      .filter(Boolean)
      .map((s) => decodeURIComponent(s));

    const table = segments[0];
    if (!table || !TABLES.has(table)) {
      sendJson(res, 404, { error: "table not found" });
      return;
    }

    const method = (req.method ?? "GET").toUpperCase();
    if (method === "OPTIONS") {
      res.statusCode = 204;
      res.end();
      return;
    }

    const db = readDb();
    const rows = Array.isArray(db[table]) ? db[table] : [];

    // GET /app-api/:table/by/:column/:value
    if (method === "GET" && segments.length === 4 && segments[1] === "by") {
      const column = segments[2];
      const value = segments[3];
      const matched = sortDescById(
        rows.filter((row) => String(row[column] ?? "") === value),
      );
      sendJson(res, 200, matched);
      return;
    }

    // GET /app-api/:table
    if (method === "GET" && segments.length === 1) {
      const limitParam = url.searchParams.get("limit");
      const offsetParam = url.searchParams.get("offset");
      const qParam = url.searchParams.get("q");
      const ordered = sortDescById(rows);

      if (limitParam === null && offsetParam === null && qParam === null) {
        sendJson(res, 200, ordered);
        return;
      }

      const take = Math.min(Math.max(Math.floor(Number(limitParam)) || 50, 1), 500);
      const skip = Math.max(Math.floor(Number(offsetParam)) || 0, 0);
      const find = (qParam ?? "").trim().toLowerCase();
      const fields = SEARCH_FIELDS[table] ?? [];

      const filtered = !find
        ? ordered
        : ordered.filter((row) =>
            fields
              .map((field) => String(row[field] ?? ""))
              .join(" ")
              .toLowerCase()
              .includes(find),
          );

      sendJson(res, 200, {
        rows: filtered.slice(skip, skip + take),
        total: filtered.length,
      });
      return;
    }

    // POST /app-api/:table
    if (method === "POST" && segments.length === 1) {
      try {
        const body = await readBody(req);
        const maxId = rows.reduce((max, row) => {
          const n = Number(row.id);
          return Number.isFinite(n) && n > max ? n : max;
        }, 0);
        const created: Row = { id: String(maxId + 1) };
        for (const [key, value] of Object.entries(body)) {
          if (key === "id") continue;
          created[key] = normalizeValue(key, value);
        }
        db[table] = [created, ...rows];
        writeDb(db);
        sendJson(res, 201, created);
      } catch {
        sendJson(res, 400, { error: "invalid json body" });
      }
      return;
    }

    // PATCH /app-api/:table/:id
    if (method === "PATCH" && segments.length === 2) {
      const id = segments[1];
      const idx = rows.findIndex((row) => String(row.id) === id);
      if (idx === -1) {
        sendJson(res, 404, { error: "not found" });
        return;
      }
      try {
        const body = await readBody(req);
        const updated: Row = { ...rows[idx] };
        for (const [key, value] of Object.entries(body)) {
          if (key === "id") continue;
          updated[key] = normalizeValue(key, value);
        }
        rows[idx] = updated;
        db[table] = rows;
        writeDb(db);
        sendJson(res, 200, updated);
      } catch {
        sendJson(res, 400, { error: "invalid json body" });
      }
      return;
    }

    // DELETE /app-api/:table/:id
    if (method === "DELETE" && segments.length === 2) {
      const id = segments[1];
      db[table] = rows.filter((row) => String(row.id) !== id);
      writeDb(db);
      res.statusCode = 204;
      res.end();
      return;
    }

    sendJson(res, 405, { error: "method not allowed" });
  };
}

export function localApiPlugin(): Plugin {
  const middleware = createMiddleware();
  return {
    name: "glide-local-api",
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
  };
}
