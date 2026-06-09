// Test database connection
const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'masterg',
  password: '112265562211g',
  database: 'ruscord',
});

console.log('Attempting to connect to PostgreSQL...');
console.log('Connection params:', {
  host: 'localhost',
  port: 5432,
  user: 'masterg',
  password: '***',
  database: 'ruscord',
});

client
  .connect()
  .then(() => {
    console.log('✓ Successfully connected to database');
    return client.query('SELECT NOW()');
  })
  .then((res) => {
    console.log('✓ Query successful:', res.rows[0]);
    return client.end();
  })
  .catch((err) => {
    console.error('✗ Connection error:', err.message);
    console.error('Error code:', err.code);
    process.exit(1);
  });
