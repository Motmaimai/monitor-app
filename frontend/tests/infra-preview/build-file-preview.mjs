import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const source = fs.readFileSync('tests/infra-preview/server.mjs', 'utf8');
const prefix = source.slice(source.indexOf('const now'), source.indexOf('const api'));
const handler = source.slice(source.indexOf('  const url ='), source.indexOf('  res.end(JSON.stringify({ success: true'))
  .replace("new URL(req.url, 'http://127.0.0.1')", "new URL(endpoint, 'http://127.0.0.1')")
  .replace(/else \{ res.writeHead\(404\);[\s\S]*?return; \}/, 'else return { success: false };');
fs.writeFileSync('tests/infra-preview/fixtureData.js', `import { Buffer } from 'buffer';\n${prefix}\nexport default function fixtureData(endpoint) {\n${handler}\nreturn {success:true,result,pagination};\n}`);
const result = await build({
  entryPoints: ['tests/infra-preview/preview.jsx'], bundle: true, write: false, outfile: 'preview.js', format: 'iife', platform: 'browser',
  alias: { '@': path.resolve('src'), axios: path.resolve('tests/infra-preview/fakeAxios.js') },
  define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env.VITE_BACKEND_SERVER': '"http://test.invalid/"', 'import.meta.env.VITE_FILE_BASE_URL': '"http://test.invalid/"' },
  loader: { '.png': 'dataurl', '.svg': 'dataurl', '.jpg': 'dataurl', '.gif': 'dataurl', '.woff': 'dataurl', '.woff2': 'dataurl' },
});
const js = result.outputFiles.find((file) => file.path.endsWith('.js')).text;
const css = result.outputFiles.find((file) => file.path.endsWith('.css'))?.text || '';
const output = path.resolve('tests/infra-preview/standalone.html');
fs.writeFileSync(output, `<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Infrastructure · LOCAL FIXTURES</title><style>${css}</style></head><body style="margin:0"><div id="root"></div><script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`);
console.log(output);
