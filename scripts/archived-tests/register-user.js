// Simple script to register a user against the local backend
// Usage: node scripts/register-user.js

const payload = {
  name: 'sai',
  email: 'sai@gmail.com',
  password: 'saidb',
  skills: ['react']
}

async function run(){
  try{
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const text = await res.text()
    console.log('HTTP', res.status, res.statusText)
    try{ console.log('Body:', JSON.parse(text)) } catch(e){ console.log('Body (raw):', text) }
  }catch(err){
    console.error('Fetch error:', err.message)
    console.error(err)
  }
}

run()
