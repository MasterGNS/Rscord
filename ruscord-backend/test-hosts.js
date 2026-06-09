const pg = require('pg');
const { Client } = pg;

async function testConnection(host, name) {
  console.log(`\n=== Testing with host: ${host} ===`);
  const client = new Client({
    host: host,
    port: 5432,
    user: 'masterg',
    password: '112265562211g',
    database: 'ruscord',
  });

  try {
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
  await testConnection('localhost', 'localhost');
  await testConnection('127.0.0.1', '127.0.0.1');
  await testConnection('postgres_db', 'postgres_db (container name)');
  await testConnection('host.docker.internal', 'host.docker.internal');
})();
