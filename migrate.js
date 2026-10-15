// migrate.js — runs all SQL files in /migrations in filename order
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";

// Load .env manually (Next.js doesn't load it for plain node scripts)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

const config = {
  host:     process.env.DB_HOST     || "127.0.0.1",
  port:     Number(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER     || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME     || "edubari_website",
  multipleStatements: true,
};

console.log(`\n🔌 Connecting to MySQL at ${config.host}:${config.port} — db: ${config.database} — user: ${config.user}\n`);

const schemaFile = path.join(__dirname, "schema_mysql.sql");
const migrationsDir = path.join(__dirname, "migrations");
const files = fs
  .readdirSync(migrationsDir)
  .filter((f) => f.endsWith(".sql"))
  .sort(); // runs in filename/date order

const conn = await mysql.createConnection(config);

const runSchema = process.argv.includes("--schema");

// Step 1: (Optional) Import full schema
if (runSchema) {
  console.log("▶ Importing base schema: schema_mysql.sql");
  try {
    // Strip CREATE DATABASE / USE statements — use the connected DB instead
    const schemaSql = fs.readFileSync(schemaFile, "utf8")
      .split(/\r?\n/)
      .filter((line) => !/^\s*(CREATE\s+DATABASE|USE\s+)/i.test(line))
      .join("\n");
    await conn.query(schemaSql);
    console.log("  ✅ Schema imported\n");
  } catch (err) {
    console.error("  ❌ Schema import failed:", err.message);
    await conn.end();
    process.exit(1);
  }
} else {
  console.log("ℹ️  Skipping schema import (use --schema flag to import). Running migrations only.\n");
}

// Step 2: Run migration files
if (files.length === 0) {
  console.log("No migration files found in /migrations.");
  await conn.end();
  process.exit(0);
}

for (const file of files) {
  const filePath = path.join(migrationsDir, file);
  const sql = fs.readFileSync(filePath, "utf8");
  console.log(`▶ Running: ${file}`);
  try {
    await conn.query(sql);
    console.log(`  ✅ Done\n`);
  } catch (err) {
    console.error(`  ❌ Failed: ${err.message}\n`);
    await conn.end();
    process.exit(1);
  }
}

await conn.end();
console.log("✅ All migrations completed.");
