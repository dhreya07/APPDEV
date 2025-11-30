const express = require('express');
const router = express.Router();
const pool = require('../db');

// Helper to map DB row to API response
const mapRow = (row) => ({
  id: row.id,
  name: row.name,
  category: row.category,
  current_stock: row.current_stock,
  unit: row.unit,
  reorder_level: row.reorder_level,
  icon: row.icon,
  last_updated: row.last_updated,
});

// GET /api/inventory - fetch all
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name, category, current_stock, unit, reorder_level, icon, last_updated FROM inventory ORDER BY last_updated DESC');
    res.json({ success: true, items: rows.map(mapRow) });
  } catch (err) {
    console.error('Error fetching inventory:', err);
    res.status(500).json({ success: false, message: 'Error fetching inventory' });
  }
});

// POST /api/inventory - add new item
router.post('/', async (req, res) => {
  try {
    const { name, category, current_stock, unit, reorder_level, icon } = req.body;
    if (!name || !category) return res.status(400).json({ success: false, message: 'Name and category are required' });

    const [result] = await pool.execute(
      'INSERT INTO inventory (name, category, current_stock, unit, reorder_level, icon, last_updated) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [name, category, current_stock || 0, unit || 'kg', reorder_level || 0, icon || '']
    );

    const [rows] = await pool.execute('SELECT id, name, category, current_stock, unit, reorder_level, icon, last_updated FROM inventory WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, item: mapRow(rows[0]) });
  } catch (err) {
    console.error('Error creating inventory item:', err);
    res.status(500).json({ success: false, message: 'Error creating inventory item' });
  }
});

// PUT /api/inventory/:id - update item
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, current_stock, unit, reorder_level, icon } = req.body;
    if (!name || !category) return res.status(400).json({ success: false, message: 'Name and category are required' });

    const [result] = await pool.execute(
      'UPDATE inventory SET name = ?, category = ?, current_stock = ?, unit = ?, reorder_level = ?, icon = ?, last_updated = NOW() WHERE id = ?',
      [name, category, current_stock || 0, unit || 'kg', reorder_level || 0, icon || '', id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Item not found' });

    const [rows] = await pool.execute('SELECT id, name, category, current_stock, unit, reorder_level, icon, last_updated FROM inventory WHERE id = ?', [id]);
    res.json({ success: true, item: mapRow(rows[0]) });
  } catch (err) {
    console.error('Error updating inventory item:', err);
    res.status(500).json({ success: false, message: 'Error updating inventory item' });
  }
});

// DELETE /api/inventory/:id - delete item
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.execute('DELETE FROM inventory WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, message: 'Item deleted' });
  } catch (err) {
    console.error('Error deleting inventory item:', err);
    res.status(500).json({ success: false, message: 'Error deleting inventory item' });
  }
});

// PATCH /api/inventory/:id/restock - restock item (increment stock)
router.patch('/:id/restock', async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) return res.status(400).json({ success: false, message: 'Invalid restock amount' });

    // Update current_stock and last_updated
    const [result] = await pool.execute('UPDATE inventory SET current_stock = current_stock + ?, last_updated = NOW() WHERE id = ?', [amount, id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Item not found' });

    const [rows] = await pool.execute('SELECT id, name, category, current_stock, unit, reorder_level, icon, last_updated FROM inventory WHERE id = ?', [id]);
    res.json({ success: true, item: mapRow(rows[0]) });
  } catch (err) {
    console.error('Error restocking item:', err);
    res.status(500).json({ success: false, message: 'Error restocking item' });
  }
});

module.exports = router;
