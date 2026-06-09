const pg = require('pg');
const { Client } = pg;

async function testConnection() {
  console.log('Testing various connection parameters...\n');

  // Test 1: Стандартное подключение
  console.log('=== Test 1: Standard connection ===');
  try {
    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'masterg',
      password: '112265562211g',
      database: 'ruscord',
    });
    await client.connect();
    console.log('✓ Success!');
    await client.end();
  } catch (e) {
    console.log('✗ Failed:', e.code, '-', e.message);
  }

  // Test 2: С явным включением TLS/SSL false
  console.log('\n=== Test 2: With ssl: false ===');
  try {
    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'masterg',
      password: '112265562211g',
      database: 'ruscord',
      ssl: false,
    });
    await client.connect();
    console.log('✓ Success!');
    await client.end();
  } catch (e) {
    console.log('✗ Failed:', e.code, '-', e.message);
  }

  // Test 3: С allowExitOnIdle
  console.log('\n=== Test 3: With allowExitOnIdle: false ===');
  try {
    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'masterg',
      password: '112265562211g',
      database: 'ruscord',
      allowExitOnIdle: false,
    });
    await client.connect();
    console.log('✓ Success!');
    await client.end();
  } catch (e) {
    console.log('✗ Failed:', e.code, '-', e.message);
  }

  // Test 4: С явно указанным методом аутентификации
  console.log('\n=== Test 4: Testing if it is encoding issue ===');
  try {
    // Попробуем закодировать пароль
    const encodedPassword = Buffer.from('112265562211g', 'utf8').toString(
      'utf8',
    );
    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'masterg',
      password: encodedPassword,
      database: 'ruscord',
    });
    console.log(
      'Password bytes:',
      Buffer.from('112265562211g').toString('hex'),
    );
    await client.connect();
    console.log('✓ Success!');
    await client.end();
  } catch (e) {
    console.log('✗ Failed:', e.code, '-', e.message);
  }

  // Test 5: Verify that credentials work with psql (show current pg version)
  console.log('\n=== Test 5: Checking PostgreSQL configuration ===');
  try {
    const client = new Client({
      host: 'localhost',
      port: 5432,
      user: 'masterg',
      database: 'ruscord',
    });
    // Попробуем подключиться без пароля (на случай если это локальное подключение)
    await client.connect();
    console.log('✓ Connected without password!');
    const res = await client.query('SELECT version()');
    console.log('PostgreSQL version:', res.rows[0].version);
    await client.end();
  } catch (e) {
    console.log('✗ Failed:', e.code, '-', e.message);
  }
}

testConnection();
