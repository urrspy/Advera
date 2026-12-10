import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import youtubeHandler from './api/youtube';
import channelHandler from './api/youtube-channel';
import complianceHandler from './api/compliance-check';

// Serves the same server-side /api/youtube handler during `npm run dev`,
// so the YouTube key stays on the server locally as well as on Vercel.
function localApi(): Plugin {
  return {
    name: 'advere-local-api',
    configureServer(server) {
      server.middlewares.use('/api/compliance-check', (req, res) => {
        void complianceHandler(req, res);
      });
      server.middlewares.use('/api/youtube-channel', (req, res) => {
        req.url = '/api/youtube-channel' + (req.url ?? '');
        void channelHandler(req, res);
      });
      server.middlewares.use('/api/youtube', (req, res) => {
        // connect strips the mount path; restore it so the handler can parse the query
        req.url = '/api/youtube' + (req.url ?? '');
        void youtubeHandler(req, res);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.YOUTUBE_API_KEY) process.env.YOUTUBE_API_KEY = env.YOUTUBE_API_KEY;
  if (env.GEMINI_API_KEY) process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  if (env.GEMINI_MODEL) process.env.GEMINI_MODEL = env.GEMINI_MODEL;
  return {
    plugins: [react(), localApi()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            charts: ['recharts'],
          },
        },
      },
    },
  };
});
