import axios from 'axios';

(async () => {
  try {
    const res = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'test',
      email: `axios${Date.now()}@example.com`,
      password: 'secret1'
    });
    console.log('Status', res.status);
    console.log('Body', res.data);
  } catch (err) {
    if (err.response) {
      console.log('Status', err.response.status);
      console.log('Body', err.response.data);
    } else {
      console.error('Request failed', err.message);
    }
  }
})();