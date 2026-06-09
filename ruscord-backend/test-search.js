const axios = require('axios');

(async () => {
  try {
    const response = await axios.get('http://localhost:3000/api/users/search', {
      params: { q: 'test', limit: 20 },
    });
    console.log('Success:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
})();
