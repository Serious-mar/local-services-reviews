import express from "express";
import cors from "cors";
import pino from "pino";
import pinoHttp from "pino-http";
import { env } from "./env.js";
import { placesRouter } from "./api/places.js";
import { pool } from "./db/pool.js";

const logger = pino({ level: "info" });

const app = express();
app.disable("x-powered-by");

app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
    credentials: false
  })
);
app.use(express.json({ limit: "200kb" }));
app.use(pinoHttp({ logger }));

app.get("/api/health", async (_req, res) => {
  try {
    const db = await pool.query("SELECT 1 AS ok");
    res.json({ ok: true, db: db.rows[0]?.ok === 1 });
  } catch (err) {
    logger.warn({ err }, "healthcheck database unavailable");
    res.status(200).json({ ok: true, db: false });
  }
});

app.use("/api/places", placesRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "backend listening");
});

