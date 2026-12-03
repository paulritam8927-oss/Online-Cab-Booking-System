const { createDB } = require('mysql-memory-server');

(async () => {
  const db = await createDB({
    dbName: 'cab_booking_db',
    port: 3306,
    username: 'root',
    logLevel: 'LOG',
  });

  console.log('READY: MySQL running:', JSON.stringify({
    port: db.port,
    dbName: db.dbName,
    username: db.username,
    version: db.mysql?.version,
  }));

  const shutdown = async () => {
    await db.stop();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  setInterval(() => {}, 60000);
})().catch((err) => {
  console.error('Failed to start MySQL:', err);
  process.exit(1);
});
