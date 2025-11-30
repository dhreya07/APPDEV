require('dotenv').config();
const mysql = require('mysql2/promise');

async function recreateHarvestPredictionsTable() {
  let connection;

  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306,
      database: process.env.DB_NAME,
      multipleStatements: true
    });

    console.log('✅ Connected to MySQL database');

    // Drop table if exists
    await connection.execute('DROP TABLE IF EXISTS harvest_predictions');
    console.log('🗑️ Dropped existing harvest_predictions table');

    // Create new table
    const createTableSQL = `
      CREATE TABLE harvest_predictions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        crop VARCHAR(100) NOT NULL,
        month VARCHAR(7) NOT NULL COMMENT 'Format: YYYY-MM',
        profitability_status ENUM('Profitable', 'Not Profitable') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;

    await connection.execute(createTableSQL);
    console.log('✅ Created harvest_predictions table');

    // Add indexes
    await connection.execute('CREATE INDEX idx_crop_month ON harvest_predictions(crop, month)');
    await connection.execute('CREATE INDEX idx_created_at ON harvest_predictions(created_at)');
    console.log('✅ Added indexes to harvest_predictions table');

    // Insert sample data
    const sampleData = [
      ['Rice', '2024-01', 'Profitable'],
      ['Corn', '2024-02', 'Not Profitable'],
      ['Wheat', '2024-03', 'Profitable']
    ];

    for (const [crop, month, status] of sampleData) {
      await connection.execute(
        'INSERT INTO harvest_predictions (crop, month, profitability_status) VALUES (?, ?, ?)',
        [crop, month, status]
      );
    }
    console.log('✅ Inserted sample data');

    console.log('\n🎉 harvest_predictions table recreated successfully!');
    console.log('📊 Table structure:');
    console.log('   - id (INT, AUTO_INCREMENT, PRIMARY KEY)');
    console.log('   - crop (VARCHAR(100), NOT NULL)');
    console.log('   - month (VARCHAR(7), NOT NULL) - Format: YYYY-MM');
    console.log('   - profitability_status (ENUM: Profitable/Not Profitable)');
    console.log('   - created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)');

  } catch (error) {
    console.error('❌ Error recreating table:', error.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the function
recreateHarvestPredictionsTable();
