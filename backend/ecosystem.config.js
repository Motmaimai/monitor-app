module.exports = {
  apps: [
    {
      name: 'Monitor App API',
      script: 'server.js',
      cwd: __dirname,
      node_args: '--max_old_space_size=1024',
      interpreter: 'node',
      watch: false,
      autorestart: true,
      env: {
        NODE_ENV: 'production',
        HOST: '0.0.0.0',
        PORT: 8888,
      },
    },
  ],
};
