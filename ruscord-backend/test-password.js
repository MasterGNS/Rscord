const pg = require('pg');
const { Client } = pg;

// Test different ways of passing password
const password = '112265562211g';

console.log('Password from code:', password);
console.log('Password length:', password.length);
console.log('Password bytes:', Buffer.from(password).toString('hex'));
console.log(
  'Password chars:',
  password.split('').map((c) => c.charCodeAt(0)),
);

// Load from .env
require('dotenv').config();
const envPassword = process.env.PG_PASSWORD;
console.log('\nPassword from .env:', envPassword);
console.log('Password from .env length:', envPassword?.length);
console.log(
  'Password from .env bytes:',
  Buffer.from(envPassword || '').toString('hex'),
);

// Try to connect with both
async function testConnection(pwd, name) {
  console.log(`\n\n=== Testing with ${name} ===`);
  const client = new Client({
    host: '127.0.0.1',
    port: 5432,
    user: 'masterg',
    password: pwd,
    database: 'ruscord',
  });

  try {
    await client.connect();
    console.log('✓ Connection successful!');
    await client.end();
  } catch (err) {
    console.log('✗ Connection failed:', err.message);
    console.log('Error code:', err.code);
  }
}

(async () => {
  await testConnection(password, 'hardcoded password');
  await testConnection(envPassword, 'env password');
})();
