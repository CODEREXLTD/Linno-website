import * as migration_20261212_165321_initial from './20261212_165321_initial';
import * as migration_20261212_172402_text_block from './20261212_172402_text_block';
import * as migration_20261212_192528_linno_products from './20261212_192528_linno_products';
import * as migration_20261212_195443_blog_import from './20261212_195443_blog_import';
import * as migration_20261213_121855_hero_collage from './20261213_121855_hero_collage';

export const migrations = [
  {
    up: migration_20261212_165321_initial.up,
    down: migration_20261212_165321_initial.down,
    name: '20261212_165321_initial',
  },
  {
    up: migration_20261212_172402_text_block.up,
    down: migration_20261212_172402_text_block.down,
    name: '20261212_172402_text_block',
  },
  {
    up: migration_20261212_192528_linno_products.up,
    down: migration_20261212_192528_linno_products.down,
    name: '20261212_192528_linno_products',
  },
  {
    up: migration_20261212_195443_blog_import.up,
    down: migration_20261212_195443_blog_import.down,
    name: '20261212_195443_blog_import',
  },
  {
    up: migration_20261213_121855_hero_collage.up,
    down: migration_20261213_121855_hero_collage.down,
    name: '20261213_121855_hero_collage'
  },
];
