import { Router } from "express";
import { pool } from "../db/pool.js";
import { PlaceCategorySchema, CreateReviewSchema } from "./schema.js";

export const placesRouter = Router();

placesRouter.get("/", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
  const categoryRaw =
    typeof req.query.category === "string" ? req.query.category.trim() : "";
  const minRatingRaw =
    typeof req.query.minRating === "string" ? req.query.minRating.trim() : "";

  const category = categoryRaw
    ? PlaceCategorySchema.safeParse(categoryRaw).success
      ? categoryRaw
      : ""
    : "";

  const minRating = minRatingRaw ? Number(minRatingRaw) : undefined;
  const minRatingSafe =
    typeof minRating === "number" && Number.isFinite(minRating)
      ? Math.max(1, Math.min(5, minRating))
      : undefined;

  const params: unknown[] = [];
  const where: string[] = [];

  if (q) {
    params.push(`%${q}%`);
    where.push(
      `(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length})`
    );
  }
  if (city) {
    params.push(city);
    where.push(`p.city = $${params.length}`);
  }
  if (category) {
    params.push(category);
    where.push(`p.category = $${params.length}`);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const result = await pool.query(
    `
    SELECT
      p.*,
      COALESCE(AVG(r.rating), 0)::float AS avg_rating,
      COUNT(r.id)::int AS reviews_count
    FROM places p
    LEFT JOIN reviews r ON r.place_id = p.id
    ${whereSql}
    GROUP BY p.id
    ORDER BY avg_rating DESC, reviews_count DESC, p.created_at DESC
    `,
    params
  );

  let rows = result.rows as Array<Record<string, unknown>>;
  if (minRatingSafe != null) {
    rows = rows.filter((r) => Number(r.avg_rating ?? 0) >= minRatingSafe);
  }

  res.json({ places: rows });
});

placesRouter.get("/:id", async (req, res) => {
  const id = req.params.id;
  const placeRes = await pool.query(
    `
    SELECT
      p.*,
      COALESCE(AVG(r.rating), 0)::float AS avg_rating,
      COUNT(r.id)::int AS reviews_count
    FROM places p
    LEFT JOIN reviews r ON r.place_id = p.id
    WHERE p.id = $1
    GROUP BY p.id
    `,
    [id]
  );
  const place = placeRes.rows[0];
  if (!place) return res.status(404).json({ error: "Not found" });

  const reviewsRes = await pool.query(
    `
    SELECT *
    FROM reviews
    WHERE place_id = $1
    ORDER BY created_at DESC
    LIMIT 100
    `,
    [id]
  );

  res.json({ place, reviews: reviewsRes.rows });
});

placesRouter.post("/:id/reviews", async (req, res) => {
  const id = req.params.id;
  const parsed = CreateReviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation failed" });
  }

  const exists = await pool.query("SELECT 1 FROM places WHERE id=$1", [id]);
  if (exists.rowCount === 0) return res.status(404).json({ error: "Not found" });

  const { author_name, rating, comment } = parsed.data;
  const inserted = await pool.query(
    `
    INSERT INTO reviews (place_id, author_name, rating, comment)
    VALUES ($1,$2,$3,$4)
    RETURNING *
    `,
    [id, author_name, rating, comment]
  );

  res.status(201).json({ review: inserted.rows[0] });
});

