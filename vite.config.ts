import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

/**
 * Plugin to fix CJS imports in FHE SDK
 * Runs before Vite's import analysis
 */
function fixFheSdkImports(): Plugin {
  return {
    name: 'fix-fhe-sdk-imports',
    enforce: 'pre',
    transform(code, id) {
      if (id.includes('@zama-fhe/relayer-sdk') && id.endsWith('web.js')) {
        // Replace default imports with namespace imports
        let fixed = code;
        fixed = fixed.replace(
          "import createHash from 'keccak';",
          "import * as keccakModule from 'keccak'; const createHash = keccakModule.default || keccakModule;"
        );
        fixed = fixed.replace(
          "import fetchRetry from 'fetch-retry';",
          "import * as fetchRetryModule from 'fetch-retry'; const fetchRetry = fetchRetryModule.default || fetchRetryModule;"
        );
        return { code: fixed, map: null };
      }
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    headers: {
      // Required for SharedArrayBuffer (WASM threading)
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
  plugins: [
    fixFheSdkImports(),
    react(),
    mode === "development" && componentTagger()
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // Node.js polyfills for browser (required by keccak)
      "buffer": "buffer",
      "stream": "stream-browserify",
      "_stream_readable": "readable-stream/readable.js",
      "_stream_writable": "readable-stream/writable.js",
      "_stream_duplex": "readable-stream/duplex.js",
      "_stream_transform": "readable-stream/transform.js",
      "_stream_passthrough": "readable-stream/passthrough.js",
    },
  },
  define: {
    global: 'globalThis',
  },
  optimizeDeps: {
    include: ['buffer', 'keccak', 'fetch-retry', 'stream-browserify', 'readable-stream'],
    exclude: ['@zama-fhe/relayer-sdk'],
    esbuildOptions: {
      target: 'esnext',
      define: {
        global: 'globalThis',
        module: '{}',
      },
    },
  },
  worker: {
    format: 'es',
  },
  build: {
    target: 'esnext',
  },
}));
