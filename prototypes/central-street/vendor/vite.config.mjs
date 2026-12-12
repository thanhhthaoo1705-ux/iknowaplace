// Rebuilds vendor/three-bundle.js: three.js plus the post-processing passes the street uses, as one plain <script> file.
// Run from the repo root (three must be installed there):  npx vite build --config prototypes/central-street/vendor/vite.config.mjs
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../../..');
export default {
  root: here,
  resolve: { alias: [{ find: /^three$/, replacement: path.join(repo, 'node_modules/three/build/three.module.js') }, { find: /^three\/(.*)$/, replacement: path.join(repo, 'node_modules/three/$1') }] },
  build: { outDir: path.join(here, 'build'), emptyOutDir: true, minify: true, lib: { entry: path.join(here, 'entry.js'), name: 'ThreeBundle', formats: ['iife'], fileName: () => 'three-bundle.js' } },
  logLevel: 'warn'
};
