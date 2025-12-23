import http from 'http';

function request(opts, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(opts, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  try {
    console.log('Testing backend at http://localhost:5000');

    const loginPayload = JSON.stringify({ email: 'sai@gmail.com', password: 'saidb' });
    console.log('-> POST /api/auth/login payload:', loginPayload);

    const loginRes = await request({ hostname: 'localhost', port: 5000, path: '/api/auth/login', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(loginPayload) } }, loginPayload);

    console.log('<- login status:', loginRes.status);
    console.log('<- login headers:', loginRes.headers);
    console.log('<- login body:', loginRes.body);

    if (loginRes.status !== 200) {
      console.error('Login failed, aborting /me test');
      process.exit(1);
    }

    let token;
    try { token = JSON.parse(loginRes.body).token; } catch(e){ console.error('Failed to parse login JSON:', e); process.exit(2) }

    console.log('-> GET /api/users/me with Authorization Bearer token');
    const meRes = await request({ hostname: 'localhost', port: 5000, path: '/api/users/me', method: 'GET', headers: { 'Authorization': `Bearer ${token}` } });

    console.log('<- /me status:', meRes.status);
    console.log('<- /me headers:', meRes.headers);
    console.log('<- /me body:', meRes.body);

    process.exit(0);
  } catch (err) {
    console.error('Test error:', err);
    if (err && err.message) console.error('Err message:', err.message);
    process.exit(3);
  }
})();