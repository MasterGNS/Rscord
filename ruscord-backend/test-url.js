const pg = require('pg');
const { Client } = pg;

async function testConnection(connectionString, name) {
  console.log(`\n=== Testing with ${name} ===`);
  const client = new Client(connectionString);

  try {
    console.log('Attempting connection...');
    await client.connect();
    console.log('✓ Connection successful!');
    const res = await client.query('SELECT 1');
    console.log('Query result:', res.rows);
    await client.end();
  } catch (err) {
    console.log('✗ Connection failed:', err.message);
    console.log('Error code:', err.code);
  }
}

(async () => {
  // URL format - try with different encodings of password
  await testConnection(
    'postgresql://masterg:112265562211g@127.0.0.1:5432/ruscord',
    'URL format with 127.0.0.1',
  );

  await testConnection(
    'postgresql://masterg:112265562211g@localhost:5432/ruscord',
    'URL format with localhost',
  );

  // Try with encoded password (in case it has special chars)
  await testConnection(
    'postgresql://masterg:112265562211g@127.0.0.1:5432/ruscord?sslmode=disable',
    'URL with sslmode=disable',
  );
})();
