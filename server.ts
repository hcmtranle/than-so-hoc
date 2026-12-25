import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { interpret } from './src/server/interpretService';

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

// The current UI is public and no longer uses the historical local account portal.
// Keep it disabled; never expose the previous weak authorization check.
app.use(['/api/auth', '/api/admin'], (_req, res) => res.status(410).json({error: 'Cổng tài khoản cũ đã ngừng hoạt động.'}));

app.get('/api/health', (_req, res) => res.json({status: 'ok'}));
app.post('/api/interpret', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const result = await interpret(req.body);
  res.status(result.status).json(result.data);
});
app.use('/api', (_req, res) => res.status(404).json({error: 'API không tồn tại hoặc phương thức không được hỗ trợ.'}));

async function startServer() {
  if (process.env.NODE_ENV !== 'production' && !process.argv.includes('--production')) {
    const { createServer } = await import('vite');
    const vite = await createServer({server: { middlewareMode: true }, appType: 'spa'});
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')));
  }
  app.listen(PORT, () => console.log(`Server đang chạy trên cổng ${PORT}`));
}
startServer().catch(() => { console.error('Không thể khởi động máy chủ.'); process.exitCode = 1; });
