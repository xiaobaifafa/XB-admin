const fs = require('fs')
const path = require('path')

const entryPath = require.resolve('decode-uri-component')
const packageDirectory = path.dirname(entryPath)
const packageManifestPath = path.join(packageDirectory, 'package.json')
const vendoredDecoderPath = path.resolve(__dirname, '../src/vendor/decode-uri-component.cjs')
const installedEntryPath = path.join(packageDirectory, 'index.js')

if (!fs.existsSync(vendoredDecoderPath) || !fs.existsSync(packageManifestPath)) {
  throw new Error('Unable to prepare the patched CommonJS decode-uri-component runtime.')
}

const manifest = JSON.parse(fs.readFileSync(packageManifestPath, 'utf8'))
delete manifest.type
delete manifest.exports
manifest.main = 'index.js'

fs.copyFileSync(vendoredDecoderPath, installedEntryPath)
fs.writeFileSync(packageManifestPath, JSON.stringify(manifest, null, 2) + '\n')
