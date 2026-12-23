import { Hono } from "hono";
import { neon, types } from "@neondatabase/serverless";

types.setTypeParser(types.builtins.NUMERIC, (v) => Number(v));
types.setTypeParser(types.builtins.INT8, (v) => Number(v));
types.setTypeParser(types.builtins.DATE, (v) => v);

type Env = { DATABASE_URL: string };
const app = new Hono<{ Bindings: Env }>();

app.get("/app-api/training_weeks", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	const { limit, offset, q } = c.req.query();
	if (limit === undefined && offset === undefined && q === undefined) return c.json(await sql`SELECT "id"::text AS "id", "semana", "fase", "fecha_inicio" AS "fechaInicio", "lunes_upper_a" AS "lunesUpperA", "martes_lower_a" AS "martesLowerA", "jueves_upper_b" AS "juevesUpperB", "viernes_lower_b" AS "viernesLowerB", "observaciones" FROM "training_weeks" ORDER BY "id" DESC`);
	const take = Math.min(Math.max(Math.floor(Number(limit)) || 50, 1), 500);
	const skip = Math.max(Math.floor(Number(offset)) || 0, 0);
	const find = (q ?? "").trim().toLowerCase();
	const [rows, counted] = await Promise.all([
		sql`SELECT "id"::text AS "id", "semana", "fase", "fecha_inicio" AS "fechaInicio", "lunes_upper_a" AS "lunesUpperA", "martes_lower_a" AS "martesLowerA", "jueves_upper_b" AS "juevesUpperB", "viernes_lower_b" AS "viernesLowerB", "observaciones" FROM "training_weeks" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "observaciones")), ${find}) > 0) ORDER BY "training_weeks"."id" DESC LIMIT ${take} OFFSET ${skip}`,
		sql`SELECT count(*) AS total FROM "training_weeks" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "observaciones")), ${find}) > 0)`,
	]);
	return c.json({ rows, total: Number(counted[0]?.total ?? 0) });
});
app.post("/app-api/training_weeks", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`INSERT INTO "training_weeks" ("semana", "fase", "fecha_inicio", "lunes_upper_a", "martes_lower_a", "jueves_upper_b", "viernes_lower_b", "observaciones") VALUES (${b.semana ?? null}, ${b.fase ?? null}, ${b.fechaInicio === "" ? null : b.fechaInicio ?? null}, ${b.lunesUpperA === "" ? null : b.lunesUpperA ?? null}, ${b.martesLowerA === "" ? null : b.martesLowerA ?? null}, ${b.juevesUpperB === "" ? null : b.juevesUpperB ?? null}, ${b.viernesLowerB === "" ? null : b.viernesLowerB ?? null}, ${b.observaciones ?? null}) RETURNING "id"::text AS "id", "semana", "fase", "fecha_inicio" AS "fechaInicio", "lunes_upper_a" AS "lunesUpperA", "martes_lower_a" AS "martesLowerA", "jueves_upper_b" AS "juevesUpperB", "viernes_lower_b" AS "viernesLowerB", "observaciones"`;
	return c.json(row, 201);
});
app.patch("/app-api/training_weeks/:id", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`UPDATE "training_weeks" SET "semana" = CASE WHEN ${"semana" in b} THEN ${b.semana ?? null} ELSE "semana" END, "fase" = CASE WHEN ${"fase" in b} THEN ${b.fase ?? null} ELSE "fase" END, "fecha_inicio" = CASE WHEN ${"fechaInicio" in b} THEN ${b.fechaInicio === "" ? null : b.fechaInicio ?? null} ELSE "fecha_inicio" END, "lunes_upper_a" = CASE WHEN ${"lunesUpperA" in b} THEN ${b.lunesUpperA === "" ? null : b.lunesUpperA ?? null} ELSE "lunes_upper_a" END, "martes_lower_a" = CASE WHEN ${"martesLowerA" in b} THEN ${b.martesLowerA === "" ? null : b.martesLowerA ?? null} ELSE "martes_lower_a" END, "jueves_upper_b" = CASE WHEN ${"juevesUpperB" in b} THEN ${b.juevesUpperB === "" ? null : b.juevesUpperB ?? null} ELSE "jueves_upper_b" END, "viernes_lower_b" = CASE WHEN ${"viernesLowerB" in b} THEN ${b.viernesLowerB === "" ? null : b.viernesLowerB ?? null} ELSE "viernes_lower_b" END, "observaciones" = CASE WHEN ${"observaciones" in b} THEN ${b.observaciones ?? null} ELSE "observaciones" END WHERE "id" = ${c.req.param("id")}::bigint RETURNING "id"::text AS "id", "semana", "fase", "fecha_inicio" AS "fechaInicio", "lunes_upper_a" AS "lunesUpperA", "martes_lower_a" AS "martesLowerA", "jueves_upper_b" AS "juevesUpperB", "viernes_lower_b" AS "viernesLowerB", "observaciones"`;
	return row ? c.json(row) : c.json({ error: "not found" }, 404);
});
app.delete("/app-api/training_weeks/:id", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	await sql`DELETE FROM "training_weeks" WHERE "id" = ${c.req.param("id")}::bigint`;
	return c.body(null, 204);
});

app.get("/app-api/upper_a_exercises", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	const { limit, offset, q } = c.req.query();
	if (limit === undefined && offset === undefined && q === undefined) return c.json(await sql`SELECT "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas" FROM "upper_a_exercises" ORDER BY "id" DESC`);
	const take = Math.min(Math.max(Math.floor(Number(limit)) || 50, 1), 500);
	const skip = Math.max(Math.floor(Number(offset)) || 0, 0);
	const find = (q ?? "").trim().toLowerCase();
	const [rows, counted] = await Promise.all([
		sql`SELECT "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas" FROM "upper_a_exercises" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "ejercicio", "rango_reps", "serie_1", "serie_2", "serie_3", "serie_4", "notas")), ${find}) > 0) ORDER BY "upper_a_exercises"."id" DESC LIMIT ${take} OFFSET ${skip}`,
		sql`SELECT count(*) AS total FROM "upper_a_exercises" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "ejercicio", "rango_reps", "serie_1", "serie_2", "serie_3", "serie_4", "notas")), ${find}) > 0)`,
	]);
	return c.json({ rows, total: Number(counted[0]?.total ?? 0) });
});
app.post("/app-api/upper_a_exercises", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`INSERT INTO "upper_a_exercises" ("semana", "fase", "fecha", "ejercicio", "series", "rango_reps", "carga_kg", "serie_1", "serie_2", "serie_3", "serie_4", "descanso", "rir", "notas") VALUES (${b.semana ?? null}, ${b.fase ?? null}, ${b.fecha === "" ? null : b.fecha ?? null}, ${b.ejercicio ?? null}, ${b.series === "" ? null : b.series ?? null}, ${b.rangoReps ?? null}, ${b.cargaKg === "" ? null : b.cargaKg ?? null}, ${b.serie1 ?? null}, ${b.serie2 ?? null}, ${b.serie3 ?? null}, ${b.serie4 ?? null}, ${b.descanso === "" ? null : b.descanso ?? null}, ${b.rir === "" ? null : b.rir ?? null}, ${b.notas ?? null}) RETURNING "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas"`;
	return c.json(row, 201);
});
app.patch("/app-api/upper_a_exercises/:id", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`UPDATE "upper_a_exercises" SET "semana" = CASE WHEN ${"semana" in b} THEN ${b.semana ?? null} ELSE "semana" END, "fase" = CASE WHEN ${"fase" in b} THEN ${b.fase ?? null} ELSE "fase" END, "fecha" = CASE WHEN ${"fecha" in b} THEN ${b.fecha === "" ? null : b.fecha ?? null} ELSE "fecha" END, "ejercicio" = CASE WHEN ${"ejercicio" in b} THEN ${b.ejercicio ?? null} ELSE "ejercicio" END, "series" = CASE WHEN ${"series" in b} THEN ${b.series === "" ? null : b.series ?? null} ELSE "series" END, "rango_reps" = CASE WHEN ${"rangoReps" in b} THEN ${b.rangoReps ?? null} ELSE "rango_reps" END, "carga_kg" = CASE WHEN ${"cargaKg" in b} THEN ${b.cargaKg === "" ? null : b.cargaKg ?? null} ELSE "carga_kg" END, "serie_1" = CASE WHEN ${"serie1" in b} THEN ${b.serie1 ?? null} ELSE "serie_1" END, "serie_2" = CASE WHEN ${"serie2" in b} THEN ${b.serie2 ?? null} ELSE "serie_2" END, "serie_3" = CASE WHEN ${"serie3" in b} THEN ${b.serie3 ?? null} ELSE "serie_3" END, "serie_4" = CASE WHEN ${"serie4" in b} THEN ${b.serie4 ?? null} ELSE "serie_4" END, "descanso" = CASE WHEN ${"descanso" in b} THEN ${b.descanso === "" ? null : b.descanso ?? null} ELSE "descanso" END, "rir" = CASE WHEN ${"rir" in b} THEN ${b.rir === "" ? null : b.rir ?? null} ELSE "rir" END, "notas" = CASE WHEN ${"notas" in b} THEN ${b.notas ?? null} ELSE "notas" END WHERE "id" = ${c.req.param("id")}::bigint RETURNING "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas"`;
	return row ? c.json(row) : c.json({ error: "not found" }, 404);
});
app.delete("/app-api/upper_a_exercises/:id", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	await sql`DELETE FROM "upper_a_exercises" WHERE "id" = ${c.req.param("id")}::bigint`;
	return c.body(null, 204);
});

app.get("/app-api/lower_a_exercises", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	const { limit, offset, q } = c.req.query();
	if (limit === undefined && offset === undefined && q === undefined) return c.json(await sql`SELECT "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas" FROM "lower_a_exercises" ORDER BY "id" DESC`);
	const take = Math.min(Math.max(Math.floor(Number(limit)) || 50, 1), 500);
	const skip = Math.max(Math.floor(Number(offset)) || 0, 0);
	const find = (q ?? "").trim().toLowerCase();
	const [rows, counted] = await Promise.all([
		sql`SELECT "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas" FROM "lower_a_exercises" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "ejercicio", "rango_reps", "serie_1", "serie_2", "serie_3", "serie_4", "notas")), ${find}) > 0) ORDER BY "lower_a_exercises"."id" DESC LIMIT ${take} OFFSET ${skip}`,
		sql`SELECT count(*) AS total FROM "lower_a_exercises" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "ejercicio", "rango_reps", "serie_1", "serie_2", "serie_3", "serie_4", "notas")), ${find}) > 0)`,
	]);
	return c.json({ rows, total: Number(counted[0]?.total ?? 0) });
});
app.post("/app-api/lower_a_exercises", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`INSERT INTO "lower_a_exercises" ("semana", "fase", "fecha", "ejercicio", "series", "rango_reps", "carga_kg", "serie_1", "serie_2", "serie_3", "serie_4", "descanso", "rir", "notas") VALUES (${b.semana ?? null}, ${b.fase ?? null}, ${b.fecha === "" ? null : b.fecha ?? null}, ${b.ejercicio ?? null}, ${b.series === "" ? null : b.series ?? null}, ${b.rangoReps ?? null}, ${b.cargaKg === "" ? null : b.cargaKg ?? null}, ${b.serie1 ?? null}, ${b.serie2 ?? null}, ${b.serie3 ?? null}, ${b.serie4 ?? null}, ${b.descanso === "" ? null : b.descanso ?? null}, ${b.rir === "" ? null : b.rir ?? null}, ${b.notas ?? null}) RETURNING "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas"`;
	return c.json(row, 201);
});
app.patch("/app-api/lower_a_exercises/:id", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`UPDATE "lower_a_exercises" SET "semana" = CASE WHEN ${"semana" in b} THEN ${b.semana ?? null} ELSE "semana" END, "fase" = CASE WHEN ${"fase" in b} THEN ${b.fase ?? null} ELSE "fase" END, "fecha" = CASE WHEN ${"fecha" in b} THEN ${b.fecha === "" ? null : b.fecha ?? null} ELSE "fecha" END, "ejercicio" = CASE WHEN ${"ejercicio" in b} THEN ${b.ejercicio ?? null} ELSE "ejercicio" END, "series" = CASE WHEN ${"series" in b} THEN ${b.series === "" ? null : b.series ?? null} ELSE "series" END, "rango_reps" = CASE WHEN ${"rangoReps" in b} THEN ${b.rangoReps ?? null} ELSE "rango_reps" END, "carga_kg" = CASE WHEN ${"cargaKg" in b} THEN ${b.cargaKg === "" ? null : b.cargaKg ?? null} ELSE "carga_kg" END, "serie_1" = CASE WHEN ${"serie1" in b} THEN ${b.serie1 ?? null} ELSE "serie_1" END, "serie_2" = CASE WHEN ${"serie2" in b} THEN ${b.serie2 ?? null} ELSE "serie_2" END, "serie_3" = CASE WHEN ${"serie3" in b} THEN ${b.serie3 ?? null} ELSE "serie_3" END, "serie_4" = CASE WHEN ${"serie4" in b} THEN ${b.serie4 ?? null} ELSE "serie_4" END, "descanso" = CASE WHEN ${"descanso" in b} THEN ${b.descanso === "" ? null : b.descanso ?? null} ELSE "descanso" END, "rir" = CASE WHEN ${"rir" in b} THEN ${b.rir === "" ? null : b.rir ?? null} ELSE "rir" END, "notas" = CASE WHEN ${"notas" in b} THEN ${b.notas ?? null} ELSE "notas" END WHERE "id" = ${c.req.param("id")}::bigint RETURNING "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas"`;
	return row ? c.json(row) : c.json({ error: "not found" }, 404);
});
app.delete("/app-api/lower_a_exercises/:id", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	await sql`DELETE FROM "lower_a_exercises" WHERE "id" = ${c.req.param("id")}::bigint`;
	return c.body(null, 204);
});

app.get("/app-api/upper_b_exercises", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	const { limit, offset, q } = c.req.query();
	if (limit === undefined && offset === undefined && q === undefined) return c.json(await sql`SELECT "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas" FROM "upper_b_exercises" ORDER BY "id" DESC`);
	const take = Math.min(Math.max(Math.floor(Number(limit)) || 50, 1), 500);
	const skip = Math.max(Math.floor(Number(offset)) || 0, 0);
	const find = (q ?? "").trim().toLowerCase();
	const [rows, counted] = await Promise.all([
		sql`SELECT "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas" FROM "upper_b_exercises" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "ejercicio", "rango_reps", "serie_1", "serie_2", "serie_3", "serie_4", "notas")), ${find}) > 0) ORDER BY "upper_b_exercises"."id" DESC LIMIT ${take} OFFSET ${skip}`,
		sql`SELECT count(*) AS total FROM "upper_b_exercises" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "ejercicio", "rango_reps", "serie_1", "serie_2", "serie_3", "serie_4", "notas")), ${find}) > 0)`,
	]);
	return c.json({ rows, total: Number(counted[0]?.total ?? 0) });
});
app.post("/app-api/upper_b_exercises", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`INSERT INTO "upper_b_exercises" ("semana", "fase", "fecha", "ejercicio", "series", "rango_reps", "carga_kg", "serie_1", "serie_2", "serie_3", "serie_4", "descanso", "rir", "notas") VALUES (${b.semana ?? null}, ${b.fase ?? null}, ${b.fecha === "" ? null : b.fecha ?? null}, ${b.ejercicio ?? null}, ${b.series === "" ? null : b.series ?? null}, ${b.rangoReps ?? null}, ${b.cargaKg === "" ? null : b.cargaKg ?? null}, ${b.serie1 ?? null}, ${b.serie2 ?? null}, ${b.serie3 ?? null}, ${b.serie4 ?? null}, ${b.descanso === "" ? null : b.descanso ?? null}, ${b.rir === "" ? null : b.rir ?? null}, ${b.notas ?? null}) RETURNING "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas"`;
	return c.json(row, 201);
});
app.patch("/app-api/upper_b_exercises/:id", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`UPDATE "upper_b_exercises" SET "semana" = CASE WHEN ${"semana" in b} THEN ${b.semana ?? null} ELSE "semana" END, "fase" = CASE WHEN ${"fase" in b} THEN ${b.fase ?? null} ELSE "fase" END, "fecha" = CASE WHEN ${"fecha" in b} THEN ${b.fecha === "" ? null : b.fecha ?? null} ELSE "fecha" END, "ejercicio" = CASE WHEN ${"ejercicio" in b} THEN ${b.ejercicio ?? null} ELSE "ejercicio" END, "series" = CASE WHEN ${"series" in b} THEN ${b.series === "" ? null : b.series ?? null} ELSE "series" END, "rango_reps" = CASE WHEN ${"rangoReps" in b} THEN ${b.rangoReps ?? null} ELSE "rango_reps" END, "carga_kg" = CASE WHEN ${"cargaKg" in b} THEN ${b.cargaKg === "" ? null : b.cargaKg ?? null} ELSE "carga_kg" END, "serie_1" = CASE WHEN ${"serie1" in b} THEN ${b.serie1 ?? null} ELSE "serie_1" END, "serie_2" = CASE WHEN ${"serie2" in b} THEN ${b.serie2 ?? null} ELSE "serie_2" END, "serie_3" = CASE WHEN ${"serie3" in b} THEN ${b.serie3 ?? null} ELSE "serie_3" END, "serie_4" = CASE WHEN ${"serie4" in b} THEN ${b.serie4 ?? null} ELSE "serie_4" END, "descanso" = CASE WHEN ${"descanso" in b} THEN ${b.descanso === "" ? null : b.descanso ?? null} ELSE "descanso" END, "rir" = CASE WHEN ${"rir" in b} THEN ${b.rir === "" ? null : b.rir ?? null} ELSE "rir" END, "notas" = CASE WHEN ${"notas" in b} THEN ${b.notas ?? null} ELSE "notas" END WHERE "id" = ${c.req.param("id")}::bigint RETURNING "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas"`;
	return row ? c.json(row) : c.json({ error: "not found" }, 404);
});
app.delete("/app-api/upper_b_exercises/:id", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	await sql`DELETE FROM "upper_b_exercises" WHERE "id" = ${c.req.param("id")}::bigint`;
	return c.body(null, 204);
});

app.get("/app-api/lower_b_exercises", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	const { limit, offset, q } = c.req.query();
	if (limit === undefined && offset === undefined && q === undefined) return c.json(await sql`SELECT "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas" FROM "lower_b_exercises" ORDER BY "id" DESC`);
	const take = Math.min(Math.max(Math.floor(Number(limit)) || 50, 1), 500);
	const skip = Math.max(Math.floor(Number(offset)) || 0, 0);
	const find = (q ?? "").trim().toLowerCase();
	const [rows, counted] = await Promise.all([
		sql`SELECT "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas" FROM "lower_b_exercises" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "ejercicio", "rango_reps", "serie_1", "serie_2", "serie_3", "serie_4", "notas")), ${find}) > 0) ORDER BY "lower_b_exercises"."id" DESC LIMIT ${take} OFFSET ${skip}`,
		sql`SELECT count(*) AS total FROM "lower_b_exercises" WHERE (${find} = '' OR strpos(lower(concat_ws(' ', "semana", "fase", "ejercicio", "rango_reps", "serie_1", "serie_2", "serie_3", "serie_4", "notas")), ${find}) > 0)`,
	]);
	return c.json({ rows, total: Number(counted[0]?.total ?? 0) });
});
app.post("/app-api/lower_b_exercises", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`INSERT INTO "lower_b_exercises" ("semana", "fase", "fecha", "ejercicio", "series", "rango_reps", "carga_kg", "serie_1", "serie_2", "serie_3", "serie_4", "descanso", "rir", "notas") VALUES (${b.semana ?? null}, ${b.fase ?? null}, ${b.fecha === "" ? null : b.fecha ?? null}, ${b.ejercicio ?? null}, ${b.series === "" ? null : b.series ?? null}, ${b.rangoReps ?? null}, ${b.cargaKg === "" ? null : b.cargaKg ?? null}, ${b.serie1 ?? null}, ${b.serie2 ?? null}, ${b.serie3 ?? null}, ${b.serie4 ?? null}, ${b.descanso === "" ? null : b.descanso ?? null}, ${b.rir === "" ? null : b.rir ?? null}, ${b.notas ?? null}) RETURNING "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas"`;
	return c.json(row, 201);
});
app.patch("/app-api/lower_b_exercises/:id", async (c) => {
	const b = await c.req.json();
	const sql = neon(c.env.DATABASE_URL);
	const [row] = await sql`UPDATE "lower_b_exercises" SET "semana" = CASE WHEN ${"semana" in b} THEN ${b.semana ?? null} ELSE "semana" END, "fase" = CASE WHEN ${"fase" in b} THEN ${b.fase ?? null} ELSE "fase" END, "fecha" = CASE WHEN ${"fecha" in b} THEN ${b.fecha === "" ? null : b.fecha ?? null} ELSE "fecha" END, "ejercicio" = CASE WHEN ${"ejercicio" in b} THEN ${b.ejercicio ?? null} ELSE "ejercicio" END, "series" = CASE WHEN ${"series" in b} THEN ${b.series === "" ? null : b.series ?? null} ELSE "series" END, "rango_reps" = CASE WHEN ${"rangoReps" in b} THEN ${b.rangoReps ?? null} ELSE "rango_reps" END, "carga_kg" = CASE WHEN ${"cargaKg" in b} THEN ${b.cargaKg === "" ? null : b.cargaKg ?? null} ELSE "carga_kg" END, "serie_1" = CASE WHEN ${"serie1" in b} THEN ${b.serie1 ?? null} ELSE "serie_1" END, "serie_2" = CASE WHEN ${"serie2" in b} THEN ${b.serie2 ?? null} ELSE "serie_2" END, "serie_3" = CASE WHEN ${"serie3" in b} THEN ${b.serie3 ?? null} ELSE "serie_3" END, "serie_4" = CASE WHEN ${"serie4" in b} THEN ${b.serie4 ?? null} ELSE "serie_4" END, "descanso" = CASE WHEN ${"descanso" in b} THEN ${b.descanso === "" ? null : b.descanso ?? null} ELSE "descanso" END, "rir" = CASE WHEN ${"rir" in b} THEN ${b.rir === "" ? null : b.rir ?? null} ELSE "rir" END, "notas" = CASE WHEN ${"notas" in b} THEN ${b.notas ?? null} ELSE "notas" END WHERE "id" = ${c.req.param("id")}::bigint RETURNING "id"::text AS "id", "semana", "fase", "fecha", "ejercicio", "series", "rango_reps" AS "rangoReps", "carga_kg" AS "cargaKg", "serie_1" AS "serie1", "serie_2" AS "serie2", "serie_3" AS "serie3", "serie_4" AS "serie4", "descanso", "rir", "notas"`;
	return row ? c.json(row) : c.json({ error: "not found" }, 404);
});
app.delete("/app-api/lower_b_exercises/:id", async (c) => {
	const sql = neon(c.env.DATABASE_URL);
	await sql`DELETE FROM "lower_b_exercises" WHERE "id" = ${c.req.param("id")}::bigint`;
	return c.body(null, 204);
});

export default app;
// build_app 2376667b
