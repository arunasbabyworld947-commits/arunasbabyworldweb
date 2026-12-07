import { defineConfig, transformWithEsbuild } from 'vite';
import path from 'node:path';

// Unit tests for the store's business rules: npm test
// The app keeps JSX in .js files, so those are compiled as JSX here.
const jsxInJs = {
  name: 'jsx-in-js',
  enforce: 'pre',
  async transform(code, id) {
    if (!/[/\\]src[/\\].*\.js$/.test(id)) return null;
    return transformWithEsbuild(code, id, { loader: 'jsx', jsx: 'automatic' });
  },
};

export default defineConfig({
  plugins: [jsxInJs],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
});
