import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export default defineConfig(() => {
  const base = process.env.VITE_PUBLIC_BASE || '/';
  let outputDirectory;
  return {
    base,
    plugins: [
      {
        name: 'public-assets-deployment-base',
        enforce: 'pre',
        transform(code, id) {
          if (base === '/' || !/[/\\]src[/\\].*\.[jt]sx?(?:\?|$)/.test(id)) return null;
          // Includes JSX src/srcSet, texture loaders and the Life audio path.
          const result = code.replace(/([\s"'`(,])\/(images|videos|audio|fonts|icons)\//g, `$1${base}$2/`);
          return result === code ? null : { code: result, map: null };
        }
      },
      react(),
      {
        name: 'portfolio-page-entrypoints',
        configResolved(config) { outputDirectory = resolve(config.root, config.build.outDir); },
        async closeBundle() {
          // Real entry files support refresh and direct links on GitHub Pages
          // and Netlify, with the identical compiled app and absolute assets.
          const html = await readFile(resolve(outputDirectory, 'index.html'), 'utf8');
          await Promise.all(['tech', 'life'].map(async page => {
            const directory = resolve(outputDirectory, page);
            await mkdir(directory, { recursive: true });
            await writeFile(resolve(directory, 'index.html'), html);
          }));
        }
      }
    ]
  };
});
