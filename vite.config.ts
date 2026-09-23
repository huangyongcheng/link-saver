import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { existsSync } from 'fs'

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const isFirefox = mode === 'firefox'
  const { viteStaticCopy } = await import('vite-plugin-static-copy')

  // Plugin: rebundle background script as IIFE for Firefox (scripts[] doesn't support ES modules)
  const firefoxBackgroundPlugin = isFirefox
    ? {
        name: 'firefox-background-iife',
        async closeBundle() {
          const esbuild = await import('esbuild')
          const srcDir = resolve(__dirname, 'src')
          const aliasPlugin: esbuild.Plugin = {
            name: 'path-alias',
            setup(build) {
              build.onResolve({ filter: /^@\// }, args => {
                const rel = args.path.slice(2) // strip @/
                const base = resolve(srcDir, rel)
                // Try exact file extensions first
                for (const ext of ['.ts', '.tsx', '/index.ts', '/index.tsx']) {
                  const candidate = base + ext
                  if (existsSync(candidate)) return { path: candidate }
                }
                // Fallback: return base (esbuild may resolve further)
                return { path: base }
              })
            },
          }
          await esbuild.build({
            entryPoints: [resolve(__dirname, 'src/background/index.ts')],
            bundle: true,
            format: 'iife',
            outfile: resolve(__dirname, 'dist-firefox/background/index.js'),
            define: {
              'import.meta.env': JSON.stringify({
                VITE_FIREBASE_API_KEY: env.VITE_FIREBASE_API_KEY,
                VITE_FIREBASE_AUTH_DOMAIN: env.VITE_FIREBASE_AUTH_DOMAIN,
                VITE_FIREBASE_PROJECT_ID: env.VITE_FIREBASE_PROJECT_ID,
                VITE_FIREBASE_STORAGE_BUCKET: env.VITE_FIREBASE_STORAGE_BUCKET,
                VITE_FIREBASE_MESSAGING_SENDER_ID: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
                VITE_FIREBASE_APP_ID: env.VITE_FIREBASE_APP_ID,
                MODE: 'firefox',
                PROD: true,
                DEV: false,
              }),
            },
            plugins: [aliasPlugin],
            tsconfig: resolve(__dirname, 'tsconfig.json'),
          })
          console.log('[firefox-background-iife] background/index.js bundled as IIFE')
        },
      }
    : null

  return {
    plugins: [
      react(),
      ...(firefoxBackgroundPlugin ? [firefoxBackgroundPlugin] : []),
      viteStaticCopy({
        targets: [
          {
            src: isFirefox ? 'src/manifest.firefox.json' : 'src/manifest.json',
            dest: '.',
            rename: 'manifest.json',
          },
          { src: 'src/assets/icons', dest: 'assets' },
        ],
      }),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
        '@background': resolve(__dirname, 'src/background'),
        '@popup': resolve(__dirname, 'src/popup'),
        '@options': resolve(__dirname, 'src/options'),
        '@content': resolve(__dirname, 'src/content'),
        '@services': resolve(__dirname, 'src/services'),
        '@storage': resolve(__dirname, 'src/storage'),
        '@hooks': resolve(__dirname, 'src/hooks'),
        '@components': resolve(__dirname, 'src/components'),
        '@pages': resolve(__dirname, 'src/pages'),
        '@models': resolve(__dirname, 'src/models'),
        '@types': resolve(__dirname, 'src/types'),
        '@constants': resolve(__dirname, 'src/constants'),
        '@utils': resolve(__dirname, 'src/utils'),
        '@assets': resolve(__dirname, 'src/assets'),
        '@shared': resolve(__dirname, 'src/shared'),
      },
      conditions: ['browser', 'import', 'module', 'main'],
      mainFields: ['browser', 'module', 'main'],
    },
    build: {
      outDir: isFirefox ? 'dist-firefox' : 'dist',
      emptyOutDir: true,
      rollupOptions: {
        input: {
          popup: resolve(__dirname, 'popup.html'),
          options: resolve(__dirname, 'options.html'),
          background: resolve(__dirname, 'src/background/index.ts'),
        },
        output: {
          entryFileNames: '[name]/index.js',
          chunkFileNames: 'chunks/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
        },
      },
    },
    define: {
      'process.env.VITE_FIREBASE_API_KEY': JSON.stringify(env.VITE_FIREBASE_API_KEY),
      'process.env.VITE_FIREBASE_AUTH_DOMAIN': JSON.stringify(env.VITE_FIREBASE_AUTH_DOMAIN),
      'process.env.VITE_FIREBASE_PROJECT_ID': JSON.stringify(env.VITE_FIREBASE_PROJECT_ID),
      'process.env.VITE_FIREBASE_STORAGE_BUCKET': JSON.stringify(env.VITE_FIREBASE_STORAGE_BUCKET),
      'process.env.VITE_FIREBASE_MESSAGING_SENDER_ID': JSON.stringify(env.VITE_FIREBASE_MESSAGING_SENDER_ID),
      'process.env.VITE_FIREBASE_APP_ID': JSON.stringify(env.VITE_FIREBASE_APP_ID),
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['src/test/setup.ts'],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html'],
        thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
      },
    },
  }
})
