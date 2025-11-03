import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Cargar variables de entorno
  const env = loadEnv(mode, process.cwd(), '');
  const isProduction = mode === 'production';

  return {
    // Plugins
    plugins: [
      // React con Fast Refresh
      react({
        // Optimización de JSX
        jsxRuntime: 'automatic',
        // Fast Refresh habilitado por defecto
        fastRefresh: true,
      }),
    ],

    // Alias de rutas
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@components': path.resolve(__dirname, './src/components'),
        '@pages': path.resolve(__dirname, './src/pages'),
        '@hooks': path.resolve(__dirname, './src/hooks'),
        '@utils': path.resolve(__dirname, './src/utils'),
        '@services': path.resolve(__dirname, './src/services'),
        '@store': path.resolve(__dirname, './src/store'),
        '@assets': path.resolve(__dirname, './src/assets'),
        '@styles': path.resolve(__dirname, './src/styles'),
        '@types': path.resolve(__dirname, './src/types'),
        '@config': path.resolve(__dirname, './src/config'),
      },
    },

    // Configuración del servidor de desarrollo
    server: {
      port: parseInt(env.VITE_PORT) || 5173,
      host: true,
      open: true,
      cors: true,
      strictPort: false,
      
      // Proxy para API - CONFIGURACIÓN CORREGIDA
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'http://localhost:3000',
          changeOrigin: true,
          secure: false,
          // NO reescribir la ruta - mantener /api
          // rewrite: (path) => path.replace(/^\/api/, ''), // ❌ COMENTADO
          configure: (proxy, _options) => {
            proxy.on('error', (err, _req, _res) => {
              console.log('🔴 Proxy error:', err.message);
            });
            proxy.on('proxyReq', (proxyReq, req, _res) => {
              console.log('📤 Sending Request:', req.method, req.url);
            });
            proxy.on('proxyRes', (proxyRes, req, _res) => {
              console.log('📥 Received Response:', proxyRes.statusCode, req.url);
            });
          },
        },
      },

      // HMR (Hot Module Replacement)
      hmr: {
        overlay: true,
        protocol: 'ws',
        host: 'localhost',
      },

      // Watch options
      watch: {
        usePolling: false,
        interval: 100,
      },
    },

    // Preview server (después de build)
    preview: {
      port: 4173,
      host: true,
      open: true,
      cors: true,
    },

    // Optimización de build
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: !isProduction,
      minify: isProduction ? 'terser' : false,
      
      // Configuración de Terser
      terserOptions: {
        compress: {
          drop_console: isProduction,
          drop_debugger: isProduction,
          pure_funcs: isProduction ? ['console.log', 'console.info', 'console.debug'] : [],
          passes: 2,
        },
        format: {
          comments: false,
        },
        mangle: {
          safari10: true,
        },
      },

      // Code splitting
      rollupOptions: {
        output: {
          manualChunks: {
            // Vendor chunks principales
            'react-core': ['react', 'react-dom'],
            'react-router': ['react-router-dom'],
            'react-query': ['@tanstack/react-query', '@tanstack/react-query-devtools'],
            'framer-motion': ['framer-motion'],
            'lucide-react': ['lucide-react'],
            'recharts': ['recharts'],
          },
          // Nombres de archivos
          chunkFileNames: (chunkInfo) => {
            const facadeModuleId = chunkInfo.facadeModuleId ? chunkInfo.facadeModuleId.split('/').pop() : 'chunk';
            return `assets/js/${chunkInfo.name}-[hash].js`;
          },
          entryFileNames: 'assets/js/[name]-[hash].js',
          assetFileNames: (assetInfo) => {
            const info = assetInfo.name.split('.');
            const ext = info[info.length - 1];
            
            // Imágenes
            if (/\.(png|jpe?g|svg|gif|webp|avif|ico)$/i.test(assetInfo.name)) {
              return `assets/images/[name]-[hash][extname]`;
            }
            
            // Fuentes
            if (/\.(woff2?|eot|ttf|otf)$/i.test(assetInfo.name)) {
              return `assets/fonts/[name]-[hash][extname]`;
            }
            
            // CSS
            if (ext === 'css') {
              return `assets/css/[name]-[hash][extname]`;
            }
            
            // Otros assets
            return `assets/[name]-[hash][extname]`;
          },
        },
        // Opciones de tree-shaking
        treeshake: {
          moduleSideEffects: 'no-external',
          propertyReadSideEffects: false,
          unknownGlobalSideEffects: false,
        },
      },

      // Tamaño máximo de chunks (1MB)
      chunkSizeWarningLimit: 1000,

      // Reportar tamaños comprimidos
      reportCompressedSize: true,

      // CSS code splitting
      cssCodeSplit: true,

      // Optimización de assets
      assetsInlineLimit: 4096, // 4kb

      // Target para browsers modernos
      target: 'es2015',

      // Módulos externos
      commonjsOptions: {
        transformMixedEsModules: true,
      },
    },

    // Optimización de dependencias
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        '@tanstack/react-query',
        'framer-motion',
        'lucide-react',
        'react-hot-toast',
        'react-error-boundary',
      ],
      exclude: ['@vite/client', '@vite/env'],
      // Pre-bundling
      esbuildOptions: {
        target: 'es2015',
      },
    },

    // Variables de entorno
    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version || '1.0.0'),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
      __DEV__: JSON.stringify(!isProduction),
    },

    // CSS
    css: {
      postcss: './postcss.config.js',
    },

    // ESBuild optimizations
    esbuild: {
      logOverride: { 
        'this-is-undefined-in-esm': 'silent',
        'empty-import-meta': 'silent'
      },
      drop: isProduction ? ['console', 'debugger'] : [],
      legalComments: 'none',
      target: 'es2015',
      // Minificación de identifiers en producción
      minifyIdentifiers: isProduction,
      minifySyntax: isProduction,
      minifyWhitespace: isProduction,
    },

    // JSON optimization
    json: {
      stringify: true,
      namedExports: true,
    },

    // Logger
    logLevel: 'info',
    clearScreen: true,

    // Public directory
    publicDir: 'public',

    // Base path
    base: '/',

    // Environment directory
    envDir: './',
    envPrefix: 'VITE_',
  };
});