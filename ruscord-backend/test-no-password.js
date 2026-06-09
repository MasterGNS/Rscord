const pg = require('pg');
const { Client } = pg;

async function test() {
  console.log('Testing connection without password...\n');

  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'masterg',
    database: 'ruscord',
  });

  try {
    console.log('Connecting (no password)...');
    await client.connect();
    console.log('✓ Connected successfully!');

    const res = await client.query('SELECT NOW()');
    console.log('✓ Query result:', res.rows[0]);

    await client.end();
    console.log('✓ Connection closed');
  } catch (err) {
    console.log('✗ Error:', err.code, err.message);
  }
}

test();
