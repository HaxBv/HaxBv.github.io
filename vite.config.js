import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

function readOptionalDirectory(folder) {
  try {
    return readdirSync(folder, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

function galleryManifest() {
  const id = 'virtual:project-galleries';
  let publicDir;
  return {
    name: 'project-galleries',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    resolveId(source) {
      if (source === id) return `\0${id}`;
    },
    load(source) {
      if (source !== `\0${id}`) return;
      if (!publicDir) return 'export default {}';
      const projects = join(publicDir, 'images', 'projects');
      const manifest = Object.fromEntries(
        readOptionalDirectory(projects)
          .filter(entry => entry.isDirectory() && /^[a-z0-9-]+$/.test(entry.name))
          .map(({ name }) => {
            const folder = join(projects, name, 'gallery');
            const files = readOptionalDirectory(folder)
              .filter(entry => entry.isFile() && /\.(png|jpe?g|webp|gif)$/i.test(entry.name))
              .map(entry => entry.name)
              .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }) || (a < b ? -1 : 1));
            return [name, files];
          }),
      );
      return `export default ${JSON.stringify(manifest)}`;
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), galleryManifest()],
});
