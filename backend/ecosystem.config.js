module.exports = {
  apps: [
    {
      name: 'Monitor App API',
      script: 'server.js',
      node_args: '--max_old_space_size=1024',
      interpreter: 'node',
      watch: false,
      autorestart: true,
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
