import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`submissions\` ADD \`ip\` text;`)
  await db.run(sql`ALTER TABLE \`submissions\` ADD \`email_normalized\` text;`)
  await db.run(sql`ALTER TABLE \`submissions\` ADD \`user_agent\` text;`)
  await db.run(sql`CREATE INDEX \`submissions_ip_idx\` ON \`submissions\` (\`ip\`);`)
  await db.run(sql`CREATE INDEX \`submissions_email_normalized_idx\` ON \`submissions\` (\`email_normalized\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`submissions_ip_idx\`;`)
  await db.run(sql`DROP INDEX \`submissions_email_normalized_idx\`;`)
  await db.run(sql`ALTER TABLE \`submissions\` DROP COLUMN \`ip\`;`)
  await db.run(sql`ALTER TABLE \`submissions\` DROP COLUMN \`email_normalized\`;`)
  await db.run(sql`ALTER TABLE \`submissions\` DROP COLUMN \`user_agent\`;`)
}
