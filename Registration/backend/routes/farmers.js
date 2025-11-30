// routes/farmer.js
const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();

// Import MySQL pool (from db.js)
const pool = require('../db');

// Register farmer or admin
router.post('/register', async (req, res) => {
  try {
    const { reference_number, full_name, date_of_birth, address, phone_number, password, role } = req.body;

    // Validate required fields
    if (!reference_number || !full_name || !date_of_birth || !address || !phone_number || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required: reference_number, full_name, date_of_birth, address, phone_number, password' 
      });
    }

    // Validate role
    const userRole = role || 'farmer'; // Default to farmer if not specified
    if (!['farmer', 'admin'].includes(userRole)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid role. Must be either "farmer" or "admin"' 
      });
    }

    // Hash the password securely
    const password_hash = await bcrypt.hash(password, 10);

    // Insert into database with role and status (pending by default)
    const [result] = await pool.execute(
      `INSERT INTO farmers (reference_number, full_name, date_of_birth, address, phone_number, password_hash, role, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [reference_number, full_name, date_of_birth, address, phone_number, password_hash, userRole]
    );

    res.json({ 
      success: true, 
      message: `${userRole === 'admin' ? 'Admin' : 'Farmer'} registered successfully! ${userRole === 'farmer' ? 'Pending approval from admin.' : 'You can now login.'}`, 
      farmerId: result.insertId 
    });
  } catch (err) {
    console.error('Registration error:', err);
    
    // Handle duplicate reference_number error
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ 
        success: false, 
        message: 'Reference number already exists. Please use a different reference number.' 
      });
    }
    
    // Handle database connection errors
    if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
      return res.status(500).json({ 
        success: false, 
        message: 'Database connection failed. Please check your database configuration.' 
      });
    }
    
    // Handle missing database error
    if (err.code === 'ER_BAD_DB_ERROR') {
      return res.status(500).json({ 
        success: false, 
        message: 'Database not found. Please check your database name in .env file.' 
      });
    }
    
    // Handle missing column error (for role/status if table doesn't have them yet)
    if (err.code === 'ER_BAD_FIELD_ERROR') {
      return res.status(500).json({ 
        success: false, 
        message: 'Database schema needs to be updated. Please add "role" and "status" columns to farmers table.' 
      });
    }
    
    // Handle other MySQL errors
    res.status(500).json({ 
      success: false, 
      message: `Error registering user: ${err.message || 'Please try again.'}` 
    });
  }
});

// Farmer/Admin login
router.post('/login', async (req, res) => {
  try {
    const { reference_number, password } = req.body;

    const [rows] = await pool.execute(
      `SELECT id, reference_number, full_name, date_of_birth, address, phone_number, 
              role, status, registered_on, password_hash
       FROM farmers WHERE reference_number = ?`,
      [reference_number]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid reference number.' });
    }

    const farmer = rows[0];
    const match = await bcrypt.compare(password, farmer.password_hash);

    if (!match) {
      return res.status(401).json({ success: false, message: 'Invalid password.' });
    }

    // Check if farmer is approved (admins are auto-approved)
    if (farmer.role === 'farmer' && farmer.status !== 'approved') {
      return res.status(403).json({ 
        success: false, 
        message: 'Your account is pending approval. Please wait for admin approval.' 
      });
    }

    // Remove password_hash from response
    const { password_hash, ...farmerData } = farmer;

    // Generate JWT token
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { 
        id: farmer.id, 
        reference_number: farmer.reference_number,
        role: farmer.role 
      }, 
      process.env.JWT_SECRET || 'your-secret-key', 
      { expiresIn: '24h' }
    );

    res.json({ 
      success: true, 
      message: 'Login successful!', 
      farmer: farmerData, 
      token 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error logging in.' });
  }
});

// Get all farmers (Admin dashboard)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT id, reference_number, full_name, date_of_birth, address, phone_number, 
             role, status, registered_on, created_at
      FROM farmers 
      ORDER BY registered_on DESC
    `);
    res.json({ 
      success: true, 
      farmers: rows 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error fetching farmers.' });
  }
});

// Get pending members (Admin only)
router.get('/pending', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT id, reference_number, full_name, date_of_birth, address, phone_number, 
             role, status, registered_on, created_at
      FROM farmers 
      WHERE status = 'pending' OR status IS NULL
      ORDER BY registered_on DESC
    `);
    res.json({ 
      success: true, 
      farmers: rows 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error fetching pending members.' });
  }
});

// Approve member (Admin only)
router.post('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate and convert id to integer
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid member ID' 
      });
    }

    const farmerId = parseInt(id);
    
    const [result] = await pool.execute(
      'UPDATE farmers SET status = ? WHERE id = ?',
      ['approved', farmerId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Member not found' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Member approved successfully' 
    });
  } catch (err) {
    console.error('Error approving member:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Error approving member.',
      error: err.message 
    });
  }
});

// Reject member (Admin only)
router.post('/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate and convert id to integer
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid member ID' 
      });
    }

    const farmerId = parseInt(id);
    
    const [result] = await pool.execute(
      'UPDATE farmers SET status = ? WHERE id = ?',
      ['rejected', farmerId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Member not found' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Member rejected successfully' 
    });
  } catch (err) {
    console.error('Error rejecting member:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Error rejecting member.',
      error: err.message 
    });
  }
});

// Update farmer status (Admin only) - Universal status update endpoint
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate inputs
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid farmer ID' 
      });
    }

    // Validate status
    if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid status. Must be: pending, approved, or rejected' 
      });
    }

    // Convert id to integer for safety
    const farmerId = parseInt(id);

    // Update status in database using prepared statement
    const [result] = await pool.execute(
      'UPDATE farmers SET status = ? WHERE id = ?',
      [status, farmerId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Farmer not found' 
      });
    }

    res.json({ 
      success: true, 
      message: `Status updated to ${status} successfully`,
      status: status
    });
  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Error updating status.',
      error: err.message 
    });
  }
});

// ML Analytics Endpoints
// Get ML Insights for a farmer
router.get('/ml/insights/:farmerId', async (req, res) => {
  try {
    const { farmerId } = req.params;
    
    // TODO: Connect to your ML model/dataset here
    // This is a placeholder that can be replaced with actual ML API calls
    // Example: const mlResults = await callMLModel(farmerId);
    
    // Mock ML insights (replace with actual ML predictions)
    const insights = {
      predictedYield: 750, // kg
      healthIndex: 85, // percentage
      pestRisk: 25, // percentage
      recommendations: [
        'Monitor soil moisture levels - currently optimal',
        'Apply organic fertilizer in 2 weeks for better growth',
        'Check for pest activity daily - low risk detected'
      ]
    };
    
    res.json({
      success: true,
      insights: insights,
      message: 'ML insights retrieved successfully'
    });
  } catch (err) {
    console.error('ML Insights error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching ML insights.',
      error: err.message 
    });
  }
});

// Get Analytics Data
router.get('/analytics', async (req, res) => {
  try {
    const { farmer_id, crop_type, date_from, date_to } = req.query;
    
    // TODO: Connect to your ML model/dataset here
    // This endpoint should fetch historical data and run ML analysis
    // Example: const analytics = await getMLAnalytics(farmer_id, filters);
    
    // Mock analytics data (replace with actual ML/database queries)
    const analytics = {
      cropPerformance: [
        { crop: 'Rice', yield: 4500, area: 2.5, efficiency: 92 },
        { crop: 'Corn', yield: 3200, area: 1.8, efficiency: 88 },
        { crop: 'Wheat', yield: 2800, area: 1.5, efficiency: 85 }
      ],
      yieldTrends: [
        { month: 'Jan', yield: 4000 },
        { month: 'Feb', yield: 4200 },
        { month: 'Mar', yield: 4500 },
        { month: 'Apr', yield: 4800 },
        { month: 'May', yield: 5000 }
      ],
      healthMetrics: [
        { metric: 'Soil Health', value: 85, trend: 'up' },
        { metric: 'Crop Health', value: 90, trend: 'up' },
        { metric: 'Water Efficiency', value: 78, trend: 'stable' }
      ],
      predictions: [
        { type: 'Yield', value: 750, unit: 'kg', confidence: 92 },
        { type: 'Harvest Date', value: '2025-05-15', confidence: 88 },
        { type: 'Market Price', value: 45, unit: '₱/kg', confidence: 85 }
      ]
    };
    
    res.json({
      success: true,
      analytics: analytics,
      message: 'Analytics data retrieved successfully'
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching analytics.',
      error: err.message 
    });
  }
});

// Get Crop Predictions
router.get('/ml/predictions/:farmerId', async (req, res) => {
  try {
    const { farmerId } = req.params;
    const { crop_id } = req.query;
    
    // TODO: Connect to your ML model here
    // This endpoint should call your ML model with farmer and crop data
    // Example: const predictions = await mlModel.predict(farmerId, cropId);
    
    // Mock predictions (replace with actual ML model output)
    const predictions = {
      yield: 750, // kg
      harvestDate: '2025-05-15',
      healthScore: 85,
      riskFactors: [
        'Low soil moisture detected in section A',
        'Potential pest activity in 2 weeks'
      ],
      recommendations: [
        'Increase irrigation frequency by 20%',
        'Apply preventive pest control measures',
        'Monitor crop growth stage daily'
      ],
      confidence: 92
    };
    
    res.json({
      success: true,
      predictions: predictions,
      message: 'ML predictions retrieved successfully'
    });
  } catch (err) {
    console.error('Predictions error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching predictions.',
      error: err.message 
    });
  }
});

module.exports = router;
