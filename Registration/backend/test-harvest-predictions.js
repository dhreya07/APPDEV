const http = require('http');

// Test POST harvest prediction
console.log('📤 Testing POST /api/harvest-predictions');
const data = JSON.stringify({
  user_id: 1,
  crop: 'Rice',
  year: 2026,
  month: 1,
  predicted_yield: 850,
  projected_income: 4250.00,
  profitability_status: 'Profitable'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/harvest-predictions',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => {
    console.log(`✅ Status: ${res.statusCode}`);
    console.log('Response:', body);
    process.exit(0);
  });
});

req.on('error', (err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});

req.write(data);
req.end();
