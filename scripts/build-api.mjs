import esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['server/src/vercel.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  outfile: 'api/index.js',
});

console.log('[build-api] Bundled server/src/vercel.ts -> api/index.js');
