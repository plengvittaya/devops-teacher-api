import express, { Request, Response } from 'express';
import cors from 'cors';
import { createClient } from 'redis';
import { renderDashboardHtml } from './dashboard';

const app = express();

// เปิด CORS รองรับทุก *.github.io ของนิสิต
app.use(cors({ origin: '*' }));
app.use(express.json());

const REDIS_URL = process.env.REDIS_URL;
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);

const redisClient = createClient({
  url: REDIS_URL || `redis://${REDIS_HOST}:${REDIS_PORT}`,
  socket: { reconnectStrategy: false }
});

redisClient.on('error', () => {});

// In-memory fallback กรณีรันบน Render โดยยังไม่ได้ต่อ Redis ภายนอก
const memoryStore: Record<string, { name: string; visits: number; lastSeen: string }> = {};

export async function connectRedis(): Promise<void> {
  if (!redisClient.isOpen) {
    try {
      await redisClient.connect();
    } catch {}
  }
}

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'healthy', redisConnected: redisClient.isOpen });
});

// หน้าเว็บ Leaderboard สวยๆ สำหรับเปิดโชว์บนจอโปรเจกเตอร์ในห้องเรียน (Auto-refresh ทุก 3 วินาที)
app.get('/dashboard', (_req: Request, res: Response) => {
  res.status(200).type('html').send(renderDashboardHtml());
});

// Endpoint หลักรับเช็กอินจากหน้าเว็บ GitHub Pages ของนิสิต
app.get('/', async (req: Request, res: Response) => {
  const studentId = String(req.query.studentId || 'guest').trim();
  const studentName = String(req.query.name || 'Anonymous').trim();
  const now = new Date().toISOString();

  try {
    if (!redisClient.isOpen) {
      await connectRedis();
    }
    const visits = await redisClient.hIncrBy('devops:visits', studentId, 1);
    await redisClient.hSet('devops:students', studentId, JSON.stringify({ name: studentName, visits, lastSeen: now }));

    res.status(200).json({
      status: 'ok',
      storage: 'redis',
      studentId,
      name: studentName,
      visits,
      message: `ยินดีต้อนรับ ${studentName} (${studentId})! ระบบ CI/CD ของคุณเชื่อมต่อสำเร็จแล้ว`
    });
  } catch {
    if (!memoryStore[studentId]) {
      memoryStore[studentId] = { name: studentName, visits: 0, lastSeen: now };
    }
    memoryStore[studentId].visits += 1;
    memoryStore[studentId].name = studentName;
    memoryStore[studentId].lastSeen = now;

    res.status(200).json({
      status: 'ok',
      storage: 'memory',
      studentId,
      name: studentName,
      visits: memoryStore[studentId].visits,
      message: `ยินดีต้อนรับ ${studentName} (${studentId})! ระบบ CI/CD ของคุณเชื่อมต่อสำเร็จแล้ว`
    });
  }
});

// API ดูรายชื่อนิสิตทั้งหมดที่ยิงเข้ามาสำเร็จ
app.get('/leaderboard', async (_req: Request, res: Response) => {
  try {
    if (redisClient.isOpen) {
      const raw = await redisClient.hGetAll('devops:students');
      const list = Object.entries(raw).map(([id, val]) => ({ studentId: id, ...JSON.parse(val) }));
      list.sort((a, b) => b.visits - a.visits);
      return res.status(200).json({ totalStudents: list.length, students: list });
    }
  } catch {}

  const list = Object.entries(memoryStore).map(([id, val]) => ({ studentId: id, ...val }));
  list.sort((a, b) => b.visits - a.visits);
  res.status(200).json({ totalStudents: list.length, students: list });
});

export { app, redisClient };
