import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  publicDir: false,
  plugins: [react()],
  css: {
    modules: {
      localsConvention: 'camelCaseOnly',
      generateScopedName: 'oru-[local]__[hash:base64:5]',
    },
  },
  build: {
    outDir: 'dist-lib',
    lib: {
      entry: 'src/ui/index.ts',
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'styles',
    },
    rolldownOptions: {
      external: /^(react|react-dom|@base-ui\/react|lucide-react|clsx|react-day-picker)(\/|$)/,
    },
  },
})
