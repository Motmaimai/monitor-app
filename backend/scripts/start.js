const path = require('path');
const { spawn } = require('child_process');

const mode = process.argv[2];
if (!['development', 'production'].includes(mode)) {
  throw new Error('Expected development or production');
}

const development = mode === 'development';
const args = development
  ? [require.resolve('nodemon/bin/nodemon.js'), 'server.js', '--ignore', 'public/']
  : ['server.js'];
const child = spawn(process.execPath, args, {
  cwd: path.resolve(__dirname, '..'),
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: mode,
    HOST: process.env.HOST || (development ? 'localhost' : '0.0.0.0'),
    PORT: process.env.PORT || (development ? '8001' : '8888'),
  },
});
child.on('error', error => {
  console.error(error);
  process.exitCode = 1;
});
child.on('exit', code => { process.exitCode = code ?? 1; });
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
