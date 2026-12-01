const fs = require('fs')
const path = require('path')

const dist = path.resolve(__dirname, '..', 'dist')
const htmlPath = path.join(dist, 'index.html')
if (!fs.existsSync(htmlPath)) {
  throw new Error('Umi build output dist/index.html was not found')
}

const envSource = path.resolve(__dirname, '..', 'env.example.js')
fs.copyFileSync(envSource, path.join(dist, 'env.js'))

const html = fs.readFileSync(htmlPath, 'utf8')
const normalize = (asset) =>
  asset.replace(/^https?:\/\/[^/]+/i, '').replace(/^\/?assets\/admin\//, '').replace(/^\//, '')

const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)]
  .map((match) => normalize(match[1]))
  .filter((asset) => /\.js(?:\?|$)/i.test(asset))

const styles = [...html.matchAll(/<link\b[^>]*\bhref=["']([^"']+\.css(?:\?[^"']*)?)["'][^>]*>/gi)]
  .map((match) => normalize(match[1]))

if (scripts.length === 0) {
  throw new Error('No JavaScript entry assets were found in dist/index.html')
}

const manifest = {
  'index.html': {
    file: '',
    isEntry: false,
    imports: scripts.map((_, index) => `xb-chunk-${index}.js`),
    css: [...new Set(styles)],
  },
}

scripts.forEach((file, index) => {
  manifest[`xb-chunk-${index}.js`] = {
    file,
    isEntry: true,
  }
})

fs.writeFileSync(path.join(dist, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log(`Generated XBoard-compatible manifest for ${scripts.length} JS and ${styles.length} CSS assets`)
