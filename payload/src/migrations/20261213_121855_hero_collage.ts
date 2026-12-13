import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`pages_blocks_hero_collage_buttons\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`url\` text,
  	\`style\` text DEFAULT 'primary',
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages_blocks_hero_collage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_buttons_order_idx\` ON \`pages_blocks_hero_collage_buttons\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_buttons_parent_id_idx\` ON \`pages_blocks_hero_collage_buttons\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`pages_blocks_hero_collage_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`image_id\` integer,
  	\`caption\` text,
  	\`mat\` text DEFAULT 'white',
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages_blocks_hero_collage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_photos_order_idx\` ON \`pages_blocks_hero_collage_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_photos_parent_id_idx\` ON \`pages_blocks_hero_collage_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_photos_image_idx\` ON \`pages_blocks_hero_collage_photos\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`pages_blocks_hero_collage_ticker\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`text\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages_blocks_hero_collage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_ticker_order_idx\` ON \`pages_blocks_hero_collage_ticker\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_ticker_parent_id_idx\` ON \`pages_blocks_hero_collage_ticker\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`pages_blocks_hero_collage\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`show_clock\` integer DEFAULT true,
  	\`eyebrow\` text,
  	\`heading\` text,
  	\`body\` text,
  	\`pointer_note\` text,
  	\`faces_note\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_order_idx\` ON \`pages_blocks_hero_collage\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_parent_id_idx\` ON \`pages_blocks_hero_collage\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_collage_path_idx\` ON \`pages_blocks_hero_collage\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_hero_collage_buttons\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`label\` text,
  	\`url\` text,
  	\`style\` text DEFAULT 'primary',
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v_blocks_hero_collage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_buttons_order_idx\` ON \`_pages_v_blocks_hero_collage_buttons\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_buttons_parent_id_idx\` ON \`_pages_v_blocks_hero_collage_buttons\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_hero_collage_photos\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`image_id\` integer,
  	\`caption\` text,
  	\`mat\` text DEFAULT 'white',
  	\`_uuid\` text,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v_blocks_hero_collage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_photos_order_idx\` ON \`_pages_v_blocks_hero_collage_photos\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_photos_parent_id_idx\` ON \`_pages_v_blocks_hero_collage_photos\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_photos_image_idx\` ON \`_pages_v_blocks_hero_collage_photos\` (\`image_id\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_hero_collage_ticker\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`text\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v_blocks_hero_collage\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_ticker_order_idx\` ON \`_pages_v_blocks_hero_collage_ticker\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_ticker_parent_id_idx\` ON \`_pages_v_blocks_hero_collage_ticker\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_hero_collage\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`show_clock\` integer DEFAULT true,
  	\`eyebrow\` text,
  	\`heading\` text,
  	\`body\` text,
  	\`pointer_note\` text,
  	\`faces_note\` text,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_order_idx\` ON \`_pages_v_blocks_hero_collage\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_parent_id_idx\` ON \`_pages_v_blocks_hero_collage\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_collage_path_idx\` ON \`_pages_v_blocks_hero_collage\` (\`_path\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`pages_blocks_hero_collage_buttons\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_hero_collage_photos\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_hero_collage_ticker\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_hero_collage\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_hero_collage_buttons\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_hero_collage_photos\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_hero_collage_ticker\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_hero_collage\`;`)
}
