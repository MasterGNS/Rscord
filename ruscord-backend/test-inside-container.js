const pg = require('pg');
const { Client } = pg;

async function test() {
  const client = new Client({
    host: 'localhost',
    user: 'masterg',
    password: '112265562211g',
    database: 'ruscord',
  });

  try {
    await client.connect();
    console.log('✓ Connection successful from inside container!');
    const res = await client.query('SELECT 1');
    console.log('Query result:', res.rows);
    await client.end();
  } catch (err) {
    console.log('✗ Connection failed');
    console.log('Error code:', err.code);
    console.log('Error message:', err.message);
  }
}

test();
