module.exports = {
  apps: [
    {
      name: 'Server Monitor',
      script: 'app.js',
      watch: false,
      autorestart: true,
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
