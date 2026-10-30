module.exports = {
  apps: [
    {
      name: 'Server Monitor Agent',
      script: 'src/cli.js',
      watch: false,
      autorestart: true,
      max_memory_restart: '200M',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
