// Test script to verify frontend can connect to backend
const http = require('http');

const testServer = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Backend is running!');
});

testServer.listen(5000, () => {
  console.log('✅ Test server running on http://localhost:5000');
  console.log('🧪 Frontend should be able to connect now');
  console.log('Press Ctrl+C to stop test server');
});
