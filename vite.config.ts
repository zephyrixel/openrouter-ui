import { basename } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  css: {
    modules: {
      localsConvention: 'camelCaseOnly',
      generateScopedName: (name, filename) => 'oru-' + basename(filename, '.module.css') + '__' + name,
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'catalog-snapshot', test: /src\/data\/models\.json/ },
            {
              name: 'react',
              test: /node_modules\/(react|react-dom|react-router|scheduler)\//,
              priority: 5,
            },
            { name: 'base-ui', test: /node_modules\/(@base-ui|@floating-ui)\// },
          ],
        },
      },
    },
  },
})
