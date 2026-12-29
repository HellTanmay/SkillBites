import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_', 'REACT_APP_']);
  const apiUrl = env.VITE_API_URL ?? env.REACT_APP_API_URL ??
    (command === 'serve' && mode === 'development' ? 'http://localhost:4000' : '');

  return {
    plugins: [react()],
    define: {
      'process.env.REACT_APP_API_URL': JSON.stringify(apiUrl.replace(/\/+$/, '')),
      'process.env.REACT_APP_RAZORPAY_API_KEY': JSON.stringify(
        env.VITE_RAZORPAY_API_KEY ?? env.REACT_APP_RAZORPAY_API_KEY ?? ''
      ),
    },
    server: { port: 3000, strictPort: true },
    build: { outDir: 'build' },
    test: {
      environment: 'jsdom',
      setupFiles: './src/setupTests.js',
    },
  };
});
