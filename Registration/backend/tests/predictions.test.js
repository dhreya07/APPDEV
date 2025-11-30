const request = require('supertest');
const axios = require('axios');

// Mock DB pool and axios
jest.mock('../db', () => ({
  execute: jest.fn()
}));
const pool = require('../db');

jest.mock('axios');

const app = require('../server');

describe('Predictions routes', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  test('GET /api/predictions returns list', async () => {
    const expected = [
      { crop: 'Rice', month: '2026-01', result: 'Profitable', created_at: '2026-01-01', source: 'ml', model_prediction: 1 }
    ];

    pool.execute.mockResolvedValue([expected]);

    const res = await request(app).get('/api/predictions');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('predictions');
    expect(Array.isArray(res.body.predictions)).toBe(true);
  });

  test('POST /api/predictions validates missing fields', async () => {
    const res = await request(app).post('/api/predictions').send({ crop: 'Rice' });
    expect(res.statusCode).toBe(400);
  });

  test('POST /api/predictions inserts and returns created prediction', async () => {
    pool.execute
      // first call is insert
      .mockResolvedValueOnce([{ insertId: 1 }])
      // second call returns the newly created row
      .mockResolvedValueOnce([[{ crop: 'Rice', month: '2026-02', result: 'Profitable', created_at: 'now', source: 'local', model_prediction: null }]]);

    const res = await request(app).post('/api/predictions').send({ crop: 'Rice', month: '2026-02', result: 'Profitable' });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.prediction).toHaveProperty('crop', 'Rice');
  });

  test('POST /api/predict proxies to ML API and saves', async () => {
    // mock ML API
    axios.post.mockResolvedValue({ data: { prediction: 1, result: 'Profitable' } });

    // Insert mock and select mock
    pool.execute
      .mockResolvedValueOnce([{ insertId: 2 }])
      .mockResolvedValueOnce([[{ crop: 'Rice', month: '2026-03', result: 'Profitable', created_at: 'now', source: 'ml', model_prediction: 1 }]]);

    const res = await request(app).post('/api/predict').send({ crop: 'Rice', Month: '2026-03' });
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.prediction).toHaveProperty('source', 'ml');
  });
});
