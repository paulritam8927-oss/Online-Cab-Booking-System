import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { execFileSync, spawn } from 'node:child_process';

const mysqlBin = path.join(process.env.TEMP, 'mysqlmsn', 'binaries', '9.7.4', 'mysql', 'bin');
const mysqldPath = path.join(mysqlBin, 'mysqld.exe');
const mysqlPath = path.join(mysqlBin, 'mysql.exe');
const dataDir = path.resolve('./data');

const firstInit = !fs.existsSync(path.join(dataDir, 'mysql'));
if (firstInit) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('Initializing MySQL data directory...');
  execFileSync(mysqldPath, ['--initialize-insecure', `--datadir=${dataDir}`], {
    stdio: 'inherit',
  });
}

const mysqld = spawn(
  mysqldPath,
  [
    `--datadir=${dataDir}`,
    '--port=3306',
    '--bind-address=127.0.0.1',
    '--console',
  ],
  { stdio: 'inherit' }
);

mysqld.on('exit', (code) => {
  console.log(`mysqld exited with code ${code}`);
  process.exit(code ?? 1);
});

const waitForPort = (port, host = '127.0.0.1', timeoutMs = 30000) =>
  new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      const sock = net.createConnection({ port, host });
      sock.on('connect', () => {
        sock.destroy();
        resolve();
      });
      sock.on('error', () => {
        sock.destroy();
        if (Date.now() - start > timeoutMs) {
          reject(new Error('Timed out waiting for MySQL port 3306'));
        } else {
          setTimeout(check, 300);
        }
      });
    };
    check();
  });

await waitForPort(3306);

if (firstInit) {
  execFileSync(
    mysqlPath,
    [
      '-h', '127.0.0.1',
      '-P', '3306',
      '-u', 'root',
      '-e',
      "CREATE DATABASE IF NOT EXISTS cab_booking_db; ALTER USER 'root'@'localhost' IDENTIFIED BY 'root'; CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY 'root'; GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION; FLUSH PRIVILEGES;",
    ],
    { stdio: 'inherit' }
  );
} else {
  execFileSync(
    mysqlPath,
    [
      '-h', '127.0.0.1',
      '-P', '3306',
      '-u', 'root',
      '-proot',
      '-e',
      'CREATE DATABASE IF NOT EXISTS cab_booking_db;',
    ],
    { stdio: 'inherit' }
  );
}

console.log('READY: MySQL 9.7.4 listening on 127.0.0.1:3306 (db: cab_booking_db)');

const shutdown = () => {
  mysqld.kill();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
