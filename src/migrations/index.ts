import * as migration_20261215_160802_initial from './20261215_160802_initial';
import * as migration_20261223_164918_textes_accueil from './20261223_164918_textes_accueil';

export const migrations = [
  {
    up: migration_20261215_160802_initial.up,
    down: migration_20261215_160802_initial.down,
    name: '20261215_160802_initial',
  },
  {
    up: migration_20261223_164918_textes_accueil.up,
    down: migration_20261223_164918_textes_accueil.down,
    name: '20261223_164918_textes_accueil'
  },
];
