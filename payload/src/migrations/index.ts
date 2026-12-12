import * as migration_20261212_165321_initial from './20261212_165321_initial';

export const migrations = [
  {
    up: migration_20261212_165321_initial.up,
    down: migration_20261212_165321_initial.down,
    name: '20261212_165321_initial'
  },
];
