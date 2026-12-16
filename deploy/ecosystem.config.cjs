// Alternative to systemd: PM2 (`npm i -g pm2`, `pm2 start deploy/ecosystem.config.cjs`, `pm2 save`, `pm2 startup`).
// A single instance is intentional: sessions live in MariaDB, but the content cache and rate
// limiters are in-process, so run one instance unless you add a shared store.
module.exports = {
  apps: [
    {
      name: 'sikandar-portfolio',
      script: 'server/src/index.js',
      cwd: require('node:path').resolve(__dirname, '..'),
      instances: 1,
      exec_mode: 'fork',
      env: { NODE_ENV: 'production' },
      max_memory_restart: '400M',
      time: true,
    },
  ],
};
