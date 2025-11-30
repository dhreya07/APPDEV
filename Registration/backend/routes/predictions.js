const express = require('express');
const router = express.Router();
const pool = require('../db');

// Helper to map DB row to API response
const mapRow = (row) => ({
  crop: row.crop,
  month: row.month,
  result: row.result,
  created_at: row.created_at,
    source: row.source || 'local',
    model_prediction: typeof row.model_prediction !== 'undefined' ? row.model_prediction : null,
});

// GET /api/predictions - fetch all predictions with optional filters
router.get('/', async (req, res) => {
  try {
    const { crop, year, month } = req.query;
    let query = 'SELECT crop, month, result, created_at, source, model_prediction FROM predictions WHERE 1=1';
    let params = [];

    if (crop) {
      query += ' AND crop LIKE ?';
      params.push(`%${crop}%`);
    }

    if (year) {
      query += ' AND LEFT(month, 4) = ?';
      params.push(year);
    }

    if (month) {
      query += ' AND RIGHT(month, 2) = ?';
      params.push(month.padStart(2, '0')); // ensures 01,02,...12
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await pool.execute(query, params);
    res.json({ success: true, predictions: rows.map(mapRow) });
  } catch (err) {
    console.error('Error fetching predictions:', err);
    res.status(500).json({ success: false, message: 'Error fetching predictions' });
  }
});

// POST /api/predictions - create a new prediction
router.post('/', async (req, res) => {
  try {
    const { crop, month, result } = req.body;

    if (!crop || !month || !result) {
      return res.status(400).json({
        success: false,
        message: 'crop, month, and result are required'
      });
    }

    // Validate month format (YYYY-MM)
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid month format. Expected YYYY-MM'
      });
    }

    // Validate result
    if (!['Profitable', 'Not Profitable'].includes(result)) {
      return res.status(400).json({
        success: false,
        message: 'result must be "Profitable" or "Not Profitable"'
      });
    }

    // Insert prediction
      // allow optional source and model_prediction fields
      const source = req.body.source || 'local';
      const modelPrediction = typeof req.body.model_prediction !== 'undefined' ? req.body.model_prediction : null;

      await pool.execute(
        'INSERT INTO predictions (crop, month, result, created_at, source, model_prediction) VALUES (?, ?, ?, NOW(), ?, ?)',
        [crop, month, result, source, modelPrediction]
      );

    // Fetch the latest prediction for confirmation
    const [rows] = await pool.execute(
        'SELECT crop, month, result, created_at, source, model_prediction FROM predictions WHERE crop = ? AND month = ? ORDER BY created_at DESC LIMIT 1',
        [crop, month]
      );

    res.status(201).json({
      success: true,
      prediction: mapRow(rows[0])
    });
  } catch (err) {
    console.error('Error creating prediction:', err);
    res.status(500).json({ success: false, message: 'Error creating prediction' });
  }
});

// GET /api/predictions/:crop - get all predictions for a specific crop
router.get('/:crop', async (req, res) => {
  try {
    const { crop } = req.params;

    const [rows] = await pool.execute(
      'SELECT crop, month, result, created_at, source, model_prediction FROM predictions WHERE crop = ? ORDER BY month ASC',
      [crop]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No predictions found for crop: ${crop}`
      });
    }

    res.json({ success: true, predictions: rows.map(mapRow) });
  } catch (err) {
    console.error('Error fetching predictions for crop:', err);
    res.status(500).json({ success: false, message: 'Error fetching predictions' });
  }
});

// DELETE /api/predictions/:crop/:month - delete a prediction for a specific crop and month
router.delete('/:crop/:month', async (req, res) => {
  try {
    const { crop, month } = req.params;

    const [result] = await pool.execute(
      'DELETE FROM predictions WHERE crop = ? AND month = ?',
      [crop, month]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found'
      });
    }

    res.json({ success: true, message: 'Prediction deleted successfully' });
  } catch (err) {
    console.error('Error deleting prediction:', err);
    res.status(500).json({ success: false, message: 'Error deleting prediction' });
  }
});

module.exports = router;
