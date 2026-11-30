import { defineConfig } from 'umi'
import * as path from 'path'
import chainWebpack from './webpack'

const isProduction = process.env.NODE_ENV === 'production'
console.log('isProduction:', isProduction)
export default defineConfig({
  hash: false,
  publicPath: isProduction ? '/assets/admin/' : '/',
  alias: {
    'react-markdown-editor-lite$': path.resolve(__dirname, '../node_modules/react-markdown-editor-lite/cjs/index.js'),
  },
  nodeModulesTransform: {
    type: 'none',
  },
  extraBabelIncludes: [path.resolve(__dirname, '../node_modules/react-markdown-editor-lite')],
  fastRefresh: {},
  history: {
    type: 'hash',
  },
  targets: {
    ie: 11,
  },
  title: false,
  ignoreMomentLocale: true,
  locale: {
    default: 'zh-CN',
    antd: false,
    title: false,
    baseNavigator: false,
    baseSeparator: '-',
  },
  manifest: {
    basePath: '/',
  },
  dynamicImport: {
    loading: '@/components/Loading',
  },
  chainWebpack: isProduction ? chainWebpack : undefined,
  chunks: isProduction ? ['vendors', 'compoments', 'umi'] : undefined,
})
