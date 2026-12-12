import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_pages_blocks_journal_feed\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`show_featured\` integer DEFAULT true,
  	\`limit\` numeric DEFAULT 60,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pages_blocks_journal_feed\`("_order", "_parent_id", "_path", "id", "show_featured", "limit", "block_name") SELECT "_order", "_parent_id", "_path", "id", "show_featured", "limit", "block_name" FROM \`pages_blocks_journal_feed\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_journal_feed\`;`)
  await db.run(sql`ALTER TABLE \`__new_pages_blocks_journal_feed\` RENAME TO \`pages_blocks_journal_feed\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`pages_blocks_journal_feed_order_idx\` ON \`pages_blocks_journal_feed\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_journal_feed_parent_id_idx\` ON \`pages_blocks_journal_feed\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_journal_feed_path_idx\` ON \`pages_blocks_journal_feed\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`__new__pages_v_blocks_journal_feed\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`show_featured\` integer DEFAULT true,
  	\`limit\` numeric DEFAULT 60,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new__pages_v_blocks_journal_feed\`("_order", "_parent_id", "_path", "id", "show_featured", "limit", "_uuid", "block_name") SELECT "_order", "_parent_id", "_path", "id", "show_featured", "limit", "_uuid", "block_name" FROM \`_pages_v_blocks_journal_feed\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_journal_feed\`;`)
  await db.run(sql`ALTER TABLE \`__new__pages_v_blocks_journal_feed\` RENAME TO \`_pages_v_blocks_journal_feed\`;`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_journal_feed_order_idx\` ON \`_pages_v_blocks_journal_feed\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_journal_feed_parent_id_idx\` ON \`_pages_v_blocks_journal_feed\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_journal_feed_path_idx\` ON \`_pages_v_blocks_journal_feed\` (\`_path\`);`)
  await db.run(sql`ALTER TABLE \`posts\` ADD \`author_name\` text;`)
  await db.run(sql`ALTER TABLE \`posts\` ADD \`original_url\` text;`)
  await db.run(sql`ALTER TABLE \`_posts_v\` ADD \`version_author_name\` text;`)
  await db.run(sql`ALTER TABLE \`_posts_v\` ADD \`version_original_url\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_pages_blocks_journal_feed\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`show_featured\` integer DEFAULT true,
  	\`limit\` numeric DEFAULT 8,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pages_blocks_journal_feed\`("_order", "_parent_id", "_path", "id", "show_featured", "limit", "block_name") SELECT "_order", "_parent_id", "_path", "id", "show_featured", "limit", "block_name" FROM \`pages_blocks_journal_feed\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_journal_feed\`;`)
  await db.run(sql`ALTER TABLE \`__new_pages_blocks_journal_feed\` RENAME TO \`pages_blocks_journal_feed\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`pages_blocks_journal_feed_order_idx\` ON \`pages_blocks_journal_feed\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_journal_feed_parent_id_idx\` ON \`pages_blocks_journal_feed\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_journal_feed_path_idx\` ON \`pages_blocks_journal_feed\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`__new__pages_v_blocks_journal_feed\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`show_featured\` integer DEFAULT true,
  	\`limit\` numeric DEFAULT 8,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new__pages_v_blocks_journal_feed\`("_order", "_parent_id", "_path", "id", "show_featured", "limit", "_uuid", "block_name") SELECT "_order", "_parent_id", "_path", "id", "show_featured", "limit", "_uuid", "block_name" FROM \`_pages_v_blocks_journal_feed\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_journal_feed\`;`)
  await db.run(sql`ALTER TABLE \`__new__pages_v_blocks_journal_feed\` RENAME TO \`_pages_v_blocks_journal_feed\`;`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_journal_feed_order_idx\` ON \`_pages_v_blocks_journal_feed\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_journal_feed_parent_id_idx\` ON \`_pages_v_blocks_journal_feed\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_journal_feed_path_idx\` ON \`_pages_v_blocks_journal_feed\` (\`_path\`);`)
  await db.run(sql`ALTER TABLE \`posts\` DROP COLUMN \`author_name\`;`)
  await db.run(sql`ALTER TABLE \`posts\` DROP COLUMN \`original_url\`;`)
  await db.run(sql`ALTER TABLE \`_posts_v\` DROP COLUMN \`version_author_name\`;`)
  await db.run(sql`ALTER TABLE \`_posts_v\` DROP COLUMN \`version_original_url\`;`)
}
