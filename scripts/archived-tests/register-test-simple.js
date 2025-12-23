import http from 'http';

const data = JSON.stringify({ name: 'cli', email: `cli${Date.now()}@example.com`, password: 'secret1' });

const opts = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/auth/register',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const req = http.request(opts, (res) => {
  console.log('Status', res.statusCode);
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => console.log('Body', body));
});

req.on('error', (err) => console.error('Request error', err));
req.write(data);
req.end();
