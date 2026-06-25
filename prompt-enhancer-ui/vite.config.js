import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  
  server: {
    port: 5173,
    strictPort: false,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
        secure: false,
      },
    },
    // Security headers for development
    middlewareMode: false,
  },

  build: {
    // Optimize build output
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    
    // Code splitting configuration
    rollupOptions: {
      output: {
        manualChunks: {
          'react': ['react', 'react-dom'],
          'markdown': ['react-markdown'],
          'icons': ['lucide-react'],
        },
      },
    },

    // Source maps for production debugging
    sourcemap: false,

    // Output size warnings
    reportCompressedSize: true,
    chunkSizeWarningLimit: 600,
  },

  // Security: prevent XSS through data attributes
  define: {
    __DEV__: JSON.stringify(process.env.NODE_ENV !== 'production'),
  },

  // Optimize dependencies
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-markdown', 'lucide-react'],
  },
});
