import * as migration_20261212_165321_initial from './20261212_165321_initial';
import * as migration_20261212_172402_text_block from './20261212_172402_text_block';

export const migrations = [
  {
    up: migration_20261212_165321_initial.up,
    down: migration_20261212_165321_initial.down,
    name: '20261212_165321_initial',
  },
  {
    up: migration_20261212_172402_text_block.up,
    down: migration_20261212_172402_text_block.down,
    name: '20261212_172402_text_block'
  },
];
