(async () => {
  try {
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'test', email: `test+${Date.now()}@example.com`, password: 'secret1' })
    });
    const text = await res.text();
    console.log('Status', res.status);
    console.log('Body', text);
  } catch (err) {
    console.error('Request error:', err);
  }
})();