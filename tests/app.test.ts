import request from 'supertest';
import { app, redisClient } from '../src/app';

afterAll(async () => {
  if (redisClient.isOpen) await redisClient.quit();
});

describe('Teacher Centralized API & Live Dashboard', () => {
  it('GET /health returns healthy', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
  });

  it('GET /dashboard returns HTML projector leaderboard', async () => {
    const res = await request(app).get('/dashboard');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/html');
    expect(res.text).toContain('Live CI/CD Check-in Board');
  });

  it('GET / records student check-in and increments visits', async () => {
    const res = await request(app).get('/?studentId=66020001&name=Somchai');
    expect(res.status).toBe(200);
    expect(res.body.studentId).toBe('66020001');
    expect(res.body.visits).toBeGreaterThanOrEqual(1);
  });

  it('GET /leaderboard returns list of students', async () => {
    const res = await request(app).get('/leaderboard');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.students)).toBe(true);
  });
});
