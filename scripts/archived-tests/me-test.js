(async () => {
  try {
    const login = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sai@gmail.com', password: 'saidb' })
    });
    const loginBody = await login.json();
    console.log('login status', login.status, loginBody);

    if (login.status !== 200) return;

    const token = loginBody.token;

    const me = await fetch('http://localhost:5000/api/users/me', {
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    console.log('/me status', me.status);
    console.log('/me body', await me.text());
  } catch (err) {
    console.error(err);
  }
})();