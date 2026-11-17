const fs = require('fs').promises
const path = require('path')
const esbuild = require('esbuild')

async function build() {
  const root = path.resolve(__dirname, '..')
  const outdir = path.join(root, 'site')
  await fs.rm(outdir, { recursive: true, force: true })
  const result = await esbuild.build({
    absWorkingDir: root,
    entryPoints: ['src/index.js'],
    bundle: true,
    splitting: true,
    minify: true,
    outdir,
    outbase: '.',
    chunkNames: 'chunks/[name]-[hash]',
    format: 'esm',
    metafile: true,
    define: {
      'process.env.NODE_ENV': '"production"',
      __VUE_PROD_DEVTOOLS__: 'false'
    }
  })
  for (const file of ['index.html', 'favicon.svg']) {
    await fs.copyFile(path.join(root, file), path.join(outdir, file))
  }
  const assets = Object.entries(result.metafile.outputs)
  const chunks = assets.filter(([file]) => file.startsWith('site/chunks/'))
  const fileCount = assets.length + 2
  const maxFileBytes = 25 * 1024 * 1024
  for (const [file, { bytes }] of assets) {
    if (bytes > maxFileBytes) {
      throw new Error(`${file} exceeds the Cloudflare Pages 25 MiB asset limit`)
    }
  }
  if (chunks.length > 10000 || fileCount > 20000) {
    throw new Error(
      `Asset budget exceeded: ${chunks.length}/10000 chunks, ${fileCount}/20000 files`
    )
  }
  const largest = Math.max(...assets.map(([, { bytes }]) => bytes))
  console.log(
    `Built ${chunks.length} chunks, ${fileCount} files; largest asset ${(
      largest / 1024
    ).toFixed(1)} KiB`
  )
}

build().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
