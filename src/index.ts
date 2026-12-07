import { app, connectRedis } from './app';

const PORT = parseInt(process.env.PORT || '8000', 10);

async function start() {
  await connectRedis();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Centralized Teacher Backend running on http://0.0.0.0:${PORT}`);
    console.log(`Live Projector Dashboard available at http://0.0.0.0:${PORT}/dashboard`);
  });
}

start();
