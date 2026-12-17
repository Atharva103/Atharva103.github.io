import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
  const base = process.env.VITE_PUBLIC_BASE || '/';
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
      react()
    ]
  };
});
