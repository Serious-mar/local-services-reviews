import { pool } from "./pool.js";
import { migrations } from "./migrations.js";

async function ensureMigrationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id TEXT PRIMARY KEY,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

async function hasMigration(id: string): Promise<boolean> {
  const res = await pool.query<{ id: string }>(
    "SELECT id FROM _migrations WHERE id=$1",
    [id]
  );
  return res.rowCount > 0;
}

async function recordMigration(id: string) {
  await pool.query("INSERT INTO _migrations (id) VALUES ($1)", [id]);
}

async function main() {
  await ensureMigrationsTable();

  for (const m of migrations) {
    // sequential, deterministic
    if (await hasMigration(m.id)) continue;
    await pool.query("BEGIN");
    try {
      await pool.query(m.upSql);
      await recordMigration(m.id);
      await pool.query("COMMIT");
      // eslint-disable-next-line no-console
      console.log(`[db] migrated: ${m.id}`);
    } catch (err) {
      await pool.query("ROLLBACK");
      throw err;
    }
  }
}

main()
  .then(async () => {
    await pool.end();
  })
  .catch(async (err) => {
    // eslint-disable-next-line no-console
    console.error("[db] migration failed", err);
    await pool.end();
    process.exitCode = 1;
  });

