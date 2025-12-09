const http = require('http');

const testData = {
  subject: 'Test Email',
  content: 'Hi there, this is a test email content.',
  segment: 'Premium Loyalist'
};

const postData = JSON.stringify(testData);

const options = {
  hostname: 'localhost',
  port: 4000,
  path: '/api/ai/improve-email',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

console.log('🧪 Testing AI Improve Email endpoint...\n');

const req = http.request(options, (res) => {
  let body = '';
  
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`Headers: ${JSON.stringify(res.headers)}\n`);
  
  res.on('data', (chunk) => body += chunk);
  
  res.on('end', () => {
    console.log('Response Body:');
    try {
      const parsed = JSON.parse(body);
      console.log(JSON.stringify(parsed, null, 2));
      
      if (parsed.status === 'success') {
        console.log('\n✅ TEST PASSED - AI Improvement Working!');
      } else {
        console.log('\n❌ TEST FAILED - Error in response');
      }
    } catch (e) {
      console.log(body);
      console.log('\n❌ TEST FAILED - Invalid JSON response');
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request Error:', error.message);
});

req.write(postData);
req.end();
