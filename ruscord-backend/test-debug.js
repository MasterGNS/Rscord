const pg = require('pg');
const { Client } = pg;

async function testConnection() {
  console.log('Testing with different connection methods...\n');

  // Test 1: Попробуем с параметром allowExitOnIdle
  console.log('=== Test 1: Check if pg version supports SCRAM ===');
  try {
    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'masterg',
      password: '112265562211g',
      database: 'ruscord',
      application_name: 'nodetest',
    });
    await client.connect();
    console.log('✓ Connected!');

    // Get PostgreSQL version
    const res = await client.query('SELECT version()');
    console.log('PostgreSQL:', res.rows[0].version);

    await client.end();
  } catch (err) {
    console.log('✗ Error:', err.code, err.message);

    // Check if it's a scram-sha-256 related error
    if (err.code === '28P01') {
      console.log('\nPossible causes:');
      console.log('1. Password is incorrect');
      console.log(
        '2. Authentication method mismatch (pg_hba.conf requires SCRAM but driver uses MD5)',
      );
      console.log('3. SCRAM libraries not available in pg driver');

      // List available methods in pg
      const Client = pg.Client;
      console.log('\nPossible authentication methods in pg:');
      console.log('- plain password');
      console.log('- md5');
      console.log('- scram-sha-256');
    }
  }
}

testConnection();
