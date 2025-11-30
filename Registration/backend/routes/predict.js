const express = require('express');
const router = express.Router();
const axios = require('axios');
const pool = require('../db');

// ML API base URL from env or default (python ML api)
// Note: default port set to 5001 to avoid collision with this Node backend (5000)
const ML_API_URL = process.env.ML_API_URL || 'http://127.0.0.1:5001';

// POST /api/predict
// Proxy to ML service then persist result in predictions table
router.post('/', async (req, res) => {
  try {
    const { crop, Month, month } = req.body;
    // Accept either {Month: 'YYYY-MM'} or {month: 'YYYY-MM'} for compatibility
    const targetMonth = Month || month;

    if (!crop || !targetMonth) {
      return res.status(400).json({ success: false, message: 'crop and Month are required' });
    }

    // call ML API
    let mlResp = null;
    try {
      const resp = await axios.post(`${ML_API_URL}/predict`, { crop, Month: targetMonth }, { timeout: 5000 });
      mlResp = resp.data || null;
    } catch (err) {
      console.warn('ML API call failure (falling back):', err.message || err);
      mlResp = null;
    }

    // Determine final result
    const modelResult = mlResp && (mlResp.result || (mlResp.prediction === 1 ? 'Profitable' : 'Not Profitable'))
      ? (mlResp.result || (mlResp.prediction === 1 ? 'Profitable' : 'Not Profitable'))
      : null;

    const source = modelResult ? 'ml' : 'local';
    const finalResult = modelResult || 'Not Profitable';
    const model_prediction_code = mlResp && typeof mlResp.prediction !== 'undefined' ? Number(mlResp.prediction) : null;

    // save to predictions table (allow additional columns source and model_prediction)
    const insertQuery = `INSERT INTO predictions (crop, month, result, created_at, source, model_prediction) VALUES (?, ?, ?, NOW(), ?, ?)`;
    const params = [crop, targetMonth, finalResult, source, model_prediction_code];
    await pool.execute(insertQuery, params);

    // fetch the latest inserted record for confirmation
    const [rows] = await pool.execute(
      'SELECT crop, month, result, created_at, COALESCE(source, "local") AS source, model_prediction FROM predictions WHERE crop = ? AND month = ? ORDER BY created_at DESC LIMIT 1',
      [crop, targetMonth]
    );

    return res.status(201).json({ success: true, prediction: rows[0] });
  } catch (err) {
    console.error('Error in /api/predict:', err.message || err);
    return res.status(500).json({ success: false, message: 'Error calling ML service or saving prediction' });
  }
});

module.exports = router;
