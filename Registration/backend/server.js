// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const farmerRoutes = require('./routes/farmers');
const inventoryRoutes = require('./routes/inventory');
const predictionsRoutes = require('./routes/predictions');


const app = express();
app.use(bodyParser.json());

// Configure CORS more securely: allow specific origin in production via FRONTEND_ORIGIN.
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || '*';
app.use(cors({ origin: FRONTEND_ORIGIN }));

// Use farmer routes
app.use('/api/farmers', farmerRoutes);
// Inventory routes
app.use('/api/inventory', inventoryRoutes);
// Predictions routes
app.use('/api/predictions', predictionsRoutes);

// ML proxy route - server will call the Python ML service and persist results
const predictProxy = require('./routes/predict');
app.use('/api/predict', predictProxy);


const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚜 Farmer backend running on http://localhost:${PORT}`);
    console.log(`📝 Registration endpoint: http://localhost:${PORT}/api/farmers/register`);
  });
} else {
  module.exports = app;
}
