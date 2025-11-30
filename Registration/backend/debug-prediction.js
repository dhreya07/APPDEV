// Simple debug script to test prediction API
const fetch = require('node-fetch');

async function debugPrediction() {
  console.log('🔍 Debugging Prediction API...\n');

  try {
    // Test basic connectivity
    console.log('Testing API endpoint...');
    const response = await fetch('http://localhost:5000/api/predictions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        crop: 'Test Rice',
        month: '2024-01',
        result: 'Profitable'
      })
    });

    const data = await response.json();
    console.log('Response status:', response.status);
    console.log('Response data:', data);

    if (response.ok) {
      console.log('✅ API is working!');
    } else {
      console.log('❌ API returned error');
    }

  } catch (error) {
    console.log('❌ Connection failed:', error.message);
    console.log('\n💡 Possible issues:');
    console.log('1. Backend server not running');
    console.log('2. Wrong port (should be 5000)');
    console.log('3. CORS issues');
    console.log('4. Database connection problems');
  }
}

debugPrediction();
