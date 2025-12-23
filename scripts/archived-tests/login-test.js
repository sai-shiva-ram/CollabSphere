// Login test script - posts credentials to /api/auth/login and prints full response
// Usage: node scripts/login-test.js [email] [password]

let fetchFn = globalThis.fetch;
if (!fetchFn) {
  // dynamic import for node-fetch when running on older Node versions
  const mod = await import('node-fetch');
  fetchFn = mod.default;
}
const email = process.argv[2] || 'sai@gmail.com'
const password = process.argv[3] || 'saidb'

async function run(){
  try{
    const res = await fetchFn('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const text = await res.text()
    console.log('HTTP', res.status, res.statusText)
    try{ console.log('Body:', JSON.parse(text)) } catch(e){ console.log('Body (raw):', text) }
  }catch(err){
    console.error('Fetch error:', err)
  }
}

run()
