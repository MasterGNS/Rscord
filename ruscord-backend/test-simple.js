const pg = require('pg');
const { Client } = pg;

async function test() {
  console.log('Testing connection to PostgreSQL...\n');

  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'masterg',
    password: '112265562211g',
    database: 'ruscord',
  });

  try {
    console.log('Connecting...');
    await client.connect();
    console.log('✓ Connected successfully!');

    const res = await client.query('SELECT NOW()');
    console.log('✓ Query result:', res.rows[0]);

    await client.end();
    console.log('✓ Connection closed');
  } catch (err) {
    console.log('✗ Error:', err.code, err.message);
    if (err.severity) console.log('Severity:', err.severity);
  }
}

test();
