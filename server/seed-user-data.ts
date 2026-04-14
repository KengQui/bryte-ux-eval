import { db } from "./db";
import { sql } from "drizzle-orm";
import * as fs from "fs";
import * as path from "path";

function loadJson(filename: string): any[] {
  const filePath = path.join(__dirname, "seed-data", filename);
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

async function tableIsEmpty(table: string): Promise<boolean> {
  const result = await db.execute(sql.raw(`SELECT COUNT(*) as cnt FROM ${table}`));
  const rows = result.rows || result;
  return Number((rows as any[])[0]?.cnt) === 0;
}

async function seedTable(table: string, filename: string) {
  const empty = await tableIsEmpty(table);
  if (!empty) return;

  const data = loadJson(filename);
  if (data.length === 0) return;

  const columns = Object.keys(data[0]);
  const colNames = columns.map(c => `"${c}"`).join(", ");

  for (let i = 0; i < data.length; i += 50) {
    const batch = data.slice(i, i + 50);
    const valueSets = batch.map(row => {
      const vals = columns.map(col => {
        const v = row[col];
        if (v === null || v === undefined) return "NULL";
        if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
        if (typeof v === "number") return String(v);
        if (Array.isArray(v) || typeof v === "object") {
          return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
        }
        return `'${String(v).replace(/'/g, "''")}'`;
      });
      return `(${vals.join(", ")})`;
    });

    await db.execute(sql.raw(
      `INSERT INTO ${table} (${colNames}) VALUES ${valueSets.join(", ")} ON CONFLICT DO NOTHING`
    ));
  }

  console.log(`  Seeded ${table}: ${data.length} rows`);
}

export async function seedUserData() {
  console.log("=== Seeding user data (if tables are empty) ===");

  await seedTable("assessments", "assessments.json");
  await seedTable("assessment_scorecard_evaluations", "assessment_scorecard_evaluations.json");
  await seedTable("assessment_checklist_items", "assessment_checklist_items.json");
  await seedTable("activity_stickers", "activity_stickers.json");
  await seedTable("activity_scenario_votes", "activity_scenario_votes.json");
  await seedTable("activity_checklist_items", "activity_checklist_items.json");
  await seedTable("analysis_notes", "analysis_notes.json");
  await seedTable("discussion_flags", "discussion_flags.json");

  console.log("=== User data seeding complete ===");
}
