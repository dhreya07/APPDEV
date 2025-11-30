// Test script to verify database connection
require('dotenv').config();
const mysql = require('mysql2/promise');

async function testConnection() {
  console.log('Testing database connection...');
  console.log('Configuration:');
  console.log('  DB_HOST:', process.env.DB_HOST || 'localhost (default)');
  console.log('  DB_USER:', process.env.DB_USER || 'root (default)');
  console.log('  DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : '(empty)');
  console.log('  DB_PORT:', process.env.DB_PORT || '3306 (default)');
  console.log('  DB_NAME:', process.env.DB_NAME || '(not set)');
  console.log('');

  if (!process.env.DB_NAME) {
    console.error('❌ ERROR: DB_NAME is not set in .env file!');
    return;
  }

  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      port: process.env.DB_PORT || 3306,
      database: process.env.DB_NAME
    });

    console.log('✅ Successfully connected to MySQL!');
    
    // Test if farmers table exists
    const [tables] = await connection.execute(
      "SHOW TABLES LIKE 'farmers'"
    );
    
    if (tables.length > 0) {
      console.log('✅ Farmers table exists!');
      
      // Check table structure
      const [columns] = await connection.execute(
        "DESCRIBE farmers"
      );
      console.log('✅ Table structure:');
      columns.forEach(col => {
        console.log(`   - ${col.Field} (${col.Type})`);
      });
    } else {
      console.log('⚠️  Farmers table does not exist. Please create it first.');
    }
    
    await connection.end();
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.error('');
    console.error('Common issues:');
    console.error('  1. MySQL server is not running');
    console.error('  2. Wrong database credentials in .env file');
    console.error('  3. Database does not exist');
    console.error('  4. Wrong port number');
  }
}

testConnection();

