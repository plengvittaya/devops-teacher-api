import request from 'supertest';
import { app, redisClient } from '../src/app';

afterAll(async () => {
  if (redisClient.isOpen) await redisClient.quit();
});

describe('Teacher Centralized API & Live Dashboard (67/68 Validation)', () => {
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

  it('GET / accepts valid 67xxxxxx and 68xxxxxx student IDs with non-empty name', async () => {
    const res67 = await request(app).get('/?studentId=67020001&name=Somchai');
    expect(res67.status).toBe(200);
    expect(res67.body.studentId).toBe('67020001');
    expect(res67.body.visits).toBeGreaterThanOrEqual(1);

    const res68 = await request(app).get('/?studentId=68020002&name=Somsri');
    expect(res68.status).toBe(200);
    expect(res68.body.studentId).toBe('68020002');
  });

  it('GET / rejects invalid studentId prefix (not 67 or 68) with 400', async () => {
    const res = await request(app).get('/?studentId=66020001&name=Somchai');
    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
  });

  it('GET / rejects empty student name with 400', async () => {
    const res = await request(app).get('/?studentId=68020001&name=');
    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
  });

  it('GET /leaderboard returns list of students', async () => {
    const res = await request(app).get('/leaderboard');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.students)).toBe(true);
  });
});
