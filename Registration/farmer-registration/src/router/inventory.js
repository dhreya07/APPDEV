// routes/inventory.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/inventory
// supports ?page=1&pageSize=10&sortBy=name&sortDir=asc&filter=in&search=rice
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 10;
    const sortBy = ['name','category','currentStock','reorderLevel','lastUpdated'].includes(req.query.sortBy) ? req.query.sortBy : 'lastUpdated';
    const sortDir = req.query.sortDir === 'asc' ? 'ASC' : 'DESC';
    const filter = req.query.filter || 'all';
    const search = (req.query.search || '').trim();

    const offset = (page - 1) * pageSize;
    const where = [];
    const params = [];

    if (filter === 'in') where.push('currentStock > reorderLevel');
    if (filter === 'low') where.push('currentStock > 0 AND currentStock <= reorderLevel');
    if (filter === 'out') where.push('currentStock = 0');
    if (search) {
      where.push('(name LIKE ? OR category LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereSql = where.length ? ('WHERE ' + where.join(' AND ')) : '';

    // main data
    const [rows] = await pool.execute(
      `SELECT id, name, category, currentStock, unit, reorderLevel, icon, description, lastUpdated,
         CASE WHEN currentStock = 0 THEN 'out' WHEN currentStock <= reorderLevel THEN 'low' ELSE 'in' END as status,
         LEAST(100, ROUND((currentStock / (GREATEST(reorderLevel,1)*3))*100,0)) as percentage
       FROM inventory
       ${whereSql}
       ORDER BY ${pool.escapeId ? pool.escapeId(sortBy) : sortBy} ${sortDir}
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    // total count
    const [[{ total }]] = await pool.execute(`SELECT COUNT(*) as total FROM inventory ${whereSql}`, params);

    // meta aggregates
    const [[{ totalValue }]] = await pool.execute(
      `SELECT COALESCE(SUM(currentStock * IFNULL(price,0)),0) as totalValue FROM inventory`
    );
    const [[{ inStock }]] = await pool.execute(`SELECT COUNT(*) as inStock FROM inventory WHERE currentStock > reorderLevel`);
    const [[{ lowItems }]] = await pool.execute(`SELECT COUNT(*) as lowItems FROM inventory WHERE currentStock > 0 AND currentStock <= reorderLevel`);

    const meta = {
      page,
      perPage: pageSize,
      totalItems: total,
      lastPage: Math.max(1, Math.ceil(total / pageSize)),
      from: total ? offset + 1 : 0,
      to: Math.min(total, offset + pageSize),
      totalValue,
      inStock,
      lowItems
    };

    res.json({ data: rows, meta });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET one
router.get('/:id', async (req,res) => {
  const [rows] = await pool.execute('SELECT * FROM inventory WHERE id=?', [req.params.id]);
  res.json(rows[0] || null);
});

// POST create
router.post('/', async (req,res) => {
  try {
    const { name, category, currentStock, unit, reorderLevel, icon, description, price } = req.body;
    const [result] = await pool.execute(
      `INSERT INTO inventory (name, category, currentStock, unit, reorderLevel, icon, description, price, lastUpdated)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [name, category, currentStock||0, unit, reorderLevel||0, icon||'📦', description||null, price||0]
    );
    const [rows] = await pool.execute('SELECT * FROM inventory WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch(err) {
    console.error(err); res.status(500).json({ message:'Create failed' });
  }
});

// PUT update
router.put('/:id', async (req,res) => {
  try {
    const id = req.params.id;
    const { name, category, currentStock, unit, reorderLevel, icon, description, price } = req.body;
    await pool.execute(
      `UPDATE inventory SET name=?, category=?, currentStock=?, unit=?, reorderLevel=?, icon=?, description=?, price=?, lastUpdated=NOW() WHERE id=?`,
      [name, category, currentStock||0, unit, reorderLevel||0, icon||'📦', description||null, price||0, id]
    );
    const [rows] = await pool.execute('SELECT * FROM inventory WHERE id = ?', [id]);
    res.json(rows[0]);
  } catch(err) { console.error(err); res.status(500).json({ message:'Update failed' }) }
});

// DELETE
router.delete('/:id', async (req,res) => {
  try {
    await pool.execute('DELETE FROM inventory WHERE id=?', [req.params.id]);
    res.json({ success:true });
  } catch(err) { console.error(err); res.status(500).json({ message:'Delete failed' }) }
});

// POST restock
router.post('/:id/restock', async (req,res) => {
  try {
    const id = req.params.id;
    const qty = parseFloat(req.body.qty) || 0;
    await pool.execute('UPDATE inventory SET currentStock = currentStock + ?, lastUpdated=NOW() WHERE id=?', [qty, id]);
    const [rows] = await pool.execute('SELECT * FROM inventory WHERE id=?', [id]);
    res.json(rows[0]);
  } catch(err) { console.error(err); res.status(500).json({ message:'Restock failed' }) }
});

module.exports = router;
