const pg = require('pg');
const { Client } = pg;

async function testConnection(host, name) {
  console.log(`\n=== Testing with ${name} (${host}) ===`);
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
  // Try the container IP from ruscord network
  await testConnection('172.18.0.3', 'Container IP (ruscord network)');

  // Try gateway
  await testConnection('172.18.0.1', 'Gateway (ruscord network)');

  // Try the default gateway
  await testConnection('host.docker.internal', 'host.docker.internal');
})();
